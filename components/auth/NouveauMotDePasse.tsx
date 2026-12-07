"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth-client'

/** Formulaire ouvert depuis le lien reçu par e-mail (?token=...). */
export function NouveauMotDePasse({ token }: { token: string }) {
  const [motDePasse, setMotDePasse] = useState('')
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')
  const [fait, setFait] = useState(false)

  const soumettre = async (e: React.FormEvent) => {
    e.preventDefault()
    setErreur('')
    setChargement(true)
    try {
      const { error } = await authClient.resetPassword({ newPassword: motDePasse, token })
      if (error) setErreur('Ce lien est invalide ou a expiré. Refaites une demande de réinitialisation.')
      else setFait(true)
    } catch {
      setErreur('Une erreur est survenue. Réessayez dans un instant.')
    } finally {
      setChargement(false)
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-green-100 bg-white p-6 shadow-lg">
      <h1 className="text-2xl font-bold text-green-800">Nouveau mot de passe</h1>
      {fait ? (
        <>
          <p className="mt-3 rounded bg-green-50 p-2 text-sm text-green-800">Votre mot de passe a été modifié.</p>
          <Button className="mt-4 w-full bg-green-600 hover:bg-green-700" onClick={() => window.location.assign('/sign-in')}>Me connecter</Button>
        </>
      ) : (
        <form onSubmit={soumettre} className="mt-4 space-y-3">
          <div className="space-y-1">
            <Label htmlFor="mdp">Nouveau mot de passe <span className="text-gray-400">(8 caractères minimum)</span></Label>
            <Input id="mdp" type="password" required minLength={8} value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} autoComplete="new-password" />
          </div>
          {erreur && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{erreur}</p>}
          <Button type="submit" disabled={chargement} className="w-full bg-green-600 hover:bg-green-700">
            {chargement ? 'Veuillez patienter…' : 'Enregistrer'}
          </Button>
          <p className="text-center text-sm">
            <Link href="/forgot-password" className="font-medium text-green-700 underline">Refaire une demande</Link>
          </p>
        </form>
      )}
    </div>
  )
}
