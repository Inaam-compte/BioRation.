import { prisma } from '@/lib/prisma'
import { requireUserId } from '@/lib/auth-utils'
import AnimalsClient from '@/components/animals/AnimalsClient'

// Ne jamais pré-rendre statiquement : la liste des animaux doit toujours être à jour.
export const dynamic = 'force-dynamic'

export default async function AnimalsPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string }>
}) {
  const userId = await requireUserId()
  const { action } = await searchParams

  // Fetch all animals for the user
  const animals = await prisma.animal.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          <AnimalsClient
            initialAnimals={animals}
            openAddOnLoad={action === 'add'}
          />
        </div>
      </div>
    </div>
  )
}