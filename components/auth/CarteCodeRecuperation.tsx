"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { CodeRecuperation } from '@/components/auth/CodeRecuperation'

/** Carte des Paramètres : (re)générer son code de récupération du mot de passe. */
export function CarteCodeRecuperation() {
  const [code, setCode] = useState('')
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')

  const generer = async () => {
    if (!window.confirm('Générer un nouveau code ? L\'ancien code ne fonctionnera plus.')) return
    setErreur('')
    setChargement(true)
    try {
      const res = await fetch('/api/recovery/generate', { method: 'POST' })
      const donnees = await res.json().catch(() => ({}))
      if (res.ok) setCode(donnees.code)
      else setErreur(donnees.error || 'Impossible de générer le code.')
    } catch {
      setErreur('Impossible de générer le code.')
    } finally {
      setChargement(false)
    }
  }

  return (
    <div className="rounded-lg border border-green-100 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900">Code de récupération du mot de passe</h2>
      <p className="mt-1 text-sm text-gray-600">
        Ce code permet de redéfinir votre mot de passe si vous l&apos;oubliez (page « Mot de passe oublié » de la connexion).
        Il est affiché une seule fois ; en générer un nouveau invalide l&apos;ancien.
      </p>
      {code ? (
        <div className="mt-4"><CodeRecuperation code={code} /></div>
      ) : (
        <Button type="button" onClick={generer} disabled={chargement} className="mt-4 bg-green-600 hover:bg-green-700">
          {chargement ? 'Veuillez patienter…' : 'Générer un nouveau code'}
        </Button>
      )}
      {erreur && <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{erreur}</p>}
    </div>
  )
}
