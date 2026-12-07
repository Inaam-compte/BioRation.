/**
 * Apports alimentaires recommandés des taurillons précoces à l'engrais issus des troupeaux
 * laitiers — race Pie Noir (Micol, tableau 12.4, références INRA).
 *
 * Colonnes reprises : poids vif, gain de poids vif (GMQ), UFV et PDI par jour. La capacité
 * d'ingestion du tableau est exprimée en UEB (une seule valeur par poids vif) ; elle est
 * convertie en kg de MS/jour par l'encombrement de la ration (voir ci-dessous).
 */

type LigneGmq = { gmq: number; ufv: number; pdi: number }
type PaliersPoids = { pv: number; ueb: number; lignes: LigneGmq[] }

export const TABLEAU_PIE_NOIR: PaliersPoids[] = [
  { pv: 150, ueb: 4.4, lignes: [{ gmq: 1000, ufv: 3.3, pdi: 380 }, { gmq: 1200, ufv: 3.7, pdi: 420 }, { gmq: 1400, ufv: 4.0, pdi: 465 }, { gmq: 1600, ufv: 4.5, pdi: 500 }] },
  { pv: 200, ueb: 5.3, lignes: [{ gmq: 1000, ufv: 3.9, pdi: 425 }, { gmq: 1200, ufv: 4.3, pdi: 465 }, { gmq: 1400, ufv: 4.7, pdi: 510 }, { gmq: 1600, ufv: 5.2, pdi: 545 }] },
  { pv: 250, ueb: 6.0, lignes: [{ gmq: 1000, ufv: 4.4, pdi: 465 }, { gmq: 1200, ufv: 4.9, pdi: 510 }, { gmq: 1400, ufv: 5.4, pdi: 550 }, { gmq: 1600, ufv: 5.9, pdi: 585 }] },
  { pv: 300, ueb: 6.7, lignes: [{ gmq: 1000, ufv: 5.0, pdi: 505 }, { gmq: 1200, ufv: 5.5, pdi: 545 }, { gmq: 1400, ufv: 6.0, pdi: 585 }, { gmq: 1600, ufv: 6.6, pdi: 620 }] },
  { pv: 350, ueb: 7.4, lignes: [{ gmq: 1000, ufv: 5.5, pdi: 540 }, { gmq: 1200, ufv: 6.1, pdi: 580 }, { gmq: 1400, ufv: 6.7, pdi: 615 }, { gmq: 1600, ufv: 7.4, pdi: 645 }] },
  { pv: 400, ueb: 8.0, lignes: [{ gmq: 1000, ufv: 6.1, pdi: 575 }, { gmq: 1200, ufv: 6.7, pdi: 615 }, { gmq: 1400, ufv: 7.4, pdi: 645 }] },
  { pv: 450, ueb: 8.6, lignes: [{ gmq: 1000, ufv: 6.6, pdi: 610 }, { gmq: 1200, ufv: 7.4, pdi: 645 }, { gmq: 1400, ufv: 8.2, pdi: 665 }] },
  { pv: 500, ueb: 9.1, lignes: [{ gmq: 1000, ufv: 7.3, pdi: 645 }, { gmq: 1200, ufv: 8.1, pdi: 665 }, { gmq: 1400, ufv: 9.0, pdi: 680 }] },
  { pv: 550, ueb: 9.7, lignes: [{ gmq: 800, ufv: 7.1, pdi: 650 }, { gmq: 1000, ufv: 8.0, pdi: 670 }, { gmq: 1200, ufv: 8.9, pdi: 680 }] },
  { pv: 600, ueb: 10.2, lignes: [{ gmq: 800, ufv: 7.7, pdi: 680 }, { gmq: 1000, ufv: 8.8, pdi: 680 }] },
  { pv: 650, ueb: 10.7, lignes: [{ gmq: 800, ufv: 8.5, pdi: 680 }] },
]

/**
 * Encombrement de la ration (UEB par kg de MS) utilisé pour convertir la capacité d'ingestion
 * du tableau (UEB) en kg de MS/jour. Le tableau ne donne pas la capacité en kg de MS : on retient
 * 1,0 UEB/kg MS, valeur courante d'une ration d'engraissement (ensilage de maïs + concentré).
 * Estimation à confirmer : une ration plus fibreuse (foin, paille) en fait ingérer moins.
 */
export const ENCOMBREMENT_RATION_UEB_PAR_KG_MS = 1.0

/** Interpolation linéaire entre points triés ; extrapolation avec le dernier segment hors bornes. */
function interpoler(points: { x: number; y: number }[], x: number): number {
  if (points.length === 1) return points[0].y
  let i = 0
  while (i < points.length - 2 && x > points[i + 1].x) i++
  const a = points[i]
  const b = points[i + 1]
  return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x)
}

export interface BesoinsTaurillonLaitier {
  ufv: number
  pdi: number
  /** Capacité d'ingestion en kg de MS/jour */
  capaciteMS: number
  /** Capacité d'ingestion lue dans le tableau, en UEB */
  capaciteUEB: number
  /** Vrai si le poids vif ou le GMQ sort du domaine du tableau (valeurs extrapolées) */
  horsTableau: boolean
}

export function besoinsTaurillonLaitier(pv: number, gmq: number): BesoinsTaurillonLaitier {
  // Pour chaque poids du tableau : UFV et PDI au GMQ demandé (interpolation / extrapolation sur le GMQ)
  // (le palier 650 kg n'a qu'une ligne : on lui applique la pente du palier précédent)
  const valeurAuGmq = (idx: number, champ: 'ufv' | 'pdi'): number => {
    const { lignes } = TABLEAU_PIE_NOIR[idx]
    if (lignes.length > 1) return interpoler(lignes.map((l) => ({ x: l.gmq, y: l[champ] })), gmq)
    const precedent = TABLEAU_PIE_NOIR[idx - 1].lignes
    const [a, b] = precedent.slice(-2)
    const pente = (b[champ] - a[champ]) / (b.gmq - a.gmq)
    return lignes[0][champ] + pente * (gmq - lignes[0].gmq)
  }
  const parPoids = TABLEAU_PIE_NOIR.map((p, idx) => ({
    pv: p.pv,
    ueb: p.ueb,
    ufv: valeurAuGmq(idx, 'ufv'),
    pdi: valeurAuGmq(idx, 'pdi'),
  }))

  const ufv = Math.max(0, interpoler(parPoids.map((p) => ({ x: p.pv, y: p.ufv })), pv))
  const pdi = Math.max(0, interpoler(parPoids.map((p) => ({ x: p.pv, y: p.pdi })), pv))
  const capaciteUEB = Math.max(0, interpoler(parPoids.map((p) => ({ x: p.pv, y: p.ueb })), pv))

  // Hors tableau : poids vif en dehors de 150-650 kg, ou GMQ absent des lignes des deux paliers
  // de poids encadrant le poids vif (ex. 1 600 g/j à 500 kg) : valeurs alors extrapolées.
  const bas = [...TABLEAU_PIE_NOIR].reverse().find((p) => p.pv <= pv) ?? TABLEAU_PIE_NOIR[0]
  const haut = TABLEAU_PIE_NOIR.find((p) => p.pv >= pv) ?? TABLEAU_PIE_NOIR[TABLEAU_PIE_NOIR.length - 1]
  const dansLignes = (p: PaliersPoids) => gmq >= p.lignes[0].gmq && gmq <= p.lignes[p.lignes.length - 1].gmq
  const horsTableau =
    pv < TABLEAU_PIE_NOIR[0].pv || pv > TABLEAU_PIE_NOIR[TABLEAU_PIE_NOIR.length - 1].pv || !dansLignes(bas) || !dansLignes(haut)

  return {
    ufv,
    pdi,
    capaciteUEB,
    capaciteMS: capaciteUEB / ENCOMBREMENT_RATION_UEB_PAR_KG_MS,
    horsTableau,
  }
}
