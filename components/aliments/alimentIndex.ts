import { fourragesVerts, fourragesSecs } from './AlimentsGrossiersTables'
import { graminees, legumineuses, autresGrains } from './MatieresPremieresTables'
import { tables as sousProduitsTables } from './SousProduitsTables'
import { groups as culturesGroups } from './CulturesFourrageresTables'

// Catégories affichées sous forme de tableaux de référence (écrits dans le code)
export const GROSSIERS = 'Aliments grossiers'
export const CONCENTRES = 'Aliments concentrés'
export const SOUS_PRODUITS = 'Sous-produits'
export const CULTURES_FOURRAGERES = 'Cultures fourragères'

export const STATIC_TABLE_CATEGORIES = new Set([
  GROSSIERS,
  CONCENTRES,
  SOUS_PRODUITS,
  CULTURES_FOURRAGERES,
])

export type NameMode = 'fr' | 'ar'

export type NameSource = { fr: string; ar: string; category: string }

export type NameEntry = {
  key: string
  fr: string
  ars: string[]
  categories: string[]
}

export type LetterGroup = { letter: string; entries: NameEntry[] }

const stripAccents = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '')

export const frKey = (value: string) =>
  stripAccents(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

// Les titres des tableaux ont la forme « Nom français (الاسم العربي) »
export const parseTitle = (title: string) => {
  const match = title.match(/^(.*?)\s*\(([^)]*)\)\s*$/)
  return match
    ? { fr: match[1].trim(), ar: match[2].trim() }
    : { fr: title.trim(), ar: '' }
}

const AR_DIACRITICS = /[ً-ٰٟـ]/g

// Clé de tri arabe : sans voyelles brèves, sans l'article « ال », hamza unifiés
const arSortKey = (value: string) =>
  value
    .replace(AR_DIACRITICS, '')
    .trim()
    .replace(/^ال(?=\S)/, '')
    .replace(/[أإآٱ]/g, 'ا')
    // Lettres dialectales : ڨ (qaf tunisien) → ق, ڤ → ف, پ → ب, چ → ج, گ → ك
    .replace(/ڨ/g, 'ق')
    .replace(/ڤ/g, 'ف')
    .replace(/پ/g, 'ب')
    .replace(/چ/g, 'ج')
    .replace(/گ/g, 'ك')

const arLetter = (value: string) => {
  const ch = arSortKey(value).charAt(0)
  if (!/[ء-ي]/.test(ch)) return '#'
  if (ch === 'ا') return 'أ'
  if (ch === 'ى') return 'ي'
  if (ch === 'ة') return 'ه'
  return ch
}

const frLetter = (value: string) => {
  const ch = stripAccents(value).charAt(0).toUpperCase()
  return /[A-Z]/.test(ch) ? ch : '#'
}

const tableSources = (
  groups: { title: string }[],
  category: string,
): NameSource[] => groups.map((group) => ({ ...parseTitle(group.title), category }))

// Tous les aliments des tableaux de référence + éventuels aliments de la base
// (cartes) passés en paramètre.
export function buildNameEntries(extra: NameSource[] = []): NameEntry[] {
  const sources: NameSource[] = [
    ...tableSources([...fourragesVerts, ...fourragesSecs], GROSSIERS),
    ...tableSources([...graminees, ...legumineuses, ...autresGrains], CONCENTRES),
    ...tableSources(sousProduitsTables, SOUS_PRODUITS),
    ...culturesGroups.flatMap((group) =>
      group.cultures.map((culture) => ({
        fr: culture.fr,
        ar: culture.ar,
        category: CULTURES_FOURRAGERES,
      })),
    ),
    ...extra,
  ]

  // Un même aliment présent dans plusieurs catégories n'apparaît qu'une fois
  const byKey = new Map<string, NameEntry>()
  for (const source of sources) {
    const key = frKey(source.fr)
    if (!key) continue
    const entry = byKey.get(key) ?? { key, fr: source.fr, ars: [], categories: [] }
    if (source.ar && !entry.ars.includes(source.ar)) entry.ars.push(source.ar)
    if (!entry.categories.includes(source.category)) entry.categories.push(source.category)
    byKey.set(key, entry)
  }
  return [...byKey.values()]
}

export function groupByLetter(entries: NameEntry[], mode: NameMode): LetterGroup[] {
  const sorted = [...entries].sort((a, b) =>
    mode === 'fr'
      ? frKey(a.fr).localeCompare(frKey(b.fr), 'fr')
      : arSortKey(a.ars[0] ?? '').localeCompare(arSortKey(b.ars[0] ?? ''), 'ar'),
  )

  const groups: LetterGroup[] = []
  for (const entry of sorted) {
    const letter = mode === 'fr' ? frLetter(entry.fr) : arLetter(entry.ars[0] ?? '')
    const last = groups[groups.length - 1]
    if (last && last.letter === letter) {
      last.entries.push(entry)
    } else {
      const existing = groups.find((group) => group.letter === letter)
      if (existing) existing.entries.push(entry)
      else groups.push({ letter, entries: [entry] })
    }
  }

  // Les noms sans lettre reconnue (« # ») passent à la fin
  return [...groups.filter((g) => g.letter !== '#'), ...groups.filter((g) => g.letter === '#')]
}
