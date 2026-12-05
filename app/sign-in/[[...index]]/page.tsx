import { pageAuth } from '@/components/auth/authPage'

export const dynamic = 'force-dynamic'

export default function SignInPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  return pageAuth('sign-in', searchParams)
}
