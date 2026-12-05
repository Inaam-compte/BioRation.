'use client'

import React from 'react'
import { DataTable, Section, fourragesVerts, fourragesSecs } from './AlimentsGrossiersTables'

type Culture = {
  fr: string
  ar: string
  latin: string
  cycle: string
  semis: string
  utilisation: string
  profil: string
  bio: string
}

type CultureGroup = {
  title: string
  ar: string
  cultures: Culture[]
}

// Cultures fourragères utilisables en alimentation animale biologique
// (contexte méditerranéen / Tunisie). Informations agronomiques qualitatives :
// les valeurs nutritionnelles chiffrées doivent provenir d'analyses (labo INAT,
// tables INRA) et ne sont donc volontairement pas renseignées ici.
export const groups: CultureGroup[] = [
  {
    title: 'Légumineuses fourragères',
    ar: 'البقوليات العلفية',
    cultures: [
      {
        fr: 'Luzerne',
        ar: 'فصة',
        latin: 'Medicago sativa',
        cycle: 'Pérenne',
        semis: 'Automne ou printemps',
        utilisation: 'Vert, foin, ensilage préfané',
        profil: 'Très riche en protéines et en calcium',
        bio: 'Fixe l’azote de l’air, excellent précédent cultural, base protéique de la ferme',
      },
      {
        fr: 'Bersim (trèfle d’Alexandrie)',
        ar: 'برسيم',
        latin: 'Trifolium alexandrinum',
        cycle: 'Annuelle',
        semis: 'Automne',
        utilisation: 'Vert (coupes multiples), foin',
        profil: 'Riche en protéines, très appétent',
        bio: 'Fixe l’azote, bien adapté aux périmètres irrigués',
      },
      {
        fr: 'Trèfle violet',
        ar: 'برسيم أحمر',
        latin: 'Trifolium pratense',
        cycle: 'Bisannuelle',
        semis: 'Automne ou printemps',
        utilisation: 'Vert, foin, ensilage',
        profil: 'Riche en protéines',
        bio: 'Fixe l’azote, à associer à une graminée pour limiter le risque de météorisation',
      },
      {
        fr: 'Trèfle de Perse',
        ar: 'برسيم فارسي',
        latin: 'Trifolium resupinatum',
        cycle: 'Annuelle',
        semis: 'Automne',
        utilisation: 'Vert, pâturage, foin',
        profil: 'Riche en protéines',
        bio: 'Tolère l’humidité du sol et une salinité modérée, fixe l’azote',
      },
      {
        fr: 'Sulla',
        ar: 'سولا',
        latin: 'Hedysarum coronarium',
        cycle: 'Bisannuelle',
        semis: 'Automne',
        utilisation: 'Pâturage, foin, vert',
        profil: 'Riche en protéines, contient des tanins condensés',
        bio: 'Adaptée aux sols argilo-calcaires, tanins bénéfiques pour la santé digestive',
      },
      {
        fr: 'Vesce commune',
        ar: 'بيقية',
        latin: 'Vicia sativa',
        cycle: 'Annuelle',
        semis: 'Automne',
        utilisation: 'Vert, foin, ensilage (en mélange avec l’avoine)',
        profil: 'Riche en protéines',
        bio: 'Fixe l’azote, mélange vesce-avoine très utilisé en bio',
      },
      {
        fr: 'Pois fourrager',
        ar: 'بازلاء علفية',
        latin: 'Pisum arvense',
        cycle: 'Annuelle',
        semis: 'Automne',
        utilisation: 'Vert, ensilage, grain (en mélange avec une céréale)',
        profil: 'Protéique, grain énergétique et protéique',
        bio: 'Fixe l’azote, le mélange céréale-protéagineux limite la verse et les adventices',
      },
      {
        fr: 'Féverole',
        ar: 'فول علفي',
        latin: 'Vicia faba var. minor',
        cycle: 'Annuelle',
        semis: 'Automne',
        utilisation: 'Grain, vert',
        profil: 'Grain riche en protéines et en amidon',
        bio: 'Source de protéines produite à la ferme, réduit l’achat de tourteaux',
      },
      {
        fr: 'Lupin blanc',
        ar: 'ترمس',
        latin: 'Lupinus albus',
        cycle: 'Annuelle',
        semis: 'Automne',
        utilisation: 'Grain, vert',
        profil: 'Grain très riche en protéines',
        bio: 'Fixe l’azote, à éviter sur sols calcaires',
      },
      {
        fr: 'Mélilot',
        ar: 'حندقوق',
        latin: 'Melilotus spp.',
        cycle: 'Annuelle ou bisannuelle',
        semis: 'Automne',
        utilisation: 'Vert, foin',
        profil: 'Riche en protéines',
        bio: 'Rustique sur sols pauvres ou salés, bien sécher le foin (risque de moisissures)',
      },
      {
        fr: 'Lotier corniculé',
        ar: 'لوتس',
        latin: 'Lotus corniculatus',
        cycle: 'Pérenne',
        semis: 'Automne ou printemps',
        utilisation: 'Pâturage, foin',
        profil: 'Protéique, contient des tanins condensés',
        bio: 'Sols pauvres, pas de risque de météorisation',
      },
      {
        fr: 'Sainfoin',
        ar: 'إسبرسيت',
        latin: 'Onobrychis viciifolia',
        cycle: 'Pérenne',
        semis: 'Automne ou printemps',
        utilisation: 'Foin, pâturage, ensilage',
        profil: 'Protéique, contient des tanins condensés',
        bio: 'Adapté aux sols calcaires et secs, pas de risque de météorisation',
      },
    ],
  },
  {
    title: 'Graminées et céréales fourragères',
    ar: 'النجيليات والحبوب العلفية',
    cultures: [
      {
        fr: 'Avoine fourragère',
        ar: 'شوفان',
        latin: 'Avena sativa',
        cycle: 'Annuelle',
        semis: 'Automne',
        utilisation: 'Vert, foin, ensilage',
        profil: 'Énergétique, fibreuse',
        bio: 'Support idéal des mélanges avec vesce ou pois fourrager',
      },
      {
        fr: 'Orge fourragère',
        ar: 'شعير',
        latin: 'Hordeum vulgare',
        cycle: 'Annuelle',
        semis: 'Automne',
        utilisation: 'Vert, pâturage, ensilage, grain',
        profil: 'Énergétique, grain riche en amidon',
        bio: 'Très rustique, tolère la sécheresse et une certaine salinité',
      },
      {
        fr: 'Triticale',
        ar: 'تريتيكال',
        latin: '× Triticosecale',
        cycle: 'Annuelle',
        semis: 'Automne',
        utilisation: 'Vert, ensilage, grain',
        profil: 'Énergétique, bonne production de biomasse',
        bio: 'Rustique, bonne productivité sur sols pauvres sans intrants de synthèse',
      },
      {
        fr: 'Seigle fourrager',
        ar: 'جاودار',
        latin: 'Secale cereale',
        cycle: 'Annuelle',
        semis: 'Automne',
        utilisation: 'Vert précoce, pâturage',
        profil: 'Fibreux, très précoce',
        bio: 'Valorise les sols pauvres et sableux, fourrage de début de saison',
      },
      {
        fr: 'Ray-grass d’Italie',
        ar: 'ريغراس إيطالي',
        latin: 'Lolium multiflorum',
        cycle: 'Annuelle ou bisannuelle',
        semis: 'Automne',
        utilisation: 'Vert, foin, ensilage',
        profil: 'Énergétique, très appétent',
        bio: 'Se cultive bien en association avec un trèfle, exige de l’eau',
      },
      {
        fr: 'Ray-grass anglais',
        ar: 'ريغراس إنجليزي',
        latin: 'Lolium perenne',
        cycle: 'Pérenne',
        semis: 'Automne',
        utilisation: 'Pâturage, foin',
        profil: 'Énergétique, très appétent',
        bio: 'Prairie de pâture, à associer au trèfle blanc',
      },
      {
        fr: 'Fétuque élevée',
        ar: 'فستوكا',
        latin: 'Festuca arundinacea',
        cycle: 'Pérenne',
        semis: 'Automne',
        utilisation: 'Pâturage, foin',
        profil: 'Fibreuse, productive',
        bio: 'Supporte la chaleur et une sécheresse modérée',
      },
      {
        fr: 'Phalaris',
        ar: 'فلاريس',
        latin: 'Phalaris aquatica',
        cycle: 'Pérenne',
        semis: 'Automne',
        utilisation: 'Pâturage, foin',
        profil: 'Fibreuse',
        bio: 'Très résistante à la sécheresse, prairie durable en climat méditerranéen',
      },
      {
        fr: 'Maïs fourrager',
        ar: 'ذرة علفية',
        latin: 'Zea mays',
        cycle: 'Annuelle d’été',
        semis: 'Printemps',
        utilisation: 'Ensilage, vert',
        profil: 'Très énergétique, pauvre en protéines',
        bio: 'Exige l’irrigation, à équilibrer avec une source de protéines (luzerne, féverole)',
      },
      {
        fr: 'Sorgho fourrager',
        ar: 'ذرة رفيعة علفية',
        latin: 'Sorghum bicolor / S. sudanense',
        cycle: 'Annuelle d’été',
        semis: 'Printemps',
        utilisation: 'Vert, ensilage, pâturage',
        profil: 'Énergétique, fibreux',
        bio: 'Tolère la sécheresse, ne pas faire pâturer les jeunes plants (risque d’acide cyanhydrique)',
      },
      {
        fr: 'Millet perlier',
        ar: 'دخن لؤلؤي',
        latin: 'Pennisetum glaucum',
        cycle: 'Annuelle d’été',
        semis: 'Printemps',
        utilisation: 'Vert, pâturage, ensilage',
        profil: 'Énergétique, fibreux',
        bio: 'Très résistant à la chaleur, bonne alternative au sorgho',
      },
    ],
  },
  {
    title: 'Crucifères et racines fourragères',
    ar: 'الصليبيات والجذور العلفية',
    cultures: [
      {
        fr: 'Colza fourrager',
        ar: 'كولزا علفي',
        latin: 'Brassica napus',
        cycle: 'Annuelle',
        semis: 'Automne',
        utilisation: 'Pâturage, vert',
        profil: 'Riche en eau et en protéines',
        bio: 'Fourrage d’hiver, à limiter dans la ration (glucosinolates)',
      },
      {
        fr: 'Chou fourrager',
        ar: 'كرنب علفي',
        latin: 'Brassica oleracea var. viridis',
        cycle: 'Annuelle ou bisannuelle',
        semis: 'Automne',
        utilisation: 'Vert, pâturage',
        profil: 'Riche en eau, protéines et minéraux',
        bio: 'Bonne production sur l’année, à limiter dans la ration (glucosinolates)',
      },
      {
        fr: 'Navet fourrager',
        ar: 'لفت علفي',
        latin: 'Brassica rapa',
        cycle: 'Annuelle',
        semis: 'Automne',
        utilisation: 'Pâturage (feuilles et racines)',
        profil: 'Riche en eau, énergétique (racines)',
        bio: 'Cycle court, fourrage complémentaire en période creuse',
      },
      {
        fr: 'Betterave fourragère',
        ar: 'شمندر علفي',
        latin: 'Beta vulgaris',
        cycle: 'Bisannuelle',
        semis: 'Automne ou fin d’hiver',
        utilisation: 'Racines (distribution), feuilles',
        profil: 'Très énergétique (sucres), riche en eau',
        bio: 'Racines stockables, demande de l’eau et un sol bien préparé',
      },
    ],
  },
  {
    title: 'Plantes fourragères des zones arides',
    ar: 'النباتات العلفية للمناطق الجافة',
    cultures: [
      {
        fr: 'Cactus inerme',
        ar: 'صبار بدون أشواك',
        latin: 'Opuntia ficus-indica',
        cycle: 'Pérenne',
        semis: 'Plantation de raquettes',
        utilisation: 'Raquettes fraîches (saison sèche)',
        profil: 'Riche en eau et en énergie, pauvre en protéines',
        bio: 'Réserve d’eau et d’énergie en été, à compléter avec une source de protéines et de fibres',
      },
      {
        fr: 'Atriplex',
        ar: 'قطف',
        latin: 'Atriplex halimus / A. nummularia',
        cycle: 'Pérenne (arbuste)',
        semis: 'Plantation',
        utilisation: 'Pâturage, feuillage',
        profil: 'Riche en protéines et en minéraux, salé',
        bio: 'Halophyte des sols salés, à associer à une source d’énergie, eau de boisson abondante',
      },
      {
        fr: 'Acacia saligna',
        ar: 'أكاسيا',
        latin: 'Acacia saligna',
        cycle: 'Pérenne (arbuste)',
        semis: 'Plantation',
        utilisation: 'Feuillage en complément',
        profil: 'Protéique, contient des tanins',
        bio: 'Fourrage de soudure en saison sèche, à distribuer en quantité limitée',
      },
    ],
  },
]

// Mêmes tableaux que « Aliments grossiers » (titres, colonnes, lignes), mais
// sans les valeurs : les cases s'affichent vides, prêtes à être remplies.
const withoutValues = (tables: typeof fourragesVerts) =>
  tables.map((table) => ({
    ...table,
    rows: table.rows.map((row) => ({ ...row, values: row.values.map(() => '') })),
  }))

const fourragesVertsVides = withoutValues(fourragesVerts)
const fourragesSecsVides = withoutValues(fourragesSecs)

function CultureTable({ group }: { group: CultureGroup }) {
  return (
    <div className="overflow-hidden rounded-lg border border-emerald-200 bg-white shadow-sm">
      <div className="border-b border-green-700 bg-green-600 px-4 py-3">
        <h3 className="text-xl font-bold text-white">
          {group.ar} - {group.title}
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-emerald-100 bg-white text-left text-xs font-extrabold uppercase text-emerald-800">
              <th className="px-4 py-3">Culture</th>
              <th className="px-4 py-3">Cycle</th>
              <th className="px-4 py-3">Semis</th>
              <th className="px-4 py-3">Utilisation</th>
              <th className="px-4 py-3">Profil nutritionnel</th>
              <th className="px-4 py-3">Intérêt en agriculture biologique</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-emerald-100">
            {group.cultures.map((culture) => (
              <tr key={culture.latin} className="align-top">
                <td className="px-4 py-3">
                  <div className="font-semibold text-gray-900">{culture.fr}</div>
                  <div className="text-gray-700" dir="rtl">{culture.ar}</div>
                  <div className="text-xs italic text-gray-500">{culture.latin}</div>
                </td>
                <td className="px-4 py-3 text-gray-700">{culture.cycle}</td>
                <td className="px-4 py-3 text-gray-700">{culture.semis}</td>
                <td className="px-4 py-3 text-gray-700">{culture.utilisation}</td>
                <td className="px-4 py-3 text-gray-700">{culture.profil}</td>
                <td className="px-4 py-3 text-gray-700">{culture.bio}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function CulturesFourrageresTables() {
  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-emerald-200 bg-white p-4 shadow-sm">
        <h3 className="text-xl font-bold text-gray-900">
          زراعات علفية - Cultures fourragères
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          Cultures fourragères utilisables en alimentation animale biologique. En bio, on privilégie
          les rotations, les légumineuses (qui fixent l’azote de l’air), les mélanges
          céréales-protéagineux et des semences biologiques. Les valeurs nutritionnelles chiffrées
          (UFL, PDI, MAT, NDF…) dépendent du stade de récolte et du sol : renseignez-les à partir
          d’analyses de laboratoire.
        </p>
      </div>

      <Section title="Fourrages verts (أعلاف خضراء)">
        {fourragesVertsVides.map((table) => (
          <DataTable key={table.title} {...table} />
        ))}
      </Section>

      <Section title="Fourrages secs (أعلاف جافة)">
        {fourragesSecsVides.map((table) => (
          <DataTable key={table.title} {...table} />
        ))}
      </Section>

      <section className="space-y-4">
        <h3 className="text-2xl font-bold text-gray-900">
          Fiches agronomiques des cultures fourragères bio
        </h3>
        {groups.map((group) => (
          <CultureTable key={group.title} group={group} />
        ))}
      </section>
    </div>
  )
}
