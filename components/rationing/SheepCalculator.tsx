"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { calculateSheepNeeds, SheepNeeds } from '@/lib/inra-calculations'

interface Props {
  onCalculated?: (needs: SheepNeeds) => void
}

export function SheepCalculator({ onCalculated }: Props) {
  // Champs vides au départ (l'utilisateur saisit ses propres valeurs)
  const [pvTexte, setPvTexte] = useState('')
  const [gmqTexte, setGmqTexte] = useState('')
  const [ageTexte, setAgeTexte] = useState('')

  const pv = parseFloat(pvTexte)
  const gmq = parseFloat(gmqTexte)
  const age = parseFloat(ageTexte)
  const formulaireComplet = pv > 0 && gmq > 0 && age > 0

  const handleCalculate = () => {
    if (!formulaireComplet) return
    const needs = calculateSheepNeeds({ pv, gmq, age })
    onCalculated?.(needs)
  }

  return (
    <div className="space-y-6">
      <Card className="border-sky-200 bg-sky-50/50">
        <CardHeader>
          <CardTitle className="text-sky-900">Paramètres de l'ovin</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Poids vif (kg)</Label>
              <Input type="number" value={pvTexte} onChange={(e) => setPvTexte(e.target.value)} />
            </div>
            <div>
              <Label>GMQ (g/jour)</Label>
              <Input type="number" value={gmqTexte} onChange={(e) => setGmqTexte(e.target.value)} />
            </div>
            <div>
              <Label>Âge (mois)</Label>
              <Input type="number" value={ageTexte} onChange={(e) => setAgeTexte(e.target.value)} />
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <Button onClick={handleCalculate} disabled={!formulaireComplet} className="bg-sky-600 hover:bg-sky-700 text-white">Calculer</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
