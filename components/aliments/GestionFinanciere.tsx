"use client"

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ChevronLeftIcon, MagnifyingGlassIcon, TrashIcon } from '@heroicons/react/24/outline'
import { alimentsDeReference } from '@/components/rationing/alimentsReference'
import { clePrixAliment } from '@/lib/prix-aliments'

type Categorie = 'fourrage' | 'verdure' | 'concentre'

interface Props {
  alimentsBase: { nom: string; categorie: Categorie }[]
  prixInitiaux: { nom: string; prixParKg: number }[]
}

interface Ligne {
  cle: string
  nom: string
  groupe: 'fourrages' | 'concentres'
}

const GROUPES = [
  { key: 'fourrages', titre: 'Fourrages et verdures', emoji: '🌾' },
  { key: 'concentres', titre: 'Concentrés', emoji: '🌽' },
] as const

const enTexte = (n: number) => String(n)

/**
 * Aliments > Gestion financière : l'utilisateur saisit lui-même le prix de chaque aliment
 * en dinars tunisiens (DT) par kg de matière brute. Les prix sont enregistrés pour son
 * compte et servent à calculer le coût des rations.
 */
export function GestionFinanciere({ alimentsBase, prixInitiaux }: Props) {
  // Même liste d'aliments que dans « Mes aliments disponibles » (base + tableaux de référence)
  const lignes = useMemo(() => {
    const tous = [...alimentsBase, ...alimentsDeReference(alimentsBase)]
    const vus = new Set<string>()
    const resultat: Ligne[] = []
    for (const a of tous) {
      const cle = clePrixAliment(a.nom)
      if (!cle || vus.has(cle)) continue
      vus.add(cle)
      resultat.push({ cle, nom: a.nom, groupe: a.categorie === 'concentre' ? 'concentres' : 'fourrages' })
    }
    return resultat.sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
  }, [alimentsBase])

  const nomParCle = useMemo(() => new Map(lignes.map((l) => [l.cle, l.nom])), [lignes])

  const depart = useMemo(() => {
    const m: Record<string, string> = {}
    for (const p of prixInitiaux) m[clePrixAliment(p.nom)] = enTexte(p.prixParKg)
    return m
  }, [prixInitiaux])

  const [prix, setPrix] = useState<Record<string, string>>(depart)
  const [enregistre, setEnregistre] = useState<Record<string, string>>(depart)
  const [recherche, setRecherche] = useState('')
  const [etat, setEtat] = useState<'repos' | 'envoi' | 'ok' | 'erreur'>('repos')
  const [message, setMessage] = useState('')

  const valeursSaisies = (source: Record<string, string>) =>
    Object.entries(source).filter(([, v]) => v !== '' && Number.isFinite(parseFloat(v)))

  const nbRenseignes = valeursSaisies(prix).length
  const nbEnregistres = valeursSaisies(enregistre).length
  const modifie = JSON.stringify(valeursSaisies(prix).sort()) !== JSON.stringify(valeursSaisies(enregistre).sort())

  const filtre = clePrixAliment(recherche)
  const visibles = lignes.filter((l) => !filtre || l.cle.includes(filtre))

  const changer = (cle: string, valeur: string) => {
    setPrix((prev) => ({ ...prev, [cle]: valeur }))
    if (etat !== 'envoi') setEtat('repos')
  }

  // Envoie la liste complète des prix `source` et la garde comme version enregistrée
  const sauvegarder = async (source: Record<string, string>, confirmation: string) => {
    setEtat('envoi')
    try {
      const liste = valeursSaisies(source).map(([cle, v]) => ({
        nom: nomParCle.get(cle) ?? cle,
        prixParKg: Math.max(0, parseFloat(v)),
      }))
      const res = await fetch('/api/prix-aliments', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prix: liste }),
      })
      if (!res.ok) throw new Error(String(res.status))
      setEnregistre(source)
      setMessage(confirmation)
      setEtat('ok')
    } catch {
      setEtat('erreur')
    }
  }

  const enregistrer = () => sauvegarder(prix, 'Prix enregistrés. Ils sont utilisés dans le coût de vos rations.')

  // Efface le prix d'un seul aliment, tout de suite (les autres modifications en cours restent à enregistrer)
  const effacer = (cle: string) => {
    setPrix((prev) => ({ ...prev, [cle]: '' }))
    return sauvegarder({ ...enregistre, [cle]: '' }, `Prix de « ${nomParCle.get(cle) ?? cle} » effacé.`)
  }

  const toutEffacer = () => {
    if (!window.confirm('Effacer tous les prix enregistrés ? Cette action est immédiate.')) return
    setPrix({})
    return sauvegarder({}, 'Tous les prix ont été effacés.')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
        <div className="mb-6">
          <Link href="/aliments" className="mb-4 inline-flex items-center gap-2 text-base font-bold text-emerald-600 hover:text-emerald-700">
            <ChevronLeftIcon className="h-5 w-5" />
            Retour
          </Link>
          <div className="rounded-2xl bg-gradient-to-r from-emerald-700 via-green-600 to-teal-600 p-6 shadow-xl sm:p-8">
            <h1 className="mb-2 text-3xl font-extrabold text-white md:text-4xl">Gestion financière</h1>
            <p className="text-base font-medium text-emerald-100">
              Saisissez le coût de chaque aliment en dinars tunisiens (DT) par kg. Ces prix servent à calculer
              le coût de vos rations.
            </p>
          </div>
        </div>

        <div className="sticky top-0 z-10 mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-emerald-200 bg-white/95 p-3 shadow-sm backdrop-blur">
          <div className="relative min-w-[12rem] flex-1">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un aliment…"
              aria-label="Rechercher un aliment"
              className="h-10 w-full rounded-lg border border-gray-300 bg-white pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>
          <span className="text-sm text-gray-600">
            {nbRenseignes} prix renseigné{nbRenseignes > 1 ? 's' : ''}
          </span>
          <button
            type="button"
            onClick={enregistrer}
            disabled={etat === 'envoi' || !modifie}
            className="h-10 rounded-lg bg-emerald-600 px-5 text-sm font-bold text-white shadow hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {etat === 'envoi' ? 'Enregistrement…' : 'Enregistrer les prix'}
          </button>
        </div>

        <p className="mb-4 text-sm text-gray-600">
          Pour <strong>modifier</strong> un prix, cliquez dans sa case, changez la valeur puis enregistrez.
          Pour l&apos;<strong>effacer</strong>, cliquez sur la corbeille à droite de la case.
          {nbEnregistres > 0 && (
            <>
              {' '}
              <button type="button" onClick={toutEffacer} disabled={etat === 'envoi'} className="font-semibold text-red-600 underline hover:text-red-700 disabled:opacity-50">
                Effacer tous les prix
              </button>
            </>
          )}
        </p>

        {etat === 'ok' && !modifie && message && (
          <p role="status" className="mb-4 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm font-semibold text-green-800">
            {message}
          </p>
        )}
        {etat === 'erreur' && (
          <p role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
            Les prix n’ont pas pu être enregistrés. Vérifiez votre connexion puis réessayez.
          </p>
        )}
        {modifie && etat !== 'envoi' && (
          <p className="mb-4 text-sm text-amber-700">Modifications non enregistrées : cliquez sur « Enregistrer les prix ».</p>
        )}

        {visibles.length === 0 && (
          <p className="rounded-lg border border-dashed border-gray-300 bg-white px-4 py-8 text-center text-sm text-gray-500">
            Aucun aliment ne correspond à « {recherche} ».
          </p>
        )}

        {GROUPES.map((g) => {
          const items = visibles.filter((l) => l.groupe === g.key)
          if (items.length === 0) return null
          return (
            <section key={g.key} className="mb-6 overflow-hidden rounded-2xl border border-emerald-300 bg-white shadow">
              <h2 className="bg-emerald-700 px-4 py-2 text-sm font-extrabold uppercase tracking-wide text-amber-100">
                <span className="mr-1">{g.emoji}</span> {g.titre}
                <span className="ml-2 font-normal normal-case text-emerald-100">{items.length} aliment{items.length > 1 ? 's' : ''}</span>
              </h2>
              <table className="min-w-full divide-y divide-emerald-100">
                <thead className="bg-emerald-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-bold uppercase tracking-wide text-emerald-800">Aliment</th>
                    <th className="px-4 py-2 text-right text-xs font-bold uppercase tracking-wide text-emerald-800">Prix (DT / kg)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {items.map((l) => {
                    const saisi = prix[l.cle] ?? ''
                    const sauve = enregistre[l.cle] ?? ''
                    const aUnPrixEnregistre = sauve !== ''
                    const enCours = saisi !== sauve // modifié, pas encore enregistré
                    return (
                      <tr key={l.cle} className={aUnPrixEnregistre && !enCours ? 'bg-green-50/60 hover:bg-green-50' : 'hover:bg-emerald-50/40'}>
                        <td className="px-4 py-2 text-sm text-gray-900">{l.nom}</td>
                        <td className="px-4 py-1.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <input
                              type="number"
                              min={0}
                              step={0.001}
                              inputMode="decimal"
                              placeholder="0.000"
                              value={saisi}
                              onChange={(e) => changer(l.cle, e.target.value)}
                              aria-label={`Prix de ${l.nom} en dinars par kg`}
                              className={`h-9 w-28 rounded-md border bg-white px-2 text-right text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200 ${enCours ? 'border-amber-400' : 'border-gray-300'}`}
                            />
                            <span className="w-10 text-left text-xs text-gray-500">DT/kg</span>
                            <button
                              type="button"
                              onClick={() => effacer(l.cle)}
                              disabled={saisi === '' || etat === 'envoi'}
                              aria-label={`Effacer le prix de ${l.nom}`}
                              title="Effacer ce prix"
                              className="rounded-md p-1.5 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </section>
          )
        })}
      </div>
    </div>
  )
}
