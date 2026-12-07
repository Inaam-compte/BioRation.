import { createHash, randomInt, timingSafeEqual } from 'crypto'
import { prisma } from '@/lib/prisma'

/**
 * Code de récupération : permet de redéfinir son mot de passe sans e-mail (utile tant
 * qu'aucun service d'envoi n'est configuré). Il est affiché une seule fois à l'inscription
 * (ou depuis Paramètres) ; seule son empreinte (SHA-256) est conservée, dans la table
 * `verification` de Better Auth, avec une date d'expiration très lointaine.
 */

// Alphabet sans caractères ambigus (pas de 0/O, 1/I/L)
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const LONGUEUR = 16
const DUREE_MS = 1000 * 60 * 60 * 24 * 365 * 10

const identifiant = (userId: string) => `recovery:${userId}`

export const normaliser = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '')

const empreinte = (code: string) => createHash('sha256').update(normaliser(code)).digest('hex')

function genererCode(): string {
  let brut = ''
  for (let i = 0; i < LONGUEUR; i++) brut += ALPHABET[randomInt(ALPHABET.length)]
  return brut.match(/.{4}/g)!.join('-')
}

/** Crée (ou remplace) le code de récupération de l'utilisateur et le renvoie en clair. */
export async function creerCodeRecuperation(userId: string): Promise<string> {
  const code = genererCode()
  await prisma.verification.deleteMany({ where: { identifier: identifiant(userId) } })
  await prisma.verification.create({
    data: {
      identifier: identifiant(userId),
      value: empreinte(code),
      expiresAt: new Date(Date.now() + DUREE_MS),
    },
  })
  return code
}

async function codeValide(userId: string, code: string): Promise<boolean> {
  const ligne = await prisma.verification.findFirst({ where: { identifier: identifiant(userId) } })
  if (!ligne) return false
  const a = Buffer.from(ligne.value)
  const b = Buffer.from(empreinte(code))
  return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * Redéfinit le mot de passe si l'e-mail et le code correspondent. Renvoie un nouveau code
 * (l'ancien est invalidé) ou null si l'e-mail ou le code est incorrect.
 */
export async function reinitialiserAvecCode(email: string, code: string, nouveauMotDePasse: string): Promise<string | null> {
  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } })
  if (!user || !(await codeValide(user.id, code))) return null

  const { auth } = await import('@/lib/auth')
  const ctx = await auth.$context
  const hash = await ctx.password.hash(nouveauMotDePasse)

  const comptes = await ctx.internalAdapter.findAccounts(user.id)
  if (comptes.some((c: { providerId: string }) => c.providerId === 'credential')) {
    await ctx.internalAdapter.updatePassword(user.id, hash)
  } else {
    // compte créé via Google ou lien magique : on lui ajoute un mot de passe
    await ctx.internalAdapter.linkAccount({ userId: user.id, providerId: 'credential', accountId: user.id, password: hash })
  }
  await ctx.internalAdapter.deleteSessions(user.id) // déconnecte les autres appareils

  return creerCodeRecuperation(user.id)
}
