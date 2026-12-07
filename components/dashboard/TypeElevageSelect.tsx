"use client"

import { useEffect, useState } from 'react'

const STORAGE_KEY = 'bioration-type-elevage'

const TYPES = [
  { value: 'biologique', label: 'Biologique' },
  { value: 'conversion', label: 'En conversion' },
  { value: 'conventionnel', label: 'Conventionnel' },
] as const

/** Choix du type d'élevage (page d'accueil) ; mémorisé sur cet appareil. */
export function TypeElevageSelect() {
  const [type, setType] = useState('')

  useEffect(() => {
    try {
      const enregistre = localStorage.getItem(STORAGE_KEY)
      if (enregistre && TYPES.some((t) => t.value === enregistre)) setType(enregistre)
    } catch {
      // stockage indisponible : le choix reste valable pour la session
    }
  }, [])

  const choisir = (valeur: string) => {
    setType(valeur)
    try {
      if (valeur) localStorage.setItem(STORAGE_KEY, valeur)
      else localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignoré
    }
  }

  return (
    <select
      aria-label="Type d'élevage"
      value={type}
      onChange={(e) => choisir(e.target.value)}
      className="w-full max-w-xs rounded-md border-2 border-emerald-700 bg-white px-4 py-2.5 text-lg font-bold text-emerald-900 focus:border-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
    >
      <option value="" disabled hidden>Type d&apos;élevage</option>
      {TYPES.map((t) => (
        <option key={t.value} value={t.value}>{t.label}</option>
      ))}
    </select>
  )
}
