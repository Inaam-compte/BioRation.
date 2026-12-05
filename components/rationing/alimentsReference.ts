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

type Source = { nom: string; groupe: Groupe }

const fromTables = (tables: { title: string }[], groupe: Groupe | ((nom: string) => Groupe)): Source[] =>
  tables.map((table) => {
    const nom = parseTitle(table.title).fr
    return { nom, groupe: typeof groupe === 'function' ? groupe(nom) : groupe }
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

  for (const { nom, groupe } of sources()) {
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
    })
  }

  return ajoutes
}
