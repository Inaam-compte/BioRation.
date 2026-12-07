import { NextResponse } from 'next/server'
import { isAuthEnabled } from '@/lib/auth-utils'
import { reinitialiserAvecCode } from '@/lib/recovery'

export const dynamic = 'force-dynamic'

// Redéfinit le mot de passe avec l'e-mail et le code de récupération (route publique)
export async function POST(request: Request) {
  if (!isAuthEnabled()) return NextResponse.json({ error: 'Non disponible' }, { status: 404 })

  const corps = await request.json().catch(() => null)
  const email = typeof corps?.email === 'string' ? corps.email : ''
  const code = typeof corps?.code === 'string' ? corps.code : ''
  const motDePasse = typeof corps?.motDePasse === 'string' ? corps.motDePasse : ''

  if (!email || !code) return NextResponse.json({ error: 'E-mail et code requis.' }, { status: 400 })
  if (motDePasse.length < 8 || motDePasse.length > 128) {
    return NextResponse.json({ error: 'Le mot de passe doit contenir entre 8 et 128 caractères.' }, { status: 400 })
  }

  const nouveauCode = await reinitialiserAvecCode(email, code, motDePasse)
  if (!nouveauCode) return NextResponse.json({ error: 'E-mail ou code de récupération incorrect.' }, { status: 400 })
  return NextResponse.json({ ok: true, code: nouveauCode })
}
