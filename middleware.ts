import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getSessionCookie } from 'better-auth/cookies'

// Authentification activée seulement avec DISABLE_AUTH=false ; sinon tout reste accessible
// comme avant (compte principal partagé).
//
// Ici on vérifie seulement la présence du cookie de session (contrôle rapide). La validité
// réelle de la session est vérifiée côté serveur par requireUserId().
const PAGES_PUBLIQUES = ['/', '/sign-in', '/sign-up', '/forgot-password', '/reset-password']

export async function middleware(request: NextRequest) {
  if (process.env.DISABLE_AUTH !== 'false') return NextResponse.next()

  const { pathname } = request.nextUrl
  if (pathname.startsWith('/api/auth')) return NextResponse.next()
  if (pathname === '/api/recovery/reset') return NextResponse.next()
  if (PAGES_PUBLIQUES.includes(pathname)) return NextResponse.next()

  if (!getSessionCookie(request)) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }
    const url = new URL('/sign-in', request.url)
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
  }
  return NextResponse.next()
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}
