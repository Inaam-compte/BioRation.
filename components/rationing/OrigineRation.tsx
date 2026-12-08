"use client"

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, CheckCircle } from 'lucide-react'
import type { RationOptimale } from '@/lib/ration-optimizer'

// Part minimale (en % de la MS) d'aliments venant de la ferme ou de la région
const SEUIL_LOCAL = 60

export const ORIGINES = [
  { value: 'ferme', label: 'Ferme', barre: 'bg-green-500' },
  { value: 'region', label: 'Région', barre: 'bg-sky-500' },
  { value: 'exterieur', label: 'Extérieur', barre: 'bg-gray-300' },
] as const

const NON_PRECISEE = { value: '', label: 'Origine non précisée', barre: 'bg-gray-400' }

interface Props {
  ration: RationOptimale | null
  origines: Record<string, string>
}

/**
 * Récapitulatif de l'origine des aliments choisis : part de chaque origine (Ferme, Région,
 * Extérieur) dans la ration, en % de la matière sèche, avec le détail par aliment.
 */
export function OrigineRation({ ration, origines }: Props) {
  const totalMS = ration ? ration.aliments.reduce((s, i) => s + i.quantiteMS, 0) : 0

  // Toujours visible : explique quoi faire tant qu'aucun aliment n'a de quantité
  if (!ration || totalMS <= 0) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Origine des aliments de la ration</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-500">
          Cochez un aliment, entrez sa quantité en kg et choisissez son origine (Ferme, Région ou Extérieur) :
          la part de chaque origine dans la ration s&apos;affichera ici.
        </CardContent>
      </Card>
    )
  }

  const groupes = [...ORIGINES, NON_PRECISEE]
    .map((o) => {
      const items = ration.aliments.filter((i) => (origines[i.aliment.id] ?? '') === o.value)
      const ms = items.reduce((s, i) => s + i.quantiteMS, 0)
      return { ...o, items, ms, pct: (ms / totalMS) * 100 }
    })
    .filter((g) => g.items.length > 0)

  const pctDe = (valeur: string) => {
    const ms = ration.aliments
      .filter((i) => (origines[i.aliment.id] ?? '') === valeur)
      .reduce((s, i) => s + i.quantiteMS, 0)
    return (ms / totalMS) * 100
  }
  const pctFerme = pctDe('ferme')
  const pctRegion = pctDe('region')
  const pctLocal = pctFerme + pctRegion

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Origine des aliments de la ration</CardTitle>
        <p className="text-xs text-gray-500">Pourcentages calculés sur la matière sèche de la ration ({totalMS.toFixed(1)} kg MS/jour).</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100">
          {groupes.map((g) => (
            <div key={g.value || 'aucune'} className={g.barre} style={{ width: `${g.pct}%` }} title={`${g.label} : ${g.pct.toFixed(0)} %`} />
          ))}
        </div>

        {groupes.map((g) => (
          <div key={g.value || 'aucune'}>
            <div className="mb-1 flex items-center justify-between rounded-md bg-gray-100 px-3 py-1.5">
              <span className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                <span className={`inline-block h-2.5 w-2.5 rounded-full ${g.barre}`} />
                {g.label}
              </span>
              <span className="text-sm font-bold text-gray-900">{g.pct.toFixed(0)} %</span>
            </div>
            <ul className="space-y-0.5 px-3 text-sm text-gray-700">
              {g.items.map((i) => (
                <li key={i.aliment.id} className="flex justify-between gap-3">
                  <span>{i.aliment.nom}</span>
                  <span className="whitespace-nowrap text-gray-600">
                    {i.quantiteMS.toFixed(1)} kg MS · <span className="font-semibold">{((i.quantiteMS / totalMS) * 100).toFixed(0)} %</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Part des aliments qui viennent de la ferme ou de la région : minimum recommandé 60 % */}
        {pctLocal < SEUIL_LOCAL ? (
          <div role="alert" className="flex items-start gap-2 rounded-md border border-red-300 bg-red-50 px-3 py-2.5 text-sm text-red-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <div className="font-semibold">
                Ferme + Région : {pctLocal.toFixed(0)} % (Ferme {pctFerme.toFixed(0)} % + Région {pctRegion.toFixed(0)} %)
              </div>
              <div>
                Alerte : cette part est inférieure à {SEUIL_LOCAL} %. Il est recommandé par la loi que les aliments
                provenant de la ferme et de la région dépassent {SEUIL_LOCAL} % de la ration.
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-2 rounded-md border border-green-300 bg-green-50 px-3 py-2.5 text-sm text-green-800">
            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
            <div className="font-semibold">
              Ferme + Région : {pctLocal.toFixed(0)} % (Ferme {pctFerme.toFixed(0)} % + Région {pctRegion.toFixed(0)} %) — supérieur à {SEUIL_LOCAL} %, conforme à la recommandation.
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
