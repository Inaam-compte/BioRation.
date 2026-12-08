"use client"

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { CheckCircle, AlertTriangle, PlusCircle, Zap, Leaf, Gauge, GlassWater } from 'lucide-react'
import { FeedSelector } from '@/components/rationing/FeedSelector'
import { NutritionCharts } from '@/components/rationing/NutritionCharts'
import { NutritionSummary } from '@/components/rationing/NutritionSummary'
import { RationTable } from '@/components/rationing/RationTable'
import { OrigineRation } from '@/components/rationing/OrigineRation'
import { CoutRation } from '@/components/rationing/CoutRation'
import { clePrixAliment } from '@/lib/prix-aliments'
import { DairyCowNeeds, BeefBullNeeds, SheepNeeds } from '@/lib/inra-calculations'
import {
  AlimentDispo,
  evaluerRationManuelle,
  proposerCorrection
} from '@/lib/ration-optimizer'
import type { AnimalType } from '@/components/rationing/BesoinsCalculator'

// Instantané de la ration saisie, transmis au parent pour le bouton « Sauvegarder la ration »
export interface RationSnapshot {
  besoins: Record<string, number | string>
  aliments: { nom: string; categorie: string; quantiteBrute: number; quantiteMS: number; origine: string; prixParKg: number; cout: number }[]
  resume: Record<string, number | string>
}

interface RationOptimizerProps {
  animalType: AnimalType
  besoins: DairyCowNeeds | BeefBullNeeds | SheepNeeds
  aliments: AlimentDispo[]
  // Prix en DT/kg saisis dans Gestion financière, par clé d'aliment (voir lib/prix-aliments.ts)
  prixParCle: Record<string, number>
  onSnapshotChange?: (snapshot: RationSnapshot | null) => void
}

function getBesoinEnergie(besoins: DairyCowNeeds | BeefBullNeeds | SheepNeeds): number {
  return 'uflTotal' in besoins ? besoins.uflTotal : besoins.ufvTotal
}

/**
 * L'éleveur choisit lui-même les aliments qu'il a disponibles et entre les quantités
 * en kg. Le système évalue si cette ration couvre les besoins calculés pour l'animal :
 * - si oui, confirmation ("ça va")
 * - sinon, proposition de correction (aliments à ajouter en quantité, ou à réduire)
 */
export function RationOptimizer({ animalType, besoins, aliments, prixParCle, onSnapshotChange }: RationOptimizerProps) {
  const [quantites, setQuantites] = useState<Record<string, number>>({})
  // Origine choisie pour chaque aliment (Ferme, Région, Extérieur)
  const [origines, setOrigines] = useState<Record<string, string>>({})

  const handleQuantiteChange = (id: string, quantiteBrute: number) => {
    setQuantites(prev => ({ ...prev, [id]: quantiteBrute }))
  }

  const besoinEnergie = getBesoinEnergie(besoins)
  const besoinPDI = besoins.pdiTotal
  // Capacité d'ingestion : valeur calculée, modifiable par l'éleveur (champ vide = valeur calculée)
  const [capaciteSaisie, setCapaciteSaisie] = useState('')
  const capaciteSaisieNum = parseFloat(capaciteSaisie)
  const capaciteModifiee = capaciteSaisieNum > 0
  const capaciteIngestion = capaciteModifiee ? capaciteSaisieNum : besoins.capaciteIngestion
  const besoinsEffectifs = { ...besoins, capaciteIngestion }

  // Les aliments sans valeurs nutritionnelles (UFL, PDI, Ca, P) restent visibles dans le
  // sélecteur mais ne sont jamais utilisés dans le calcul ni proposés en correction.
  // Prix (DT par kg brut) saisis dans Aliments > Gestion financière : ils remplacent tout
  // prix par défaut, les coûts de la ration sont toujours en dinars tunisiens.
  const alimentsCalculables = useMemo(
    () => aliments
      .filter(a => !a.valeursManquantes)
      .map(a => ({ ...a, prix_par_kg: prixParCle[clePrixAliment(a.nom)] ?? 0 })),
    [aliments, prixParCle]
  )

  const saisies = useMemo(
    () => alimentsCalculables
      .filter(a => (quantites[a.id] ?? 0) > 0)
      .map(a => ({ aliment: a, quantiteBrute: quantites[a.id] })),
    [alimentsCalculables, quantites]
  )

  const rationActuelle = useMemo(
    () => saisies.length > 0 ? evaluerRationManuelle(saisies, besoinEnergie, besoinPDI, capaciteIngestion) : null,
    [saisies, besoinEnergie, besoinPDI, capaciteIngestion]
  )

  // Tient le parent à jour avec la ration saisie (null tant qu'aucun aliment n'a de quantité)
  useEffect(() => {
    if (!onSnapshotChange) return
    if (!rationActuelle || rationActuelle.totalMS <= 0) {
      onSnapshotChange(null)
      return
    }
    const pctOrigine = (valeur: string) =>
      (rationActuelle.aliments
        .filter(i => (origines[i.aliment.id] ?? '') === valeur)
        .reduce((s, i) => s + i.quantiteMS, 0) / rationActuelle.totalMS) * 100
    const pctFerme = pctOrigine('ferme')
    const pctRegion = pctOrigine('region')
    onSnapshotChange({
      besoins: {
        energie: besoinEnergie,
        uniteEnergie: animalType === 'vache' ? 'UFL' : 'UFV',
        pdi: besoinPDI,
        capaciteIngestion,
        calcium: besoins.calcium,
        phosphore: besoins.phosphore,
        eau: besoins.eauRecommandee,
      },
      aliments: rationActuelle.aliments.map(i => ({
        nom: i.aliment.nom,
        categorie: i.aliment.categorie,
        quantiteBrute: i.quantiteBrute,
        quantiteMS: i.quantiteMS,
        origine: origines[i.aliment.id] ?? '',
        prixParKg: i.aliment.prix_par_kg ?? 0,
        cout: i.cout,
      })),
      resume: {
        coutTotal: rationActuelle.totalCout,
        statut: rationActuelle.statut,
        totalMS: rationActuelle.totalMS,
        couvertureEnergie: rationActuelle.couvertureUFL,
        couverturePDI: rationActuelle.couverturePDI,
        couvertureMS: rationActuelle.couvertureMS,
        pctFerme,
        pctRegion,
        pctExterieur: pctOrigine('exterieur'),
        pctNonPrecisee: pctOrigine(''),
        pctLocal: pctFerme + pctRegion,
      },
    })
  }, [rationActuelle, origines, onSnapshotChange, animalType, besoins, besoinEnergie, besoinPDI, capaciteIngestion])

  const correction = useMemo(() => {
    if (!rationActuelle || rationActuelle.statut === 'vert') return null
    return proposerCorrection(animalType, rationActuelle, besoinEnergie, besoinPDI, capaciteIngestion, alimentsCalculables)
  }, [rationActuelle, animalType, besoinEnergie, besoinPDI, capaciteIngestion, alimentsCalculables])

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1 space-y-4">
        <FeedSelector
          aliments={aliments}
          quantites={quantites}
          onQuantiteChange={handleQuantiteChange}
          origines={origines}
          onOrigineChange={(id, origine) => setOrigines(prev => ({ ...prev, [id]: origine }))}
        />
      </div>

      <div className="lg:col-span-2 space-y-4">
        {/* Besoins calculés pour l'animal : toujours visibles dès que le calcul a été lancé,
            indépendamment des aliments saisis. */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Besoins calculés pour cet animal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="rounded-lg border border-gray-200 p-3">
                <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                  <Zap className="h-3.5 w-3.5 text-yellow-600" /> Énergie
                </div>
                <div className="text-lg font-bold">{besoinEnergie.toFixed(2)} <span className="text-xs font-normal text-gray-500">{animalType === 'vache' ? 'UFL/UFV' : 'UFV'}</span></div>
              </div>
              <div className="rounded-lg border border-gray-200 p-3">
                <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                  <Leaf className="h-3.5 w-3.5 text-green-600" /> Protéines
                </div>
                <div className="text-lg font-bold">{besoinPDI.toFixed(0)} <span className="text-xs font-normal text-gray-500">g PDI</span></div>
              </div>
              <div className="rounded-lg border border-gray-200 p-3">
                <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                  <Gauge className="h-3.5 w-3.5 text-purple-600" /> Capacité d'ingestion
                </div>
                <div className="flex items-center gap-1.5">
                  <Input
                    type="number"
                    min={0}
                    step={0.1}
                    value={capaciteSaisie}
                    onChange={(e) => setCapaciteSaisie(e.target.value)}
                    placeholder={besoins.capaciteIngestion.toFixed(1)}
                    aria-label="Capacité d'ingestion (kg MS par jour)"
                    className="h-8 w-20 px-2 text-base font-bold"
                  />
                  <span className="text-xs font-normal text-gray-500">kg MS</span>
                </div>
                <div className="mt-1 text-[11px] text-gray-500">
                  {capaciteModifiee ? `Saisie par vous (calculée : ${besoins.capaciteIngestion.toFixed(1)})` : 'Calculée — modifiable'}
                </div>
              </div>
              <div className="rounded-lg border border-gray-200 p-3">
                <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                  <GlassWater className="h-3.5 w-3.5 text-cyan-600" /> Eau
                </div>
                <div className="text-lg font-bold">{besoins.eauRecommandee.toFixed(0)} <span className="text-xs font-normal text-gray-500">L/jour</span></div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm text-gray-600">
              <div>Calcium: <span className="font-semibold text-gray-900">{besoins.calcium.toFixed(0)} g/jour</span></div>
              <div>Phosphore: <span className="font-semibold text-gray-900">{besoins.phosphore.toFixed(0)} g/jour</span></div>
            </div>
          </CardContent>
        </Card>

        {/* Origine des aliments choisis et pourcentage de chacune (toujours affichée) */}
        <OrigineRation ration={rationActuelle} origines={origines} />

        {/* Coût de la ration en DT, d'après les prix saisis sous chaque aliment */}
        <CoutRation ration={rationActuelle} />

        {!rationActuelle && (
          <Card className="border-dashed border-2 border-gray-300 bg-gray-50/50">
            <CardContent className="py-10 text-center text-gray-500">
              Cochez les aliments que vous avez et entrez les quantités en kg pour vérifier si votre ration couvre ces besoins.
            </CardContent>
          </Card>
        )}

        {rationActuelle && (
          <>
            {rationActuelle.statut === 'vert' ? (
              <Card className="border-green-200 bg-green-50">
                <CardContent className="flex items-center gap-3 py-4">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                  <div>
                    <div className="font-semibold text-green-800">Ça va ! Votre ration est équilibrée.</div>
                    <div className="text-sm text-green-700">
                      Elle couvre les besoins calculés pour cet animal (énergie, protéines, matière sèche).
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="flex items-center gap-3 py-4">
                  <AlertTriangle className="h-6 w-6 text-orange-600" />
                  <div>
                    <div className="font-semibold text-orange-800">Votre ration n'est pas équilibrée.</div>
                    <div className="text-sm text-orange-700">
                      Voir la correction proposée ci-dessous pour la compléter.
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <NutritionCharts ration={rationActuelle} animalType={animalType} />
            <NutritionSummary ration={rationActuelle} besoins={besoinsEffectifs} animalType={animalType} />
            <RationTable ration={rationActuelle} animalType={animalType} />

            {correction && correction.besoinCorrection && (
              <Card className="border-blue-200 bg-blue-50/50">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <PlusCircle className="h-5 w-5 text-blue-600" />
                    <CardTitle className="text-base text-blue-900">Correction proposée</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-1 text-sm text-blue-900">
                    {correction.messages.map((m, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-0.5">•</span>
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>

                  {correction.ajouts.length > 0 && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-blue-200">
                            <th className="text-left py-2 px-2 font-semibold">Aliment à ajouter</th>
                            <th className="text-right py-2 px-2 font-semibold">Quantité (kg brute/jour)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {correction.ajouts.map((a, idx) => (
                            <tr key={idx} className="border-b border-blue-100">
                              <td className="py-2 px-2">
                                {a.aliment.nom}
                                {a.aliment.biologique && <span className="ml-2 text-xs text-green-600">bio</span>}
                              </td>
                              <td className="text-right py-2 px-2 font-semibold">{a.quantiteAjoutee.toFixed(1)} kg</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {correction.ajouts.length > 0 && (
                    <div className="pt-2 border-t border-blue-200">
                      <p className="text-sm font-medium text-blue-900 mb-2">Ration corrigée (avec ces ajouts) :</p>
                      <div className="grid grid-cols-3 gap-3 text-sm">
                        <div className="rounded bg-white p-2 border border-blue-100">
                          <div className="text-xs text-gray-500">Énergie</div>
                          <div className="font-bold">{correction.rationCorrigee.couvertureUFL.toFixed(0)}%</div>
                        </div>
                        <div className="rounded bg-white p-2 border border-blue-100">
                          <div className="text-xs text-gray-500">Protéines</div>
                          <div className="font-bold">{correction.rationCorrigee.couverturePDI.toFixed(0)}%</div>
                        </div>
                        <div className="rounded bg-white p-2 border border-blue-100">
                          <div className="text-xs text-gray-500">Matière sèche</div>
                          <div className="font-bold">{correction.rationCorrigee.couvertureMS.toFixed(0)}%</div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  )
}
