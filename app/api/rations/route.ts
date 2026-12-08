import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { requireUserId } from '@/lib/auth-utils'

const rationSchema = z.object({
  titre: z.string().trim().min(1).max(120),
  animalType: z.enum(['vache', 'taurillon', 'ovin']),
  besoins: z.record(z.string(), z.unknown()),
  aliments: z
    .array(
      z.object({
        nom: z.string(),
        categorie: z.string().optional(),
        quantiteBrute: z.number().nonnegative(),
        quantiteMS: z.number().nonnegative(),
        origine: z.string().optional(),
        prixParKg: z.number().nonnegative().optional(),
        cout: z.number().nonnegative().optional(),
      })
    )
    .min(1)
    .max(100),
  resume: z.record(z.string(), z.unknown()),
})

export async function POST(request: Request) {
  try {
    const userId = await requireUserId()
    const data = rationSchema.parse(await request.json())

    const ration = await prisma.ration.create({
      data: {
        userId,
        titre: data.titre,
        animalType: data.animalType,
        besoins: data.besoins as object,
        aliments: data.aliments,
        resume: data.resume as object,
      },
    })

    return NextResponse.json({ id: ration.id })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Ration invalide' }, { status: 400 })
    }
    console.error('Error saving ration:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
