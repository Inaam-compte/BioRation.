"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth-client'
import { CodeRecuperation } from '@/components/auth/CodeRecuperation'

type Methode = 'email' | 'code'

export function MotDePasseOublie({ emailActif }: { emailActif: boolean }) {
  const [methode, setMethode] = useState<Methode>(emailActif ? 'email' : 'code')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')
  const [envoye, setEnvoye] = useState('')
  const [nouveauCode, setNouveauCode] = useState('')

  const soumettre = async (e: React.FormEvent) => {
    e.preventDefault()
    setErreur('')
    setEnvoye('')
    setChargement(true)
    try {
      if (methode === 'email') {
        const { error } = await authClient.requestPasswordReset({ email, redirectTo: '/reset-password' })
        if (error) setErreur(error.message || "Impossible d'envoyer le lien.")
        else setEnvoye(`Si un compte existe avec l'adresse ${email}, un lien de réinitialisation vient d'y être envoyé.`)
      } else {
        const res = await fetch('/api/recovery/reset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, code, motDePasse }),
        })
        const donnees = await res.json().catch(() => ({}))
        if (!res.ok) setErreur(donnees.error || 'Une erreur est survenue.')
        else setNouveauCode(donnees.code)
      }
    } catch {
      setErreur('Une erreur est survenue. Réessayez dans un instant.')
    } finally {
      setChargement(false)
    }
  }

  if (nouveauCode) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-green-100 bg-white p-6 shadow-lg">
        <h1 className="text-2xl font-bold text-green-800">Mot de passe modifié ✓</h1>
        <p className="mb-4 mt-1 text-sm text-gray-600">L&apos;ancien code de récupération n&apos;est plus valable : voici le nouveau.</p>
        <CodeRecuperation code={nouveauCode} libelleSuite="Aller à la connexion" onSuite={() => window.location.assign('/sign-in')} />
      </div>
    )
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-green-100 bg-white p-6 shadow-lg">
      <h1 className="text-2xl font-bold text-green-800">Mot de passe oublié</h1>
      <p className="mt-1 text-sm text-gray-600">
        {methode === 'email'
          ? 'Entrez votre adresse e-mail : nous vous envoyons un lien pour choisir un nouveau mot de passe.'
          : "Entrez votre e-mail, le code de récupération reçu à l'inscription et votre nouveau mot de passe."}
      </p>

      {emailActif && (
        <div className="mb-4 mt-5 grid grid-cols-2 gap-1 rounded-lg bg-gray-100 p-1 text-sm">
          {([['email', 'Par e-mail'], ['code', 'Avec mon code']] as const).map(([cle, libelle]) => (
            <button
              key={cle}
              type="button"
              onClick={() => { setMethode(cle); setErreur(''); setEnvoye('') }}
              className={`rounded-md py-1.5 font-medium ${methode === cle ? 'bg-white text-green-800 shadow-sm' : 'text-gray-600'}`}
            >
              {libelle}
            </button>
          ))}
        </div>
      )}
      {!emailActif && <div className="mt-5" />}

      <form onSubmit={soumettre} className="space-y-3">
        <div className="space-y-1">
          <Label htmlFor="email">Adresse e-mail</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        {methode === 'code' && (
          <>
            <div className="space-y-1">
              <Label htmlFor="code">Code de récupération</Label>
              <Input id="code" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="XXXX-XXXX-XXXX-XXXX" autoComplete="off" className="font-mono uppercase" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="mdp">Nouveau mot de passe <span className="text-gray-400">(8 caractères minimum)</span></Label>
              <Input id="mdp" type="password" required minLength={8} value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} autoComplete="new-password" />
            </div>
          </>
        )}

        {erreur && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{erreur}</p>}
        {envoye && <p className="rounded bg-green-50 p-2 text-sm text-green-800">{envoye}</p>}

        <Button type="submit" disabled={chargement} className="w-full bg-green-600 hover:bg-green-700">
          {chargement ? 'Veuillez patienter…' : methode === 'email' ? 'Recevoir le lien' : 'Changer mon mot de passe'}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-600">
        <Link href="/sign-in" className="font-medium text-green-700 underline">Retour à la connexion</Link>
      </p>
    </div>
  )
}
