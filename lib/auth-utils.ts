import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

/**
 * Identité de l'utilisateur.
 *
 * - DISABLE_AUTH != "false" (par défaut) : aucune connexion, tout le monde utilise le compte
 *   principal ci-dessous (comportement historique).
 * - DISABLE_AUTH = "false" : connexion obligatoire (Better Auth), chaque utilisateur ne voit
 *   que ses propres données.
 */

// Compte principal utilisé quand l'authentification est désactivée
export const DEFAULT_USER_ID = 'main-account-user-id'

export const isAuthEnabled = () => process.env.DISABLE_AUTH === 'false'

export type SessionUtilisateur = { id: string; name: string; email: string }

/** Utilisateur connecté, ou null (toujours le compte principal si l'authentification est désactivée). */
export async function getSessionUser(): Promise<SessionUtilisateur | null> {
  if (!isAuthEnabled()) {
    return { id: DEFAULT_USER_ID, name: 'Compte Principal', email: 'main@account.local' }
  }
  const { auth } = await import('@/lib/auth')
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return null
  return { id: session.user.id, name: session.user.name, email: session.user.email }
}

/**
 * Identifiant de l'utilisateur connecté. Sans session valide, redirige vers la page de
 * connexion (pages serveur) ; dans une route API, la requête est déjà refusée en 401 par
 * le middleware quand il n'y a aucun cookie de session.
 */
export async function requireUserId(): Promise<string> {
  const user = await getSessionUser()
  if (!user) redirect('/sign-in')
  return user.id
}
