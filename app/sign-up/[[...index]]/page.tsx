import { pageAuth } from '@/components/auth/authPage'

export const dynamic = 'force-dynamic'

export default function SignUpPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  return pageAuth('sign-up', searchParams)
}
