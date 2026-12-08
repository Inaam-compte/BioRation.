"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertTriangle, CheckCircle, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

type Resume = Record<string, number | string>

export interface RationEnregistree {
  id: string
  titre: string
  animalType: string
  createdAt: string
  besoins: Record<string, number | string>
  aliments: { nom: string; categorie?: string; quantiteBrute: number; quantiteMS: number; origine?: string; prixParKg?: number; cout?: number }[]
  resume: Resume
}

const ORIGINE_LABEL: Record<string, string> = {
  ferme: 'Ferme',
  region: 'Région',
  exterieur: 'Extérieur',
  '': 'Non précisée',
}

const nombre = (v: unknown) => (typeof v === 'number' ? v : Number(v) || 0)

function LigneRation({ ration }: { ration: RationEnregistree }) {
  const router = useRouter()
  const [suppression, setSuppression] = useState(false)
  const [erreur, setErreur] = useState('')

  const date = new Date(ration.createdAt).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
  const unite = String(ration.besoins.uniteEnergie ?? (ration.animalType === 'vache' ? 'UFL' : 'UFV'))
  const pctLocal = nombre(ration.resume.pctLocal)
  const conforme = pctLocal >= 60

  const supprimer = async () => {
    if (!window.confirm('Supprimer cette ration enregistrée ?')) return
    setSuppression(true)
    setErreur('')
    try {
      const res = await fetch(`/api/rations/${ration.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(String(res.status))
      router.refresh()
    } catch {
      setSuppression(false)
      setErreur('Suppression impossible, réessayez.')
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">{ration.titre}</CardTitle>
            <CardDescription>Enregistrée le {date}</CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={supprimer}
            disabled={suppression}
            aria-label={`Supprimer la ration ${ration.titre}`}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div><span className="text-gray-600">Énergie ({unite}) :</span> <span className="font-semibold">{nombre(ration.resume.couvertureEnergie).toFixed(0)} %</span></div>
          <div><span className="text-gray-600">Protéines (PDI) :</span> <span className="font-semibold">{nombre(ration.resume.couverturePDI).toFixed(0)} %</span></div>
          <div><span className="text-gray-600">Matière sèche :</span> <span className="font-semibold">{nombre(ration.resume.couvertureMS).toFixed(0)} %</span></div>
          <div className={`flex items-center gap-1 font-semibold ${conforme ? 'text-green-700' : 'text-red-700'}`}>
            {conforme ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
            Ferme + Région : {pctLocal.toFixed(0)} %
          </div>
        </div>

        <details className="rounded-md border border-gray-200 bg-gray-50 px-3 py-2">
          <summary className="cursor-pointer font-medium text-gray-800">Voir le détail de la ration</summary>
          <div className="mt-3 space-y-3">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-left">
                    <th className="py-1.5 pr-2 font-semibold">Aliment</th>
                    <th className="py-1.5 px-2 text-right font-semibold">Brute (kg)</th>
                    <th className="py-1.5 px-2 text-right font-semibold">MS (kg)</th>
                    <th className="py-1.5 px-2 font-semibold">Origine</th>
                    <th className="py-1.5 px-2 text-right font-semibold">Prix (DT/kg)</th>
                    <th className="py-1.5 pl-2 text-right font-semibold">Coût (DT)</th>
                  </tr>
                </thead>
                <tbody>
                  {ration.aliments.map((a, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      <td className="py-1.5 pr-2">{a.nom}</td>
                      <td className="py-1.5 px-2 text-right">{a.quantiteBrute.toFixed(1)}</td>
                      <td className="py-1.5 px-2 text-right">{a.quantiteMS.toFixed(1)}</td>
                      <td className="py-1.5 px-2">{ORIGINE_LABEL[a.origine ?? ''] ?? a.origine}</td>
                      <td className="py-1.5 px-2 text-right">{a.prixParKg ? a.prixParKg.toFixed(3) : '—'}</td>
                      <td className="py-1.5 pl-2 text-right">{a.cout ? a.cout.toFixed(3) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {nombre(ration.resume.coutTotal) > 0 && (
              <div className="font-semibold text-gray-900">
                Coût de la ration : {nombre(ration.resume.coutTotal).toFixed(3)} DT par jour
                <span className="font-normal text-gray-600"> ({(nombre(ration.resume.coutTotal) * 30).toFixed(3)} DT sur 30 jours)</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-gray-700 sm:grid-cols-3">
              <div>Besoin énergie : <span className="font-semibold">{nombre(ration.besoins.energie).toFixed(2)} {unite}</span></div>
              <div>Besoin protéines : <span className="font-semibold">{nombre(ration.besoins.pdi).toFixed(0)} g PDI</span></div>
              <div>Capacité d&apos;ingestion : <span className="font-semibold">{nombre(ration.besoins.capaciteIngestion).toFixed(1)} kg MS</span></div>
              <div>Calcium : <span className="font-semibold">{nombre(ration.besoins.calcium).toFixed(0)} g</span></div>
              <div>Phosphore : <span className="font-semibold">{nombre(ration.besoins.phosphore).toFixed(0)} g</span></div>
              <div>Eau : <span className="font-semibold">{nombre(ration.besoins.eau).toFixed(0)} L/jour</span></div>
            </div>
            <div className="text-gray-700">
              Origine (en % de la matière sèche) : Ferme {nombre(ration.resume.pctFerme).toFixed(0)} % · Région {nombre(ration.resume.pctRegion).toFixed(0)} % · Extérieur {nombre(ration.resume.pctExterieur).toFixed(0)} %
              {nombre(ration.resume.pctNonPrecisee) > 0 && <> · Non précisée {nombre(ration.resume.pctNonPrecisee).toFixed(0)} %</>}
            </div>
          </div>
        </details>
        {erreur && <p role="alert" className="text-red-700">{erreur}</p>}
      </CardContent>
    </Card>
  )
}

export function RationsEnregistrees({ rations }: { rations: RationEnregistree[] }) {
  return (
    <section id="rations-enregistrees" className="mb-10 scroll-mt-6">
      <div className="mb-4">
        <h3 className="text-xl font-semibold text-gray-900 mb-1">Rations enregistrées</h3>
        <p className="text-gray-600">Les rations sauvegardées avec le bouton « Sauvegarder la ration ».</p>
      </div>
      {rations.length === 0 ? (
        <p className="rounded-md border border-dashed border-gray-300 bg-white px-4 py-6 text-center text-sm text-gray-500">
          Aucune ration enregistrée pour l&apos;instant. Créez une ration puis cliquez sur « Sauvegarder la ration ».
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {rations.map((r) => <LigneRation key={r.id} ration={r} />)}
        </div>
      )}
    </section>
  )
}
