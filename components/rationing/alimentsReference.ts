import type { AlimentDispo } from '@/lib/ration-optimizer'
import { fourragesVerts, fourragesSecs } from '@/components/aliments/AlimentsGrossiersTables'
import { graminees, legumineuses, autresGrains } from '@/components/aliments/MatieresPremieresTables'
import { tables as sousProduitsTables } from '@/components/aliments/SousProduitsTables'
import { groups as culturesGroups } from '@/components/aliments/CulturesFourrageresTables'
import { frKey, parseTitle } from '@/components/aliments/alimentIndex'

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

type Source = { nom: string; groupe: Groupe; ms: string }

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
    return { nom, groupe: typeof groupe === 'function' ? groupe(nom) : groupe, ms: formatMs(table) }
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
 * laboratoire qui ne fournissent pas (ou pas de façon fiable) l'UFL, le PDIE, le PDIN,
 * le calcium et le phosphore : ils sont donc marqués `valeursManquantes` et ne sont
 * jamais utilisés dans le calcul tant que ces valeurs ne sont pas renseignées.
 *
 * Un aliment déjà présent (même nom, même section) dans la liste de base est ignoré :
 * la version de la base, qui a des valeurs utilisables, est conservée.
 */
export function alimentsDeReference(existants: AlimentDispo[]): AlimentDispo[] {
  const deja = new Set(existants.map((a) => `${a.categorie}|${frKey(a.nom)}`))
  const ajoutes: AlimentDispo[] = []

  for (const { nom, groupe, ms } of sources()) {
    const key = frKey(nom)
    const cle = `${groupe}|${key}`
    if (EXCLUS.has(key) || deja.has(cle)) continue
    deja.add(cle)
    ajoutes.push({
      id: `ref-${groupe}-${key.replace(/ /g, '-')}`,
      nom,
      categorie: groupe,
      ms_percentage: 0,
      ufl_par_kg_ms: 0,
      pdie_par_kg_ms: 0,
      pdin_par_kg_ms: 0,
      calcium_par_kg_ms: 0,
      phosphore_par_kg_ms: 0,
      biologique: false,
      valeursManquantes: true,
      msAffichage: ms || undefined,
    })
  }

  return ajoutes
}
