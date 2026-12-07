import { redirect } from 'next/navigation'
import { NouveauMotDePasse } from '@/components/auth/NouveauMotDePasse'
import { isAuthEnabled } from '@/lib/auth-utils'

export const dynamic = 'force-dynamic'

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  if (!isAuthEnabled()) redirect('/dashboard')
  const { token } = await searchParams
  // Sans lien valide (pas de jeton), on renvoie vers la demande
  if (!token) redirect('/forgot-password')

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 via-white to-green-50 p-4">
      <NouveauMotDePasse token={token} />
    </div>
  )
}
