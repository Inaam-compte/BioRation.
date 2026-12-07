"use client"

import { useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'bioration-type-elevage'

const TYPES = [
  { value: 'biologique', label: 'Biologique' },
  { value: 'conversion', label: 'En conversion' },
  { value: 'conventionnel', label: 'Conventionnel' },
] as const

/**
 * Choix du type d'élevage (page d'accueil). Le bouton affiche toujours « Type d'élevage » ;
 * la liste propose les trois types et coche celui qui est choisi (mémorisé sur cet appareil).
 */
export function TypeElevageSelect() {
  const [type, setType] = useState('')
  const [ouvert, setOuvert] = useState(false)
  const conteneur = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      const enregistre = localStorage.getItem(STORAGE_KEY)
      if (enregistre && TYPES.some((t) => t.value === enregistre)) setType(enregistre)
    } catch {
      // stockage indisponible : le choix reste valable pour la session
    }
  }, [])

  // Fermer la liste en cliquant ailleurs ou avec Échap
  useEffect(() => {
    if (!ouvert) return
    const clicExterieur = (e: MouseEvent) => {
      if (conteneur.current && !conteneur.current.contains(e.target as Node)) setOuvert(false)
    }
    const echap = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOuvert(false)
    }
    document.addEventListener('mousedown', clicExterieur)
    document.addEventListener('keydown', echap)
    return () => {
      document.removeEventListener('mousedown', clicExterieur)
      document.removeEventListener('keydown', echap)
    }
  }, [ouvert])

  const choisir = (valeur: string) => {
    setType(valeur)
    setOuvert(false)
    try {
      localStorage.setItem(STORAGE_KEY, valeur)
    } catch {
      // ignoré
    }
  }

  return (
    <div ref={conteneur} className="relative w-full max-w-xs">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={ouvert}
        onClick={() => setOuvert((o) => !o)}
        className="flex w-full items-center justify-between rounded-md border-2 border-emerald-700 bg-white px-4 py-2.5 text-lg font-bold text-emerald-900 focus:border-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
      >
        <span>Type d&apos;élevage</span>
        <span aria-hidden="true" className={`text-sm transition-transform ${ouvert ? 'rotate-180' : ''}`}>▾</span>
      </button>

      {ouvert && (
        <ul
          role="listbox"
          aria-label="Type d'élevage"
          className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border border-emerald-200 bg-white shadow-lg"
        >
          {TYPES.map((t) => (
            <li
              key={t.value}
              role="option"
              aria-selected={type === t.value}
              onClick={() => choisir(t.value)}
              className={`flex cursor-pointer items-center justify-between px-4 py-2.5 text-base text-emerald-900 hover:bg-emerald-50 ${type === t.value ? 'bg-emerald-50 font-bold' : ''}`}
            >
              <span>{t.label}</span>
              {type === t.value && <span aria-hidden="true">✓</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
