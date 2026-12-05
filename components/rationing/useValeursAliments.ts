"use client"

import { useCallback, useEffect, useState } from 'react'

/**
 * Valeurs nutritionnelles saisies par l'utilisateur pour les aliments de référence
 * (page Aliments) qui n'en ont pas. Elles sont stockées dans le navigateur
 * (localStorage), pas en base de données.
 * MS en %, UFL par kg de MS, PDIE / PDIN / Ca / P en g par kg de MS.
 */
export type ValeursAliment = {
  ms: number
  ufl: number
  pdie: number
  pdin: number
  ca: number
  p: number
  bio: boolean
}

const STORAGE_KEY = 'biorotation.valeursAliments.v1'

const isNombre = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0

function nettoyer(brut: unknown): Record<string, ValeursAliment> {
  const resultat: Record<string, ValeursAliment> = {}
  if (!brut || typeof brut !== 'object') return resultat
  for (const [id, v] of Object.entries(brut as Record<string, any>)) {
    if (
      v && isNombre(v.ms) && v.ms > 0 && v.ms <= 100 &&
      isNombre(v.ufl) && isNombre(v.pdie) && isNombre(v.pdin) && isNombre(v.ca) && isNombre(v.p)
    ) {
      resultat[id] = { ms: v.ms, ufl: v.ufl, pdie: v.pdie, pdin: v.pdin, ca: v.ca, p: v.p, bio: v.bio === true }
    }
  }
  return resultat
}

function ecrire(valeurs: Record<string, ValeursAliment>) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(valeurs))
  } catch {
    // stockage indisponible (navigation privée, quota) : les valeurs restent en mémoire
  }
}

export function useValeursAliments() {
  const [valeurs, setValeurs] = useState<Record<string, ValeursAliment>>({})

  // Lecture après le montage pour éviter un décalage d'hydratation
  useEffect(() => {
    try {
      const texte = window.localStorage.getItem(STORAGE_KEY)
      if (texte) setValeurs(nettoyer(JSON.parse(texte)))
    } catch {
      // contenu illisible : on repart de zéro
    }
  }, [])

  const enregistrer = useCallback((id: string, v: ValeursAliment) => {
    setValeurs((prev) => {
      const next = { ...prev, [id]: v }
      ecrire(next)
      return next
    })
  }, [])

  const reinitialiser = useCallback((id: string) => {
    setValeurs((prev) => {
      const { [id]: _retire, ...reste } = prev
      ecrire(reste)
      return reste
    })
  }, [])

  return { valeurs, enregistrer, reinitialiser }
}
