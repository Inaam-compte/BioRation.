"use client"

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { calculateBeefBullNeeds, BeefBullNeeds } from '@/lib/inra-calculations'
import { Zap, AlertCircle, Leaf } from 'lucide-react'

interface BeefBullCalculatorProps {
  onCalculated?: (needs: BeefBullNeeds) => void
}

export function BeefBullCalculatorV2({ onCalculated }: BeefBullCalculatorProps) {
  // Champs vides au départ (l'utilisateur saisit ses propres valeurs)
  const [formData, setFormData] = useState<{ race: string; pv: string; gmq: string; age: string }>({
    race: '',
    pv: '',
    gmq: '',
    age: ''
  })

  const [results, setResults] = useState<BeefBullNeeds | null>(null)
  const [showResults, setShowResults] = useState(false)

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const pv = parseFloat(formData.pv)
  const gmq = parseFloat(formData.gmq)
  const age = parseFloat(formData.age)
  const formulaireComplet = formData.race !== '' && pv > 0 && gmq > 0 && age > 0

  const handleCalculate = () => {
    if (!formulaireComplet) return
    const needs = calculateBeefBullNeeds({ pv, gmq, age, race: formData.race as 'laitiere' | 'mixte' | 'viande' })
    setResults(needs)
    setShowResults(true)
    onCalculated?.(needs)
  }

  return (
    <div className="space-y-6">
      {/* Formulaire */}
      <Card className="border-amber-200 bg-amber-50/50">
        <CardHeader>
          <CardTitle className="text-amber-900">Paramètres du taurillon</CardTitle>
          <CardDescription>Entrez les caractéristiques de votre animal</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Race */}
            <div className="space-y-2">
              <Label htmlFor="race" className="text-sm font-medium">
                Race
              </Label>
              <Select value={formData.race} onValueChange={(value) => handleInputChange('race', value)}>
                <SelectTrigger id="race" className="w-full border-amber-200 focus:border-amber-500">
                  <SelectValue placeholder="Choisir la race" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="laitiere">Race laitière</SelectItem>
                  <SelectItem value="mixte">Race mixte</SelectItem>
                  <SelectItem value="viande">Race à viande</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">Type génétique du taurillon</p>
            </div>

            {/* Poids vif */}
            <div className="space-y-2">
              <Label htmlFor="pv" className="text-sm font-medium">
                Poids vif (kg)
              </Label>
              <Input
                id="pv"
                type="number"
                value={formData.pv}
                onChange={(e) => handleInputChange('pv', e.target.value)}
                className="border-amber-200 focus:border-amber-500"

              />
              <p className="text-xs text-gray-500">Poids actuel du taurillon</p>
            </div>

            {/* GMQ */}
            <div className="space-y-2">
              <Label htmlFor="gmq" className="text-sm font-medium">
                Gain moyen quotidien (g/jour)
              </Label>
              <Input
                id="gmq"
                type="number"
                step="50"
                value={formData.gmq}
                onChange={(e) => handleInputChange('gmq', e.target.value)}
                className="border-amber-200 focus:border-amber-500"

              />
              <p className="text-xs text-gray-500">Croissance quotidienne visée</p>
            </div>

            {/* Âge */}
            <div className="space-y-2">
              <Label htmlFor="age" className="text-sm font-medium">
                Âge (mois)
              </Label>
              <Input
                id="age"
                type="number"
                value={formData.age}
                onChange={(e) => handleInputChange('age', e.target.value)}
                className="border-amber-200 focus:border-amber-500"

              />
              <p className="text-xs text-gray-500">Âge actuel</p>
            </div>
          </div>

          <Button
            onClick={handleCalculate}
            disabled={!formulaireComplet}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white"
            size="lg"
          >
            Calculer les besoins
          </Button>
        </CardContent>
      </Card>

      {/* Résultats */}
      {showResults && results && (
        <div className="space-y-4">
          {results.sourceTableau && (
            <p className="rounded-md bg-amber-50 p-3 text-xs text-amber-900">
              Besoins issus du tableau INRA des taurillons à l&apos;engrais issus de troupeaux laitiers (Pie Noir).
              La capacité d&apos;ingestion est estimée à partir des UEB du tableau (1 UEB ≈ 1 kg de MS).
              {results.horsTableau && ' Poids vif ou GMQ en dehors du tableau : valeurs extrapolées, à interpréter avec prudence.'}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Énergie */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-600" />
                  <CardTitle className="text-base">Énergie</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Entretien (UFV)</span>
                  <span className="font-semibold">{results.ufvEntretien.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Croissance (UFV)</span>
                  <span className="font-semibold">{results.ufvCroissance.toFixed(2)}</span>
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between text-sm font-bold text-amber-700">
                    <span>TOTAL</span>
                    <span className="text-lg">{results.ufvTotal.toFixed(2)} UFV</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Protéines */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Leaf className="h-5 w-5 text-green-600" />
                  <CardTitle className="text-base">Protéines</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">PDI total (g)</span>
                  <span className="font-semibold">{results.pdiTotal.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">par UFV</span>
                  <span className="font-semibold">{(results.pdiTotal / results.ufvTotal).toFixed(0)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Capacité d'ingestion */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-blue-600" />
                  <CardTitle className="text-base">Ingestion</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Capacité (kg MS)</span>
                  <span className="font-semibold">{results.capaciteIngestion.toFixed(1)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">% PV</span>
                  <span className="font-semibold">{((results.capaciteIngestion / results.pv) * 100).toFixed(1)}%</span>
                </div>
              </CardContent>
            </Card>

            {/* Minéraux */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Minéraux & Eau</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Calcium (g/jour)</span>
                  <span className="font-semibold">{results.calcium.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Phosphore (g/jour)</span>
                  <span className="font-semibold">{results.phosphore.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Eau (L/jour)</span>
                  <span className="font-semibold">{results.eauRecommandee.toFixed(0)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
