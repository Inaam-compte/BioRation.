import type { AlimentDispo } from '@/lib/ration-optimizer'
import { fourragesVerts, fourragesSecs } from '@/components/aliments/AlimentsGrossiersTables'
import { graminees, legumineuses, autresGrains } from '@/components/aliments/MatieresPremieresTables'
import { tables as sousProduitsTables } from '@/components/aliments/SousProduitsTables'
import { groups as culturesGroups } from '@/components/aliments/CulturesFourrageresTables'
import { frKey, parseTitle } from '@/components/aliments/alimentIndex'
import { estimerValeurNutritive, type EstimationNutritive } from '@/components/rationing/estimationNutritive'

type Groupe = AlimentDispo['categorie']

// Même exclusion que la page /rationing/new pour les aliments de la base
const EXCLUS = new Set(['ray grass anglais'])

// Sous-produits : section selon le rôle dans la ration (humide / fibreux / énergétique)
const SOUS_PRODUITS_GROUPE: Record<string, Groupe> = {
  'pulpes et enveloppes de figue de barbarie': 'verdure',
  'raquette de cactus': 'verdure',
  'grignons d olives': 'fourrage',
  'gland': 'concentre',
  'sous produits de dattes': 'concentre',
  'pulpe de caroube': 'concentre',
}

// Cultures fourragères récoltées en grain : concentrés ; les autres sont des fourrages verts
const CULTURES_EN_GRAIN = new Set(['feverole', 'lupin blanc'])

type Source = { nom: string; groupe: Groupe; ms: string; estimation?: EstimationNutritive | null }

type TableLike = { title: string; rows: { label: string; values: string[] }[] }

const toNumber = (value: string) => parseFloat(value.replace(',', '.'))

// MS (%) du tableau : une valeur telle quelle ; 2 ou 3 valeurs distinctes : toutes ;
// au-delà : la fourchette min–max. Virgule décimale comme dans les tableaux.
const formatMs = (table: TableLike): string => {
  // Libellés rencontrés : « MS (%) » et « % MS »
  const row = table.rows.find((r) => /^%?\s*MS\b/i.test(r.label.trim()))
  if (!row) return ''
  const values = [...new Set(
    row.values.map((v) => v.trim()).filter((v) => v !== '' && !Number.isNaN(toNumber(v))),
  )].map((v) => v.replace('.', ','))
  if (values.length === 0) return ''
  if (values.length <= 3) return values.join(' / ')
  const numbers = values.map(toNumber)
  const fmt = (n: number) => String(n).replace('.', ',')
  return `${fmt(Math.min(...numbers))}–${fmt(Math.max(...numbers))}`
}

const fromTables = (tables: TableLike[], groupe: Groupe | ((nom: string) => Groupe)): Source[] =>
  tables.map((table) => {
    const nom = parseTitle(table.title).fr
    return {
      nom,
      groupe: typeof groupe === 'function' ? groupe(nom) : groupe,
      ms: formatMs(table),
      estimation: estimerValeurNutritive(table, nom),
    }
  })

const sources = (): Source[] => [
  // Aliments grossiers : fourrages verts → Verdures / Ensilages, fourrages secs → Fourrages
  ...fromTables(fourragesVerts, 'verdure'),
  ...fromTables(fourragesSecs, 'fourrage'),
  // Aliments concentrés
  ...fromTables([...graminees, ...legumineuses, ...autresGrains], 'concentre'),
  // Sous-produits
  ...fromTables(sousProduitsTables, (nom) => SOUS_PRODUITS_GROUPE[frKey(nom)] ?? 'concentre'),
  // Cultures fourragères
  ...culturesGroups.flatMap((group) =>
    group.cultures.map((culture): Source => ({
      nom: culture.fr,
      groupe: CULTURES_EN_GRAIN.has(frKey(culture.fr)) ? 'concentre' : 'verdure',
      ms: '', // les fiches des cultures ne donnent pas de MS chiffrée
    })),
  ),
]

/**
 * Aliments de la page « Aliments » (tableaux de référence + cultures fourragères) à
 * ajouter à « Mes aliments disponibles ». Leurs tableaux sont des analyses de
 * laboratoire (MAT, MM, NDF…) sans UFL / PDI / Ca / P : l'UFL, le PDIE et le PDIN sont
 * estimés en interne (voir estimationNutritive.ts) quand la composition est assez
 * complète. Sinon (cultures fourragères, tableaux incomplets) ils reçoivent les valeurs
 * médianes des aliments estimés de leur section : tous les aliments sont ainsi cochables.
 *
 * Un aliment déjà présent (même nom, même section) dans la liste de base est ignoré :
 * la version de la base, qui a des valeurs utilisables, est conservée.
 */
export function alimentsDeReference(existants: Pick<AlimentDispo, 'nom' | 'categorie'>[]): AlimentDispo[] {
  const deja = new Set(existants.map((a) => `${a.categorie}|${frKey(a.nom)}`))
  const ajoutes: AlimentDispo[] = []
  const toutes = sources()

  // Valeur médiane (MS, UFL, PDIE, PDIN) des aliments estimés de chaque section : sert de
  // valeur par défaut aux aliments dont le tableau est trop incomplet (ou absent).
  const mediane = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b)
    return s.length === 0 ? 0 : s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
  }
  const parGroupe = (groupe: Groupe) => {
    const e = toutes.filter((s) => s.groupe === groupe && s.estimation).map((s) => s.estimation!)
    return {
      ms: Math.round(mediane(e.map((x) => x.ms)) * 100) / 100,
      ufl: Math.round(mediane(e.map((x) => x.ufl)) * 100) / 100,
      pdie: Math.round(mediane(e.map((x) => x.pdie))),
      pdin: Math.round(mediane(e.map((x) => x.pdin))),
    }
  }
  const defauts: Record<Groupe, ReturnType<typeof parGroupe>> = {
    fourrage: parGroupe('fourrage'),
    verdure: parGroupe('verdure'),
    concentre: parGroupe('concentre'),
  }

  for (const { nom, groupe, ms, estimation } of toutes) {
    const key = frKey(nom)
    const cle = `${groupe}|${key}`
    if (EXCLUS.has(key) || deja.has(cle)) continue
    deja.add(cle)

    // 1) estimation propre à l'aliment ; 2) sinon valeurs médianes de sa section, avec
    // sa propre MS quand le tableau n'en donne qu'une seule
    const d = defauts[groupe]
    const msPropre = /^\d+([.,]\d+)?$/.test(ms.trim()) ? toNumber(ms) : NaN
    const valeurs = estimation ?? { ...d, ms: Number.isFinite(msPropre) ? msPropre : d.ms }

    ajoutes.push({
      id: `ref-${groupe}-${key.replace(/ /g, '-')}`,
      nom,
      categorie: groupe,
      ms_percentage: valeurs.ms,
      ufl_par_kg_ms: valeurs.ufl,
      pdie_par_kg_ms: valeurs.pdie,
      pdin_par_kg_ms: valeurs.pdin,
      calcium_par_kg_ms: 0, // non fournis par les tableaux
      phosphore_par_kg_ms: 0,
      biologique: false,
    })
  }

  return ajoutes
}
