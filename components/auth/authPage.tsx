import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth/AuthForm'
import { getSessionUser, isAuthEnabled } from '@/lib/auth-utils'

// Redirection après connexion : uniquement un chemin interne du site
const cheminSur = (valeur: string | undefined) =>
  valeur && valeur.startsWith('/') && !valeur.startsWith('//') ? valeur : '/dashboard'

export async function pageAuth(mode: 'sign-in' | 'sign-up', searchParams: Promise<{ redirect?: string }>) {
  // Connexion désactivée : ces pages n'ont pas lieu d'être (comportement historique)
  if (!isAuthEnabled()) redirect('/dashboard')

  const { redirect: cible } = await searchParams
  const redirection = cheminSur(cible)
  if (await getSessionUser()) redirect(redirection)

  const google = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 via-white to-green-50 p-4">
      <AuthForm mode={mode} google={google} redirection={redirection} />
    </div>
  )
}
