import { prisma } from '@/lib/prisma'
import { requireUserId } from '@/lib/auth-utils'
import { GestionFinanciere } from '@/components/aliments/GestionFinanciere'

// Toujours à jour : la liste des aliments et les prix enregistrés changent à chaque visite.
export const dynamic = 'force-dynamic'

// Mêmes exclusions que le module de rationnement
const ALIMENTS_EXCLUS = ['Urée', 'Bicarbonate de sodium', 'Ray-grass anglais']

export default async function GestionFinancierePage() {
  const userId = await requireUserId()

  const [aliments, prix] = await Promise.all([
    prisma.aliment.findMany({
      where: { name_fr: { notIn: ALIMENTS_EXCLUS } },
      orderBy: { name_fr: 'asc' },
    }),
    prisma.prixAliment.findMany({ where: { userId } }),
  ])

  // Même répartition que dans la ration : verdures et fourrages (NDF >= 40 %) d'un côté,
  // concentrés de l'autre.
  const alimentsBase = aliments.map((a) => {
    const ndf = a.ndf_per_kg_ms ?? a.ndf_percentage_brut ?? 0
    const categorie: 'fourrage' | 'verdure' | 'concentre' = a.category_fr.toLowerCase().includes('verdure')
      ? 'verdure'
      : ndf >= 40
        ? 'fourrage'
        : 'concentre'
    return { nom: a.name_fr, categorie }
  })

  const prixInitiaux = prix.map((p) => ({ nom: p.nom, prixParKg: p.prixParKg }))

  return <GestionFinanciere alimentsBase={alimentsBase} prixInitiaux={prixInitiaux} />
}
