"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { calculateDairyCowNeeds, DairyCowNeeds } from '@/lib/inra-calculations'

interface Props {
  onCalculated?: (needs: DairyCowNeeds) => void
}

export function DairyCowCalculator({ onCalculated }: Props) {
  // Champs vides au départ : l'utilisateur saisit ses propres valeurs
  const [pv, setPv] = useState<string>('')
  const [production, setProduction] = useState<string>('')
  const [taux, setTaux] = useState<string>('')
  const [stadeGest, setStadeGest] = useState<string>('')
  const [primipare, setPrimipare] = useState<boolean>(false)
  const [stageLact, setStageLact] = useState<'' | 'debut' | 'milieu' | 'fin'>('')

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault()
    const needs = calculateDairyCowNeeds({
      pv: Number(pv),
      productionLait: Number(production),
      tauxButyreux: Number(taux),
      stadeGestation: Number(stadeGest),
      primipare,
      // Les menus sont obligatoires : ici stageLact n'est jamais vide
      stageLactation: stageLact as 'debut' | 'milieu' | 'fin'
    })

    if (onCalculated) onCalculated(needs)
  }

  return (
    <Card className="border-emerald-200 shadow-sm">
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle className="text-xl text-emerald-800">Calculateur vaches laitières (INRA)</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label>Poids vif (kg)</Label>
            <Input type="number" min="0" required value={pv} onChange={(e) => setPv(e.target.value)} />
          </div>

          <div>
            <Label>Production de lait (kg/jour)</Label>
            <Input type="number" min="0" required value={production} onChange={(e) => setProduction(e.target.value)} />
          </div>

          <div>
            <Label>Taux butyreux (%)</Label>
            <Input type="number" min="0" required value={taux} step="0.1" onChange={(e) => setTaux(e.target.value)} />
          </div>

          <div>
            <Label>Stade de lactation</Label>
            <select className="w-full rounded-md border p-2" required value={stageLact} onChange={(e) => setStageLact(e.target.value as '' | 'debut' | 'milieu' | 'fin')}>
              <option value="" disabled>Sélectionner</option>
              <option value="debut">Début</option>
              <option value="milieu">Milieu</option>
              <option value="fin">Fin</option>
            </select>
          </div>

          <div>
            <Label>Stade de gestation (mois)</Label>
            <select className="w-full rounded-md border p-2" required value={stadeGest} onChange={(e) => setStadeGest(e.target.value)}>
              <option value="" disabled>Sélectionner</option>
              <option value={0}>Non gestante</option>
              <option value={6}>Inférieur à 7 mois de gestation</option>
              <option value={7}>7 mois</option>
              <option value={8}>8 mois</option>
              <option value={9}>9 mois</option>
            </select>
          </div>

          <div>
            <Label>Primipare</Label>
            <div className="mt-2">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={primipare} onChange={(e) => setPrimipare(e.target.checked)} />
                <span className="text-sm">Oui</span>
              </label>
            </div>
          </div>

          <div className="md:col-span-3 flex gap-2 justify-end">
            <Button type="submit">Calculer</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
