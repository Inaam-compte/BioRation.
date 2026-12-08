'use client'

import { useCallback, useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  ESPECES,
  PARITE_NON_APPLICABLE,
  PARITE_OPTIONS,
  POIDS_EXEMPLE,
  trouverType,
  type AgeUnit,
  type TypeAnimal,
} from '@/lib/animal-species'

interface AddAnimalDialogProps {
  children?: React.ReactNode
  mode?: 'create' | 'edit'
  animalId?: string
  initialData?: {
    name?: string | null
    species: string
    weight: number
    physiologicalPhase: string
    parity: string
    milkProduction?: number | null
    daysInLactation?: number | null
    daysInGestation?: number | null
    race?: string | null
    ageValue?: number | null
    ageUnit?: string | null
    dailyGain?: number | null
    layingRate?: number | null
  }
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onSuccess?: () => void
}

const FORM_VIDE = {
  name: '',
  species: '',
  race: '',
  weight: '',
  physiologicalPhase: '',
  parity: '',
  milkProduction: '',
  daysInLactation: '',
  daysInGestation: '',
  ageValue: '',
  ageUnit: 'mois' as AgeUnit,
  dailyGain: '',
  layingRate: '',
}

// Type inconnu (ancienne fiche) : on garde l'ancien formulaire complet
const TYPE_PAR_DEFAUT: TypeAnimal = {
  label: '',
  emoji: '',
  phases: ['Lactation', 'Tarie', 'Gestation', 'Croissance'],
  parite: true,
  lait: true,
  lactation: true,
  gestation: true,
  ageUnit: 'mois',
  races: [],
}

export function AddAnimalDialog({
  children,
  mode = 'create',
  animalId,
  initialData,
  open,
  onOpenChange,
  onSuccess,
}: AddAnimalDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [speciesGroup, setSpeciesGroup] = useState<string>('')
  const router = useRouter()

  const isControlled = typeof open === 'boolean'
  const dialogOpen = isControlled ? open : internalOpen
  const setDialogOpen = (nextOpen: boolean) => {
    if (!isControlled) {
      setInternalOpen(nextOpen)
    }
    onOpenChange?.(nextOpen)
  }

  const [formData, setFormData] = useState(FORM_VIDE)

  const resetForm = useCallback(() => {
    setFormData(FORM_VIDE)
    setSpeciesGroup('')
  }, [])

  const applyInitialData = useCallback(() => {
    if (!initialData) {
      resetForm()
      return
    }

    setFormData({
      name: initialData.name || '',
      species: initialData.species || '',
      race: initialData.race || '',
      weight: initialData.weight?.toString() || '',
      physiologicalPhase: initialData.physiologicalPhase || '',
      parity: initialData.parity && initialData.parity !== PARITE_NON_APPLICABLE ? initialData.parity : '',
      milkProduction: initialData.milkProduction?.toString() || '',
      daysInLactation: initialData.daysInLactation?.toString() || '',
      daysInGestation: initialData.daysInGestation?.toString() || '',
      ageValue: initialData.ageValue?.toString() || '',
      ageUnit: (initialData.ageUnit as AgeUnit) || trouverType(initialData.species)?.type.ageUnit || 'mois',
      dailyGain: initialData.dailyGain?.toString() || '',
      layingRate: initialData.layingRate?.toString() || '',
    })
    setSpeciesGroup(trouverType(initialData.species)?.espece.label ?? '')
  }, [initialData, resetForm])

  useEffect(() => {
    if (mode === 'edit' && initialData) {
      applyInitialData()
    }
  }, [mode, initialData, applyInitialData])

  // Type d'animal choisi : détermine les champs affichés
  const trouve = trouverType(formData.species)
  const type: TypeAnimal | null = formData.species ? (trouve?.type ?? { ...TYPE_PAR_DEFAUT, label: formData.species }) : null
  const phases = type
    ? type.phases.includes(formData.physiologicalPhase) || !formData.physiologicalPhase
      ? type.phases
      : [...type.phases, formData.physiologicalPhase]
    : []

  const choisirType = (sub: TypeAnimal) => {
    // Changer de type repart de champs propres à ce type (nom et poids sont conservés)
    setFormData(prev => ({
      ...FORM_VIDE,
      name: prev.name,
      weight: prev.weight,
      species: sub.label,
      ageUnit: sub.ageUnit,
    }))
  }

  const maj = (champ: keyof typeof FORM_VIDE, valeur: string) =>
    setFormData(prev => ({ ...prev, [champ]: valeur }))

  const peutValider =
    !!type && !!formData.weight && !!formData.physiologicalPhase && (!type.parite || !!formData.parity)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!type) return
    setLoading(true)

    try {
      const isEdit = mode === 'edit' && !!animalId
      const response = await fetch(isEdit ? `/api/animals/${animalId}` : '/api/animals', {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          species: formData.species,
          race: formData.race.trim() || null,
          weight: parseFloat(formData.weight),
          physiologicalPhase: formData.physiologicalPhase,
          parity: type.parite ? formData.parity : PARITE_NON_APPLICABLE,
          milkProduction: type.lait && formData.milkProduction ? parseFloat(formData.milkProduction) : null,
          daysInLactation: type.lactation && formData.daysInLactation ? parseInt(formData.daysInLactation) : null,
          daysInGestation: type.gestation && formData.daysInGestation ? parseInt(formData.daysInGestation) : null,
          ageValue: formData.ageValue ? parseInt(formData.ageValue) : null,
          ageUnit: formData.ageValue ? formData.ageUnit : null,
          dailyGain: type.gain && formData.dailyGain ? parseFloat(formData.dailyGain) : null,
          layingRate: type.ponte && formData.layingRate ? parseFloat(formData.layingRate) : null,
        }),
      })

      if (response.ok) {
        setDialogOpen(false)
        resetForm()
        onSuccess?.()
        router.refresh()
      }
    } catch (error) {
      console.error('Error creating animal:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog
      open={dialogOpen}
      onOpenChange={(nextOpen) => {
        setDialogOpen(nextOpen)
        if (nextOpen && mode === 'edit') {
          applyInitialData()
        }
        if (!nextOpen && mode === 'create') {
          resetForm()
        }
      }}
    >
      <DialogTrigger asChild>
        {children || (
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-2" />
            Ajouter un animal
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{mode === 'edit' ? "Modifier l'animal" : 'Ajouter un nouvel animal'}</DialogTitle>
          <DialogDescription>
            {mode === 'edit'
              ? "Mettez à jour les informations de l'animal"
              : "Renseignez les informations de l'animal pour calculer ses besoins nutritionnels"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Espèce — tiles */}
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Espèce *</Label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {ESPECES.map((grp) => (
                <button
                  key={grp.label}
                  type="button"
                  onClick={() => {
                    setSpeciesGroup(grp.label)
                    setFormData(prev => ({ ...FORM_VIDE, name: prev.name, weight: prev.weight }))
                  }}
                  className={`flex min-w-0 flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 px-2 py-3 text-sm font-semibold transition-all ${
                    speciesGroup === grp.label
                      ? 'border-green-500 bg-green-50 text-green-700 shadow-sm'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-green-300 hover:bg-green-50'
                  }`}
                >
                  <span className="relative aspect-square w-full max-w-[5.5rem] overflow-hidden rounded-lg">
                    <Image
                      src={grp.image}
                      alt={grp.label}
                      fill
                      sizes="88px"
                      className="object-cover"
                    />
                  </span>
                  {grp.label}
                </button>
              ))}
            </div>
          </div>

          {/* Type d'animal de l'espèce — tiles */}
          {speciesGroup && (
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                {speciesGroup} — choisir *
              </Label>
              <div className="flex flex-wrap gap-2">
                {(ESPECES.find(g => g.label === speciesGroup)?.types ?? []).map((sub) => (
                  <button
                    key={sub.label}
                    type="button"
                    onClick={() => choisirType(sub)}
                    className={`flex items-center gap-2 rounded-xl border-2 py-2 px-4 text-sm font-semibold transition-all ${
                      formData.species === sub.label
                        ? 'border-green-500 bg-green-50 text-green-700 shadow-sm'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-green-300 hover:bg-green-50'
                    }`}
                  >
                    <span className="text-lg">{sub.emoji}</span>
                    {sub.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Informations propres au type d'animal choisi */}
          {type && (
          <>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="name">Nom (optionnel)</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => maj('name', e.target.value)}
                placeholder={`ex: ${formData.species} n°1`}
              />
            </div>

            {/* Race : toujours possible, liste de suggestions mais saisie libre */}
            <div>
              <Label htmlFor="race">Race (optionnel)</Label>
              <Input
                id="race"
                list="races-suggestions"
                value={formData.race}
                onChange={(e) => maj('race', e.target.value)}
                placeholder="Choisir ou écrire la race"
                autoComplete="off"
              />
              <datalist id="races-suggestions">
                {type.races.map((r) => <option key={r} value={r} />)}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="weight">Poids corporel (kg) *</Label>
              <Input
                id="weight"
                type="number"
                step="0.01"
                min="0"
                value={formData.weight}
                onChange={(e) => maj('weight', e.target.value)}
                placeholder={`ex: ${POIDS_EXEMPLE[formData.species] ?? '50'}`}
                required
              />
            </div>

            <div>
              <Label htmlFor="physiologicalPhase">Phase physiologique *</Label>
              <Select
                value={formData.physiologicalPhase}
                onValueChange={(value) => maj('physiologicalPhase', value)}
              >
                <SelectTrigger id="physiologicalPhase">
                  <SelectValue placeholder="Sélectionnez la phase" />
                </SelectTrigger>
                <SelectContent>
                  {phases.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="ageValue">Âge (optionnel)</Label>
              <div className="flex gap-2">
                <Input
                  id="ageValue"
                  type="number"
                  min="0"
                  value={formData.ageValue}
                  onChange={(e) => maj('ageValue', e.target.value)}
                  placeholder="ex: 6"
                />
                <Select value={formData.ageUnit} onValueChange={(value) => maj('ageUnit', value)}>
                  <SelectTrigger className="w-32" aria-label="Unité d'âge">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="jours">jours</SelectItem>
                    <SelectItem value="semaines">semaines</SelectItem>
                    <SelectItem value="mois">mois</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {type.parite && (
              <div>
                <Label htmlFor="parity">Parité *</Label>
                <Select value={formData.parity} onValueChange={(value) => maj('parity', value)}>
                  <SelectTrigger id="parity">
                    <SelectValue placeholder="Sélectionnez la parité" />
                  </SelectTrigger>
                  <SelectContent>
                    {PARITE_OPTIONS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}

            {type.gain && (
              <div>
                <Label htmlFor="dailyGain">Gain moyen quotidien visé (g/jour)</Label>
                <Input
                  id="dailyGain"
                  type="number"
                  min="0"
                  value={formData.dailyGain}
                  onChange={(e) => maj('dailyGain', e.target.value)}
                  placeholder="ex: 1000"
                />
              </div>
            )}

            {type.ponte && (
              <div>
                <Label htmlFor="layingRate">Taux de ponte (%)</Label>
                <Input
                  id="layingRate"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.layingRate}
                  onChange={(e) => maj('layingRate', e.target.value)}
                  placeholder="ex: 85"
                />
              </div>
            )}

            {type.lait && (
              <div>
                <Label htmlFor="milkProduction">Production laitière (kg/jour)</Label>
                <Input
                  id="milkProduction"
                  type="number"
                  step="0.1"
                  value={formData.milkProduction}
                  onChange={(e) => maj('milkProduction', e.target.value)}
                  placeholder="ex: 25.5"
                />
              </div>
            )}
          </div>

          {(type.lactation || type.gestation) && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {type.lactation && (
                <div>
                  <Label htmlFor="daysInLactation">Jours en lactation</Label>
                  <Input
                    id="daysInLactation"
                    type="number"
                    value={formData.daysInLactation}
                    onChange={(e) => maj('daysInLactation', e.target.value)}
                    placeholder="ex: 120"
                  />
                </div>
              )}

              {type.gestation && (
                <div>
                  <Label htmlFor="daysInGestation">Jours de gestation</Label>
                  <Input
                    id="daysInGestation"
                    type="number"
                    value={formData.daysInGestation}
                    onChange={(e) => maj('daysInGestation', e.target.value)}
                    placeholder="ex: 180"
                  />
                </div>
              )}
            </div>
          )}

          </> /* fin des champs propres au type d'animal */
          )}

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={loading || !peutValider}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading
                ? (mode === 'edit' ? 'Mise à jour...' : 'Création...')
                : (mode === 'edit' ? 'Mettre à jour' : 'Créer l\'animal')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
