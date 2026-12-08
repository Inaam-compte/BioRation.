import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUserId } from '@/lib/auth-utils'

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId()
    const { id } = await params

    // Seules les rations de l'utilisateur connecté peuvent être supprimées
    const { count } = await prisma.ration.deleteMany({ where: { id, userId } })
    if (count === 0) {
      return NextResponse.json({ error: 'Ration non trouvée' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Ration supprimée' })
  } catch (error) {
    console.error('Error deleting ration:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
