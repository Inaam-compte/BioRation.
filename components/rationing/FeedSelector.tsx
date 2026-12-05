"use client"

import React, { useMemo, useState } from 'react'
import { Input } from '@/components/ui/input'
import { AlimentDispo } from '@/lib/ration-optimizer'
import type { ValeursAliment } from '@/components/rationing/useValeursAliments'

const GROUP_ORDER = ['fourrage', 'verdure', 'concentre'] as const

const GROUP_LABELS: Record<string, { title: string; emoji: string; hint: string }> = {
  fourrage: { title: 'Fourrages', emoji: '🌾', hint: 'Base de la ration' },
  verdure: { title: 'Verdures / Ensilages', emoji: '🌿', hint: 'Humides et appétents' },
  concentre: { title: 'Concentrés', emoji: '🌽', hint: 'Énergie et protéines' },
}

interface Props {
  aliments: AlimentDispo[]
  quantites: Record<string, number>
  onQuantiteChange: (id: string, quantiteBrute: number) => void
  // MS affichée par le tableau de référence, par id (pré-remplit le formulaire si c'est un nombre unique)
  msParDefaut?: Record<string, string | undefined>
  onSaveValeurs?: (id: string, valeurs: ValeursAliment) => void
  onResetValeurs?: (id: string) => void
}

type Brouillon = { ms: string; ufl: string; pdie: string; pdin: string; ca: string; p: string; bio: boolean }

const CHAMPS: { cle: Exclude<keyof Brouillon, 'bio'>; label: string; unite: string }[] = [
  { cle: 'ms', label: 'MS', unite: '%' },
  { cle: 'ufl', label: 'UFL', unite: '/kg MS' },
  { cle: 'pdie', label: 'PDIE', unite: 'g/kg MS' },
  { cle: 'pdin', label: 'PDIN', unite: 'g/kg MS' },
  { cle: 'ca', label: 'Ca', unite: 'g/kg MS' },
  { cle: 'p', label: 'P', unite: 'g/kg MS' },
]

const enTexte = (n: number) => String(n).replace('.', ',')
// Accepte la virgule décimale ; renvoie NaN si vide ou invalide
const enNombre = (s: string) => (s.trim() === '' ? NaN : Number(s.trim().replace(',', '.')))

export function FeedSelector({ aliments, quantites, onQuantiteChange, msParDefaut, onSaveValeurs, onResetValeurs }: Props) {
  // Aliment dont le formulaire de valeurs est ouvert, et son brouillon
  const [edition, setEdition] = useState<string | null>(null)
  const [brouillon, setBrouillon] = useState<Brouillon>({ ms: '', ufl: '', pdie: '', pdin: '', ca: '', p: '', bio: false })
  const [erreur, setErreur] = useState('')

  const ouvrirFormulaire = (a: AlimentDispo) => {
    // Aliment déjà renseigné : on repart de ses valeurs. Sinon la MS n'est pré-remplie
    // que si le tableau de référence n'en donne qu'une seule (sinon : à choisir).
    const msRef = msParDefaut?.[a.id]
    const msUnique = msRef && /^\d+([.,]\d+)?$/.test(msRef.trim()) ? msRef.trim() : ''
    setBrouillon(
      a.valeursSaisies
        ? {
            ms: enTexte(a.ms_percentage),
            ufl: enTexte(a.ufl_par_kg_ms),
            pdie: enTexte(a.pdie_par_kg_ms),
            pdin: enTexte(a.pdin_par_kg_ms),
            ca: enTexte(a.calcium_par_kg_ms),
            p: enTexte(a.phosphore_par_kg_ms),
            bio: a.biologique,
          }
        : { ms: msUnique, ufl: '', pdie: '', pdin: '', ca: '', p: '', bio: false },
    )
    setErreur('')
    setEdition(a.id)
  }

  const validerFormulaire = (id: string) => {
    const n = {
      ms: enNombre(brouillon.ms),
      ufl: enNombre(brouillon.ufl),
      pdie: enNombre(brouillon.pdie),
      pdin: enNombre(brouillon.pdin),
      ca: enNombre(brouillon.ca),
      p: enNombre(brouillon.p),
    }
    if (Object.values(n).some((v) => !Number.isFinite(v) || v < 0)) {
      setErreur('Remplissez tous les champs avec des nombres positifs ou nuls.')
      return
    }
    if (n.ms <= 0 || n.ms > 100) {
      setErreur('La MS doit être comprise entre 0 et 100 %.')
      return
    }
    onSaveValeurs?.(id, { ...n, bio: brouillon.bio })
    setEdition(null)
    setErreur('')
  }

  // Coché indépendamment de la quantité : cocher un aliment affiche 0 kg par défaut
  // (à l'utilisateur de saisir la vraie quantité), sans se décocher automatiquement.
  const [cochés, setCochés] = useState<Set<string>>(new Set())

  const toggle = (id: string, checked: boolean) => {
    setCochés(prev => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
    onQuantiteChange(id, checked ? (quantites[id] || 0) : 0)
  }

  const grouped = useMemo(() => {
    const map = new Map<string, AlimentDispo[]>()
    for (const a of aliments) {
      const key = (a.categorie || 'autre').toLowerCase()
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(a)
    }
    // Ordre connu d'abord, puis autres types alphabétiques
    const orderedKeys = [
      ...GROUP_ORDER.filter((k) => map.has(k)),
      ...[...map.keys()].filter((k) => !(GROUP_ORDER as readonly string[]).includes(k)).sort(),
    ]
    return orderedKeys.map((key) => ({ key, items: map.get(key)! }))
  }, [aliments])

  const renderRow = (a: AlimentDispo) => {
    // Aliment de référence sans UFL / PDI / Ca / P : visible mais jamais utilisable
    const incomplet = a.valeursManquantes === true
    const active = !incomplet && cochés.has(a.id)
    const formulaireOuvert = edition === a.id
    const peutSaisir = !!onSaveValeurs && (incomplet || a.valeursSaisies === true)
    return (
      <div key={a.id} className="space-y-1">
      <div
        className={`flex items-center gap-2 border p-2 rounded ${incomplet ? 'bg-gray-50 opacity-75' : 'bg-white'}`}
      >
        <input
          type="checkbox"
          checked={active}
          disabled={incomplet}
          onChange={(e) => toggle(a.id, e.target.checked)}
        />
        <div className="flex-1 text-sm">
          <div className="font-medium flex items-center gap-2">
            {a.nom}
            {a.biologique && <span className="text-xs text-green-600 font-normal">bio</span>}
          </div>
          {incomplet ? (
            <>
              <div className="text-xs text-gray-500">
                {a.msAffichage ? `MS ${a.msAffichage}%` : 'MS à renseigner'}
              </div>
              <div className="text-xs text-amber-700">Valeurs nutritionnelles à renseigner</div>
            </>
          ) : (
            <div className="text-xs text-gray-500">
              MS {a.valeursSaisies ? enTexte(a.ms_percentage) : a.ms_percentage}%
              {a.valeursSaisies && <span className="ml-1 text-blue-700">{' '}· valeurs saisies</span>}
            </div>
          )}
          {peutSaisir && !formulaireOuvert && (
            <button
              type="button"
              onClick={() => ouvrirFormulaire(a)}
              className="mt-0.5 text-xs font-medium text-blue-700 underline hover:text-blue-900"
            >
              {a.valeursSaisies ? 'Modifier les valeurs' : 'Renseigner les valeurs'}
            </button>
          )}
        </div>
        <Input
          type="number"
          min={0}
          step={0.1}
          disabled={!active}
          placeholder="kg"
          value={active ? (quantites[a.id] ?? 0) : ''}
          onChange={(e) => onQuantiteChange(a.id, parseFloat(e.target.value) || 0)}
          className="w-20 h-8 text-xs"
        />
      </div>
      {formulaireOuvert && (
        <form
          className="space-y-2 rounded border border-blue-200 bg-blue-50/50 p-2"
          onSubmit={(e) => {
            e.preventDefault()
            validerFormulaire(a.id)
          }}
        >
          <p className="text-[11px] text-gray-600">
            Saisissez les valeurs de votre source (tables INRA, analyse du laboratoire). Elles sont
            enregistrées dans ce navigateur uniquement.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {CHAMPS.map((c) => (
              <label key={c.cle} className="text-[11px] text-gray-700">
                {c.label} <span className="text-gray-500">({c.unite})</span>
                <Input
                  type="text"
                  inputMode="decimal"
                  required
                  value={brouillon[c.cle]}
                  onChange={(e) => setBrouillon((b) => ({ ...b, [c.cle]: e.target.value }))}
                  className="mt-0.5 h-8 text-xs"
                />
              </label>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs text-gray-700">
            <input
              type="checkbox"
              checked={brouillon.bio}
              onChange={(e) => setBrouillon((b) => ({ ...b, bio: e.target.checked }))}
            />
            Aliment biologique
          </label>
          {erreur && <p className="text-xs text-red-600">{erreur}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="rounded bg-green-600 px-3 py-1 text-xs font-medium text-white hover:bg-green-700"
            >
              Enregistrer
            </button>
            <button
              type="button"
              onClick={() => setEdition(null)}
              className="text-xs text-gray-600 underline"
            >
              Annuler
            </button>
            {a.valeursSaisies && (
              <button
                type="button"
                onClick={() => {
                  toggle(a.id, false)
                  onResetValeurs?.(a.id)
                  setEdition(null)
                }}
                className="ml-auto text-xs text-red-600 underline"
              >
                Réinitialiser
              </button>
            )}
          </div>
        </form>
      )}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">Mes aliments disponibles</h3>
      <p className="text-xs text-gray-500">
        Cochez les aliments que vous avez et entrez la quantité en kg que vous comptez donner par jour.
      </p>
      <div className="space-y-4">
        {grouped.map((group) => {
          const meta = GROUP_LABELS[group.key] ?? { title: group.key, emoji: '📦', hint: '' }
          const selectedInGroup = group.items.filter((a) => !a.valeursManquantes && cochés.has(a.id)).length
          return (
            <div key={group.key} className="space-y-2">
              <div className="flex items-center justify-between rounded-md bg-gray-100 px-2 py-1.5">
                <div className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                  <span className="mr-1">{meta.emoji}</span>
                  {meta.title}
                  <span className="ml-2 font-normal normal-case text-gray-500">
                    {group.items.length} aliment{group.items.length > 1 ? 's' : ''}
                    {meta.hint ? ` — ${meta.hint}` : ''}
                  </span>
                </div>
                {selectedInGroup > 0 && (
                  <span className="rounded-full bg-green-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                    {selectedInGroup} sélectionné{selectedInGroup > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <div className="space-y-2">
                {group.items.map(renderRow)}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
