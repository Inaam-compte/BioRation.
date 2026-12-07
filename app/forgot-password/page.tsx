import { redirect } from 'next/navigation'
import { MotDePasseOublie } from '@/components/auth/MotDePasseOublie'
import { isAuthEnabled } from '@/lib/auth-utils'

export const dynamic = 'force-dynamic'

export default function ForgotPasswordPage() {
  // Connexion désactivée : pas de mots de passe à récupérer
  if (!isAuthEnabled()) redirect('/dashboard')

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 via-white to-green-50 p-4">
      <MotDePasseOublie emailActif={!!process.env.RESEND_API_KEY} />
    </div>
  )
}
