import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { requireUserId } from '@/lib/auth-utils'
import { clePrixAliment } from '@/lib/prix-aliments'

const schema = z.object({
  prix: z
    .array(
      z.object({
        nom: z.string().trim().min(1).max(200),
        prixParKg: z.number().finite().min(0).max(1_000_000),
      })
    )
    .max(2000),
})

export async function GET() {
  try {
    const userId = await requireUserId()
    const prix = await prisma.prixAliment.findMany({ where: { userId } })
    return NextResponse.json(prix.map((p) => ({ cle: p.cle, nom: p.nom, prixParKg: p.prixParKg })))
  } catch (error) {
    console.error('Error fetching prices:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Remplace l'ensemble des prix de l'utilisateur par la liste envoyée (un aliment dont le
// prix est vidé n'est tout simplement plus dans la liste).
export async function PUT(request: Request) {
  try {
    const userId = await requireUserId()
    const { prix } = schema.parse(await request.json())

    // Une seule ligne par aliment (la dernière saisie l'emporte)
    const parCle = new Map<string, { cle: string; nom: string; prixParKg: number }>()
    for (const p of prix) {
      const cle = clePrixAliment(p.nom)
      if (cle) parCle.set(cle, { cle, nom: p.nom, prixParKg: p.prixParKg })
    }

    await prisma.$transaction([
      prisma.prixAliment.deleteMany({ where: { userId } }),
      prisma.prixAliment.createMany({
        data: [...parCle.values()].map((p) => ({ userId, ...p })),
      }),
    ])

    return NextResponse.json({ enregistres: parCle.size })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Prix invalides' }, { status: 400 })
    }
    console.error('Error saving prices:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
