'use client'

import React, { useMemo } from 'react'
import { groupByLetter, type NameEntry, type NameMode } from './alimentIndex'

interface AlimentsParNomProps {
  entries: NameEntry[]
  mode: NameMode
  categoryLabel: (category: string) => string
}

export default function AlimentsParNom({ entries, mode, categoryLabel }: AlimentsParNomProps) {
  const groups = useMemo(() => groupByLetter(entries, mode), [entries, mode])
  const isArabic = mode === 'ar'

  if (entries.length === 0) {
    return (
      <div className="rounded-lg bg-white p-6 text-gray-600 shadow">
        Aucun aliment dans cette catégorie.
      </div>
    )
  }

  return (
    <div className="space-y-6" dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold text-emerald-950">
          {isArabic
            ? 'الأعلاف مرتبة حسب الحروف (أ - ي)'
            : 'Aliments classés par lettre (A - Z)'}
        </h2>
        <span className="text-sm text-gray-600">
          {entries.length} {isArabic ? 'علف' : 'aliments'}
        </span>
      </div>

      {/* Raccourcis vers chaque lettre */}
      <nav className="flex flex-wrap gap-2" aria-label="Lettres">
        {groups.map((group) => (
          <a
            key={group.letter}
            href={`#lettre-${mode}-${group.letter}`}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-emerald-300 bg-white text-lg font-bold text-emerald-900 shadow-sm hover:bg-emerald-50"
          >
            {group.letter}
          </a>
        ))}
      </nav>

      {groups.map((group) => (
        <section
          key={group.letter}
          id={`lettre-${mode}-${group.letter}`}
          className="scroll-mt-24 space-y-3"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-2xl font-extrabold text-white">
              {group.letter}
            </span>
            <span className="text-sm text-gray-500">{group.entries.length}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {group.entries.map((entry) => {
              const arabic = entry.ars.join(' / ')
              const primary = isArabic ? arabic || entry.fr : entry.fr
              const secondary = isArabic ? (arabic ? entry.fr : '') : arabic
              return (
                <div
                  key={entry.key}
                  className="rounded-lg border border-emerald-200 bg-white p-4 shadow-sm"
                >
                  <div className="text-lg font-semibold text-gray-900">{primary}</div>
                  {secondary && (
                    <div className="text-sm text-gray-600" dir={isArabic ? 'ltr' : 'rtl'}>
                      {secondary}
                    </div>
                  )}
                  <div className="mt-3 flex flex-wrap gap-1">
                    {entry.categories.map((category) => (
                      <span
                        key={category}
                        className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800"
                      >
                        {categoryLabel(category)}
                      </span>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
