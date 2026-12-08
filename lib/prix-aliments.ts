// Clé d'un aliment pour retrouver son prix : nom en minuscules, sans accents ni
// ponctuation (« Maïs grain » et « mais  grain » donnent la même clé).
export function clePrixAliment(nom: string): string {
  return nom
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

// Prix : dinars tunisiens (DT) par kg de matière brute, 3 décimales (millimes)
export const formatPrixDT = (valeur: number) => `${valeur.toFixed(3)} DT`
