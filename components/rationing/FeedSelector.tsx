"use client"

import React, { useMemo, useState } from 'react'
import { Input } from '@/components/ui/input'
import { AlimentDispo } from '@/lib/ration-optimizer'
import { ORIGINES } from '@/components/rationing/OrigineRation'

const GROUP_ORDER = ['fourrage', 'concentre'] as const

// Fourrages et verdures sont présentés dans une seule section (la catégorie « verdure » de
// chaque aliment reste inchangée pour les calculs).
const GROUP_LABELS: Record<string, { title: string; emoji: string; hint: string }> = {
  fourrage: { title: 'Fourrages et verdures', emoji: '🌾', hint: 'Base de la ration' },
  concentre: { title: 'Concentrés', emoji: '🌽', hint: 'Énergie et protéines' },
}

interface Props {
  aliments: AlimentDispo[]
  quantites: Record<string, number>
  onQuantiteChange: (id: string, quantiteBrute: number) => void
  // Origine de chaque aliment sélectionné (Ferme, Région, Extérieur), gérée par le parent
  origines: Record<string, string>
  onOrigineChange: (id: string, origine: string) => void
}

export function FeedSelector({ aliments, quantites, onQuantiteChange, origines, onOrigineChange }: Props) {
  // Coché indépendamment de la quantité : cocher un aliment laisse la case des kg vide
  // (à l'utilisateur de saisir la vraie quantité), sans se décocher automatiquement.
  const [cochés, setCochés] = useState<Set<string>>(new Set())
  // Texte saisi dans la case des kg de chaque aliment (vide tant que rien n'est tapé)
  const [saisies, setSaisies] = useState<Record<string, string>>({})

  const toggle = (id: string, checked: boolean) => {
    setCochés(prev => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
    if (!checked) setSaisies(prev => ({ ...prev, [id]: '' }))
    onQuantiteChange(id, checked ? (quantites[id] || 0) : 0)
  }

  const grouped = useMemo(() => {
    const map = new Map<string, AlimentDispo[]>()
    for (const a of aliments) {
      const categorie = (a.categorie || 'autre').toLowerCase()
      const key = categorie === 'verdure' ? 'fourrage' : categorie
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(a)
    }
    // Dans la section combinée : fourrages d'abord, puis verdures (ordre d'origine conservé)
    const combine = map.get('fourrage')
    if (combine) map.set('fourrage', [...combine.filter((a) => a.categorie !== 'verdure'), ...combine.filter((a) => a.categorie === 'verdure')])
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
    return (
      <div
        key={a.id}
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
              <div className="text-xs text-amber-700">Données insuffisantes pour le calcul</div>
            </>
          ) : (
            <div className="text-xs text-gray-500">MS {a.ms_percentage}%</div>
          )}
          {!incomplet && (
            <select
              aria-label={`Origine de ${a.nom}`}
              disabled={!active}
              value={active ? (origines[a.id] ?? '') : ''}
              onChange={(e) => onOrigineChange(a.id, e.target.value)}
              className="mt-1 h-7 w-full max-w-[9rem] rounded-md border border-gray-300 bg-white px-1.5 text-xs text-gray-700 disabled:bg-gray-50 disabled:text-gray-400"
            >
              <option value="">Origine</option>
              {ORIGINES.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          )}
        </div>
        <Input
          type="number"
          min={0}
          step={0.1}
          disabled={!active}
          placeholder="kg"
          value={active ? (saisies[a.id] ?? '') : ''}
          onChange={(e) => {
            // Le texte saisi est conservé tel quel (case vide au départ, pas de « 0 » imposé)
            setSaisies(prev => ({ ...prev, [a.id]: e.target.value }))
            onQuantiteChange(a.id, parseFloat(e.target.value) || 0)
          }}
          className="w-20 h-8 text-xs"
        />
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
