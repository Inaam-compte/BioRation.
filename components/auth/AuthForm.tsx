"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth-client'
import { CodeRecuperation } from '@/components/auth/CodeRecuperation'

type Mode = 'sign-in' | 'sign-up'
type Methode = 'motdepasse' | 'lien'

interface Props {
  mode: Mode
  google: boolean
  lienEmail: boolean
  redirection: string
  dejaConnecte?: boolean
}

export function AuthForm({ mode, google, lienEmail, redirection, dejaConnecte }: Props) {
  const inscription = mode === 'sign-up'
  const [methode, setMethode] = useState<Methode>('motdepasse')
  const [prenom, setPrenom] = useState('')
  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')
  const [envoye, setEnvoye] = useState('')
  const [codeRecuperation, setCodeRecuperation] = useState('')

  const nomComplet = `${prenom.trim()} ${nom.trim()}`.trim()

  const soumettre = async (e: React.FormEvent) => {
    e.preventDefault()
    setErreur('')
    setEnvoye('')
    setChargement(true)
    try {
      if (methode === 'lien') {
        const { error } = await authClient.signIn.magicLink({
          email,
          // le nom n'est utilisé que si le compte est créé par ce lien
          ...(nomComplet ? { name: nomComplet } : {}),
          callbackURL: redirection,
        })
        if (error) setErreur(error.message || "Impossible d'envoyer le lien.")
        else setEnvoye(`Un lien de connexion vient d'être envoyé à ${email}. Ouvrez votre boîte mail et cliquez dessus.`)
      } else if (inscription) {
        const { error } = await authClient.signUp.email({
          email,
          password: motDePasse,
          name: nomComplet,
          callbackURL: redirection,
        })
        if (error) setErreur(traduire(error.code, error.message))
        else if (lienEmail) setEnvoye(`Compte créé. Un e-mail de confirmation vient d'être envoyé à ${email} : cliquez sur le lien pour activer votre compte.`)
        else {
          // sans envoi d'e-mails : connecté directement ; on remet d'abord le code de récupération
          const res = await fetch('/api/recovery/generate', { method: 'POST' }).catch(() => null)
          const donnees = res && res.ok ? await res.json().catch(() => null) : null
          if (donnees?.code) setCodeRecuperation(donnees.code)
          else window.location.assign(redirection)
        }
      } else {
        const { error } = await authClient.signIn.email({ email, password: motDePasse, callbackURL: redirection })
        if (error) setErreur(traduire(error.code, error.message))
        else window.location.assign(redirection)
      }
    } catch {
      setErreur('Une erreur est survenue. Réessayez dans un instant.')
    } finally {
      setChargement(false)
    }
  }

  const avecGoogle = async () => {
    setErreur('')
    await authClient.signIn.social({ provider: 'google', callbackURL: redirection })
  }

  const besoinNom = inscription // nom et prénom demandés à l'inscription, quelle que soit la méthode

  if (codeRecuperation) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-green-100 bg-white p-6 shadow-lg">
        <h1 className="text-2xl font-bold text-green-800">Compte créé ✓</h1>
        <p className="mb-4 mt-1 text-sm text-gray-600">Dernière étape avant d&apos;entrer : conservez votre code de récupération.</p>
        <CodeRecuperation code={codeRecuperation} libelleSuite="Entrer dans l'application" onSuite={() => window.location.assign(redirection)} />
      </div>
    )
  }

  if (dejaConnecte && !chargement) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-green-100 bg-white p-6 shadow-lg">
        <h1 className="text-2xl font-bold text-green-800">Vous êtes déjà connecté</h1>
        <Button className="mt-4 w-full bg-green-600 hover:bg-green-700" onClick={() => window.location.assign(redirection)}>
          Entrer dans l&apos;application
        </Button>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-green-100 bg-white p-6 shadow-lg">
      <h1 className="text-2xl font-bold text-green-800">
        {inscription ? 'Créer mon compte' : 'Connexion'}
      </h1>
      <p className="mt-1 text-sm text-gray-600">
        {inscription
          ? 'Renseignez vos informations ; votre compte est lié à votre adresse e-mail.'
          : 'Connectez-vous pour retrouver vos animaux, aliments et rations.'}
      </p>

      {google && (
        <>
          <Button type="button" variant="outline" className="mt-5 w-full" onClick={avecGoogle}>
            Continuer avec Google
          </Button>
          <div className="my-4 flex items-center gap-3 text-xs text-gray-400">
            <div className="h-px flex-1 bg-gray-200" /> ou <div className="h-px flex-1 bg-gray-200" />
          </div>
        </>
      )}

      {lienEmail && (
        <div className={`${google ? '' : 'mt-5'} mb-4 grid grid-cols-2 gap-1 rounded-lg bg-gray-100 p-1 text-sm`}>
          {([['motdepasse', 'Mot de passe'], ['lien', 'Lien par e-mail']] as const).map(([cle, libelle]) => (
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
      {!lienEmail && !google && <div className="mt-5" />}

      <form onSubmit={soumettre} className="space-y-3">
        {besoinNom && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="prenom">Prénom</Label>
              <Input id="prenom" required value={prenom} onChange={(e) => setPrenom(e.target.value)} autoComplete="given-name" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="nom">Nom</Label>
              <Input id="nom" required value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="family-name" />
            </div>
          </div>
        )}
        <div className="space-y-1">
          <Label htmlFor="email">Adresse e-mail</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        {methode === 'motdepasse' && (
          <div className="space-y-1">
            <Label htmlFor="mdp">Mot de passe {inscription && <span className="text-gray-400">(8 caractères minimum)</span>}</Label>
            <Input
              id="mdp"
              type="password"
              required
              minLength={8}
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              autoComplete={inscription ? 'new-password' : 'current-password'}
            />
            {!inscription && (
              <div className="text-right">
                <Link href="/forgot-password" className="text-sm font-medium text-green-700 underline">Mot de passe oublié ?</Link>
              </div>
            )}
          </div>
        )}

        {erreur && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{erreur}</p>}
        {envoye && <p className="rounded bg-green-50 p-2 text-sm text-green-800">{envoye}</p>}

        <Button type="submit" disabled={chargement} className="w-full bg-green-600 hover:bg-green-700">
          {chargement
            ? 'Veuillez patienter…'
            : methode === 'lien'
              ? 'Recevoir mon lien de connexion'
              : inscription ? 'Créer mon compte' : 'Me connecter'}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-600">
        {inscription ? (
          <>Déjà un compte ? <Link href="/sign-in" className="font-medium text-green-700 underline">Se connecter</Link></>
        ) : (
          <>Pas encore de compte ? <Link href="/sign-up" className="font-medium text-green-700 underline">Créer un compte</Link></>
        )}
      </p>
    </div>
  )
}

function traduire(code: string | undefined, message: string | undefined): string {
  switch (code) {
    case 'USER_ALREADY_EXISTS':
    case 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL':
      return 'Un compte existe déjà avec cette adresse e-mail. Connectez-vous.'
    case 'INVALID_EMAIL_OR_PASSWORD':
      return 'E-mail ou mot de passe incorrect.'
    case 'EMAIL_NOT_VERIFIED':
      return "Adresse e-mail non confirmée. Un nouveau lien de confirmation vient de vous être envoyé."
    case 'PASSWORD_TOO_SHORT':
      return 'Le mot de passe doit contenir au moins 8 caractères.'
    case 'INVALID_EMAIL':
      return "Adresse e-mail invalide."
    default:
      return message || 'Une erreur est survenue.'
  }
}
