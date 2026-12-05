/**
 * Estimation interne de la valeur nutritive (UFL, PDIE, PDIN) des aliments de la page
 * « Aliments », à partir de leur composition chimique (MAT, MM/MO, MG, NDF, lignine).
 * Les tableaux ne donnent pas ces valeurs ; ce sont donc des ESTIMATIONS, pas des valeurs
 * de table INRA.
 *
 *  - Énergie : TDN par l'équation sommative NRC 2001 (fraction glucidique non pariétale,
 *    protéines, acides gras, parois corrigées de la lignine), puis
 *    ED = TDN × 4,409 Mcal ; EM = 1,01·ED − 0,45 ; ENL = 0,703·EM − 0,19 ; UFL = ENL / 1,7.
 *  - Protéines : formules INRA 1988 avec une dégradabilité théorique (DT) par défaut
 *    selon le type d'aliment et une digestibilité réelle des acides aminés de 0,9 :
 *      PDIA = 1,11·MAT·(1−DT)·0,9 ; PDIMN = 0,64·MAT·(DT−0,10) ;
 *      PDIME = 0,093·MOF avec MOF = MOD − MAT·(1−DT) et MOD ≈ 10·TDN.
 *  - Toutes les compositions des tableaux sont lues comme des % de la MS.
 *  - Un aliment n'est estimé que si MS, MAT, NDF, lignine et cendres sont disponibles
 *    dans une même colonne du tableau ; sinon on ne devine rien (retourne null).
 *  - Calcium et phosphore ne figurent pas dans les tableaux : ils valent 0 ici.
 */

type TableLike = { title: string; rows: { label: string; values: string[] }[] }

export type EstimationNutritive = {
  ms: number // % de matière brute
  ufl: number // par kg de MS
  pdie: number // g par kg de MS
  pdin: number // g par kg de MS
}

const toNumber = (s: string | undefined): number => {
  if (s === undefined) return NaN
  const t = s.trim().replace(',', '.')
  return t === '' ? NaN : parseFloat(t)
}

const normaliser = (label: string) =>
  label
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\(.*?\)/g, '')
    .toLowerCase()
    .replace(/[%]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

type Cle = 'ms' | 'mo' | 'mm' | 'ee' | 'mat' | 'ndf' | 'adl'

const CLES: Record<string, Cle> = {
  ms: 'ms', mo: 'mo', mm: 'mm', mg: 'ee', ee: 'ee', mat: 'mat', ndf: 'ndf', adl: 'adl',
}

// Plages plausibles (% de la MS) : une valeur hors plage est ignorée (coquille du tableau)
const PLAGES: Record<Cle, [number, number]> = {
  ms: [5, 100], mo: [5, 100], mm: [0, 30], ee: [0, 40], mat: [0, 50], ndf: [1, 95], adl: [0, 40],
}

type Colonne = Partial<Record<Cle, number>>

function colonnes(table: TableLike): Colonne[] {
  const n = Math.max(0, ...table.rows.map((r) => r.values.length))
  const cols: Colonne[] = Array.from({ length: n }, () => ({}))
  for (const row of table.rows) {
    const cle = CLES[normaliser(row.label)]
    if (!cle) continue
    row.values.forEach((v, i) => {
      const x = toNumber(v)
      const [min, max] = PLAGES[cle]
      if (Number.isFinite(x) && x >= min && x <= max) cols[i][cle] = x
    })
  }
  return cols
}

const moyenne = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length

// Dégradabilité théorique des protéines (valeurs usuelles approchées, à défaut de mieux)
function degradabilite(nom: string): number {
  const n = nom.toLowerCase()
  if (/ma[iï]s|sorgho/.test(n)) return 0.4
  if (/bl[eé]|orge|avoine|triticale/.test(n) && !/foin|arbuste/.test(n)) return 0.75
  return 0.7
}

export function estimerValeurNutritive(table: TableLike, nom: string): EstimationNutritive | null {
  const cols = colonnes(table)

  // Certains tableaux donnent la composition sur matière brute : on le reconnaît quand
  // MO + MM ≈ MS (la matière organique et les cendres font toute la matière sèche).
  // On ramène alors tout à la MS. Sinon les valeurs sont lues comme des % de la MS.
  for (const c of cols) {
    if (c.ms !== undefined && c.mo !== undefined && c.mm !== undefined && Math.abs(c.mo + c.mm - c.ms) < 2) {
      const k = 100 / c.ms
      for (const cle of ['mm', 'ee', 'mat', 'ndf', 'adl'] as const) {
        if (c[cle] !== undefined) c[cle] = c[cle]! * k
      }
      c.mo = 100 - c.mm
    }
  }

  // Colonnes complètes : cendres (MM, sinon 100 − MO) + MAT + NDF + lignine
  const completes = cols
    .map((c) => ({ ...c, cendres: c.mm ?? (c.mo !== undefined ? 100 - c.mo : undefined) }))
    .filter((c) => c.cendres !== undefined && c.cendres <= 30 && c.mat !== undefined && c.ndf !== undefined && c.adl !== undefined)
  if (completes.length === 0) return null

  const val = (k: 'cendres' | 'mat' | 'ndf' | 'adl') => moyenne(completes.map((c) => c[k] as number))
  const ee = (() => {
    const xs = completes.map((c) => c.ee).filter((x): x is number => x !== undefined)
    return xs.length ? moyenne(xs) : 0
  })()

  // MS : colonnes complètes d'abord, sinon n'importe quelle colonne du tableau
  const msVals = completes.map((c) => c.ms).filter((x): x is number => x !== undefined)
  const msTous = cols.map((c) => c.ms).filter((x): x is number => x !== undefined)
  const msListe = msVals.length ? msVals : msTous
  if (msListe.length === 0) return null
  const ms = moyenne(msListe)

  const mat = val('mat')
  // Moins de 1,5 % de MAT dans la MS : valeur incohérente (probablement sur brut), on n'estime pas
  if (mat < 1.5) return null
  const ndf = val('ndf')
  const lig = Math.min(val('adl'), ndf)
  const cendres = val('cendres')

  // TDN (% MS) : équation sommative NRC 2001
  const nfc = Math.max(0, 100 - (ndf + mat + ee + cendres))
  const tdNfc = 0.98 * nfc
  const tdCp = mat
  const ag = Math.max(0, ee - 1)
  const tdNdf = 0.75 * (ndf - lig) * (1 - Math.pow(lig / ndf, 0.667))
  const tdn = tdNfc + tdCp + ag * 2.25 + tdNdf - 7
  if (!(tdn > 20 && tdn < 110)) return null

  const ed = (tdn / 100) * 4.409
  const em = 1.01 * ed - 0.45
  const enl = 0.703 * em - 0.19
  const ufl = enl / 1.7
  if (!(ufl > 0.2 && ufl < 1.8)) return null

  // Protéines (g/kg MS)
  const matG = mat * 10
  const dt = degradabilite(nom)
  const pdia = 1.11 * matG * (1 - dt) * 0.9
  const pdimn = 0.64 * matG * (dt - 0.1)
  const mod = tdn * 10
  const mof = Math.max(0, mod - matG * (1 - dt))
  const pdime = 0.093 * mof

  const arrondi = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d
  return {
    ms: arrondi(ms, 2),
    ufl: arrondi(ufl, 2),
    pdie: Math.round(pdia + pdime),
    pdin: Math.round(pdia + pdimn),
  }
}
