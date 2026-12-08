"use client"

import Link from 'next/link'
import { Coins } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { RationOptimale } from '@/lib/ration-optimizer'

// Le dinar tunisien se divise en 1000 millimes : on affiche donc 3 décimales
export const formatDT = (valeur: number) => `${valeur.toFixed(3)} DT`

/**
 * Coût de la ration en dinars tunisiens (DT), calculé avec les prix par kg saisis
 * sous chaque aliment (prix du kg de matière brute × quantité donnée).
 */
export function CoutRation({ ration }: { ration: RationOptimale | null }) {
  if (!ration || ration.totalMS <= 0) return null

  const sansPrix = ration.aliments.filter((i) => !(i.aliment.prix_par_kg && i.aliment.prix_par_kg > 0))
  const aucunPrix = sansPrix.length === ration.aliments.length

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Coins className="h-4 w-4 text-amber-600" /> Coût de la ration (dinars tunisiens)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {aucunPrix ? (
          <p className="text-sm text-gray-500">
            Aucun prix n&apos;est renseigné pour ces aliments. Saisissez-les dans{' '}
            <Link href="/aliments/finance" className="font-semibold text-emerald-700 underline">
              Aliments &gt; Gestion financière
            </Link>{' '}
            : le coût de la ration s&apos;affichera ici.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-gray-200 p-3">
                <div className="mb-1 text-xs text-gray-500">Coût par jour</div>
                <div className="text-lg font-bold">{formatDT(ration.totalCout)}</div>
              </div>
              <div className="rounded-lg border border-gray-200 p-3">
                <div className="mb-1 text-xs text-gray-500">Coût sur 30 jours</div>
                <div className="text-lg font-bold">{formatDT(ration.totalCout * 30)}</div>
              </div>
              <div className="rounded-lg border border-gray-200 p-3">
                <div className="mb-1 text-xs text-gray-500">Coût par kg de matière sèche</div>
                <div className="text-lg font-bold">{formatDT(ration.totalCout / ration.totalMS)}</div>
              </div>
            </div>
            {sansPrix.length > 0 && (
              <p className="text-xs text-amber-700">
                Prix non renseigné pour : {sansPrix.map((i) => i.aliment.nom).join(', ')} (compté pour 0 DT).{' '}
                <Link href="/aliments/finance" className="font-semibold underline">Les ajouter dans Gestion financière</Link>
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
