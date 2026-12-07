import { NextResponse } from 'next/server'
import { getSessionUser, isAuthEnabled } from '@/lib/auth-utils'
import { creerCodeRecuperation } from '@/lib/recovery'

export const dynamic = 'force-dynamic'

// Génère (ou remplace) le code de récupération de l'utilisateur connecté
export async function POST() {
  if (!isAuthEnabled()) return NextResponse.json({ error: 'Non disponible' }, { status: 404 })
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  const code = await creerCodeRecuperation(user.id)
  return NextResponse.json({ code })
}
