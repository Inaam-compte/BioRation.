"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'

interface Props {
  code: string
  /** Libellé du bouton de fin ; absent = pas de bouton (l'appelant gère la suite). */
  libelleSuite?: string
  onSuite?: () => void
}

/** Affiche le code de récupération une seule fois, avec copie et téléchargement. */
export function CodeRecuperation({ code, libelleSuite, onSuite }: Props) {
  const [copie, setCopie] = useState(false)
  const [note, setNote] = useState(false)

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopie(true)
    } catch {
      setCopie(false)
    }
  }

  const telecharger = () => {
    const blob = new Blob([`BioRation - code de récupération du mot de passe\n\n${code}\n\nConservez-le en lieu sûr.\n`], { type: 'text/plain;charset=utf-8' })
    const lien = document.createElement('a')
    lien.href = URL.createObjectURL(blob)
    lien.download = 'bioration-code-recuperation.txt'
    lien.click()
    URL.revokeObjectURL(lien.href)
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
        Voici votre <strong>code de récupération</strong>. Il permet de redéfinir votre mot de passe si vous l&apos;oubliez.
        Il n&apos;est affiché <strong>qu&apos;une seule fois</strong> : notez-le ou enregistrez-le maintenant.
      </div>
      <div className="select-all rounded-lg bg-gray-100 p-3 text-center font-mono text-xl font-bold tracking-wider text-green-900">
        {code}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" onClick={copier}>{copie ? 'Copié ✓' : 'Copier'}</Button>
        <Button type="button" variant="outline" onClick={telecharger}>Télécharger</Button>
      </div>
      {onSuite && (
        <>
          <label className="flex items-start gap-2 text-sm text-gray-700">
            <input type="checkbox" className="mt-1" checked={note} onChange={(e) => setNote(e.target.checked)} />
            J&apos;ai noté mon code de récupération en lieu sûr.
          </label>
          <Button type="button" disabled={!note} onClick={onSuite} className="w-full bg-green-600 hover:bg-green-700">
            {libelleSuite ?? 'Continuer'}
          </Button>
        </>
      )}
    </div>
  )
}
