// Informations à renseigner selon l'espèce / le type d'animal (formulaire « Ajouter un animal »).

export type AgeUnit = 'jours' | 'semaines' | 'mois'

export interface TypeAnimal {
  label: string
  emoji: string
  // Phases physiologiques proposées (la première est la valeur par défaut)
  phases: string[]
  // Femelle reproductrice : on demande la parité
  parite?: boolean
  // Production laitière, jours de lactation, jours de gestation
  lait?: boolean
  lactation?: boolean
  gestation?: boolean
  // Poule pondeuse : taux de ponte
  ponte?: boolean
  // Animal à l'engrais : gain moyen quotidien visé
  gain?: boolean
  // Unité d'âge proposée par défaut
  ageUnit: AgeUnit
  // Suggestions de races (la saisie reste libre)
  races: string[]
}

export interface Espece {
  label: string
  image: string
  types: TypeAnimal[]
}

const RACES_BOVINS = ['Holstein', 'Frisonne (Pie noire)', 'Montbéliarde', 'Brune des Alpes', 'Charolaise', 'Limousine', 'Locale', 'Croisée']
const RACES_OVINS = ['Barbarine', 'Queue fine de l’Ouest', 'Noire de Thibar', 'Sicilo-Sarde', 'D’man', 'Croisée']
const RACES_CAPRINS = ['Locale', 'Alpine', 'Saanen', 'Damascus (Shami)', 'Croisée']
const RACES_LAPINS = ['Néo-Zélandais', 'Californien', 'Géant des Flandres', 'Hybride commercial', 'Locale']

export const ESPECES: Espece[] = [
  {
    label: 'Bovins',
    image: '/LOGOS/Bovins.png',
    types: [
      { label: 'Vache', emoji: '🐄', phases: ['Lactation', 'Tarie', 'Gestation', 'Croissance'], parite: true, lait: true, lactation: true, gestation: true, ageUnit: 'mois', races: RACES_BOVINS },
      { label: 'Veau et Velle', emoji: '🐮', phases: ['Allaitement', 'Sevrage', 'Croissance'], gain: true, ageUnit: 'mois', races: RACES_BOVINS },
      { label: 'Taurillon', emoji: '🐂', phases: ['Croissance', 'Engraissement'], gain: true, ageUnit: 'mois', races: RACES_BOVINS },
    ],
  },
  {
    label: 'Ovins',
    image: '/LOGOS/ovins.png',
    types: [
      { label: 'Brebis', emoji: '🐑', phases: ['Lactation', 'Gestation', 'Tarie'], parite: true, lait: true, lactation: true, gestation: true, ageUnit: 'mois', races: RACES_OVINS },
      { label: 'Agneau', emoji: '🐏', phases: ['Allaitement', 'Sevrage', 'Croissance'], gain: true, ageUnit: 'mois', races: RACES_OVINS },
      { label: 'Engraissement ovins', emoji: '🐏', phases: ['Croissance', 'Engraissement'], gain: true, ageUnit: 'mois', races: RACES_OVINS },
    ],
  },
  {
    label: 'Caprins',
    image: '/LOGOS/Caprins.png',
    types: [
      { label: 'Chèvre', emoji: '🐐', phases: ['Lactation', 'Gestation', 'Tarie'], parite: true, lait: true, lactation: true, gestation: true, ageUnit: 'mois', races: RACES_CAPRINS },
      { label: 'Chevreau', emoji: '🐐', phases: ['Allaitement', 'Sevrage', 'Croissance'], gain: true, ageUnit: 'mois', races: RACES_CAPRINS },
    ],
  },
  {
    label: 'Volailles',
    image: '/LOGOS/Volailles.png',
    types: [
      { label: 'Poulet de chair', emoji: '🐔', phases: ['Démarrage', 'Croissance', 'Finition'], gain: true, ageUnit: 'jours', races: ['Cobb 500', 'Ross 308', 'Hubbard', 'Locale / fermière'] },
      { label: 'Poule pondeuse', emoji: '🐓', phases: ['Élevage (poulette)', 'Ponte'], ponte: true, ageUnit: 'semaines', races: ['Isa Brown', 'Lohmann Brown', 'Hy-Line', 'Locale / fermière'] },
      { label: 'Dinde', emoji: '🦃', phases: ['Démarrage', 'Croissance', 'Finition'], gain: true, ageUnit: 'semaines', races: ['Dinde blanche', 'Dinde bronzée', 'Locale'] },
      { label: 'Canard', emoji: '🦆', phases: ['Démarrage', 'Croissance', 'Finition'], gain: true, ageUnit: 'semaines', races: ['Pékin', 'Barbarie', 'Locale'] },
    ],
  },
  {
    label: 'Lapins',
    image: '/LOGOS/lap.png',
    types: [
      { label: 'Lapine reproductrice', emoji: '🐇', phases: ['Gestation', 'Lactation', 'Repos'], parite: true, lactation: true, gestation: true, ageUnit: 'mois', races: RACES_LAPINS },
      { label: 'Lapin à l\'engrais', emoji: '🐇', phases: ['Croissance', 'Finition'], gain: true, ageUnit: 'semaines', races: RACES_LAPINS },
      { label: 'Lapereau', emoji: '🐇', phases: ['Allaitement', 'Sevrage', 'Croissance'], gain: true, ageUnit: 'semaines', races: RACES_LAPINS },
    ],
  },
]

// Exemple de poids (kg) affiché dans la case, selon le type d'animal
export const POIDS_EXEMPLE: Record<string, string> = {
  'Vache': '650',
  'Veau et Velle': '80',
  'Taurillon': '400',
  'Brebis': '55',
  'Agneau': '25',
  'Engraissement ovins': '35',
  'Chèvre': '50',
  'Chevreau': '15',
  'Poulet de chair': '1.8',
  'Poule pondeuse': '1.9',
  'Dinde': '8',
  'Canard': '3',
  'Lapine reproductrice': '4.5',
  'Lapin à l\'engrais': '2.5',
  'Lapereau': '0.8',
}

export const PARITE_OPTIONS = ['Primipare', 'Multipare']

// Valeur enregistrée pour la parité des animaux qui n'en ont pas (champ obligatoire en base)
export const PARITE_NON_APPLICABLE = 'Non applicable'

export function trouverType(label: string): { espece: Espece; type: TypeAnimal } | null {
  for (const espece of ESPECES) {
    const type = espece.types.find((t) => t.label === label)
    if (type) return { espece, type }
  }
  return null
}
