import { isAuthEnabled } from '@/lib/auth-utils'

// Chargement différé : tant que l'authentification est désactivée (DISABLE_AUTH != "false"),
// Better Auth n'est pas initialisé et ces routes répondent 404.
async function gerer(methode: 'GET' | 'POST', request: Request) {
  if (!isAuthEnabled()) return new Response('Not found', { status: 404 })
  const [{ auth }, { toNextJsHandler }] = await Promise.all([
    import('@/lib/auth'),
    import('better-auth/next-js'),
  ])
  return toNextJsHandler(auth)[methode](request)
}

export const GET = (request: Request) => gerer('GET', request)
export const POST = (request: Request) => gerer('POST', request)
