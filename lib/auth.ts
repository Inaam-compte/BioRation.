import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { nextCookies } from 'better-auth/next-js'
import { magicLink } from 'better-auth/plugins'
import { prisma } from '@/lib/prisma'
import { modeleEmail, sendEmail } from '@/lib/email'

/**
 * Authentification (Better Auth) : inscription avec nom, prénom, e-mail et mot de passe
 * (e-mail de confirmation obligatoire), connexion par lien magique envoyé par e-mail et,
 * si les clés sont renseignées, connexion avec Google.
 *
 * Variables d'environnement : BETTER_AUTH_SECRET, BETTER_AUTH_URL, DATABASE_URL,
 * RESEND_API_KEY / EMAIL_FROM (e-mails), GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET (facultatif).
 */
const googleActif = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)

// Les e-mails (confirmation, lien magique) ne sont exigés que si un service d'envoi est
// configuré. Sans RESEND_API_KEY, l'inscription est immédiate (nom, prénom, e-mail, mot de
// passe) mais l'adresse n'est pas vérifiée ; avec la clé, la confirmation devient obligatoire.
export const emailActif = !!process.env.RESEND_API_KEY

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    requireEmailVerification: emailActif,
  },
  emailVerification: {
    sendOnSignUp: emailActif,
    sendOnSignIn: emailActif,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      const m = modeleEmail(
        'Confirmez votre adresse e-mail',
        `Bonjour ${user.name}, confirmez votre adresse e-mail pour activer votre compte BioRation.`,
        'Confirmer mon e-mail',
        url,
      )
      await sendEmail(user.email, 'Confirmez votre adresse e-mail - BioRation', m.html, m.texte)
    },
  },
  socialProviders: googleActif
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
      }
    : {},
  account: {
    // Un même e-mail utilisé avec Google puis avec un lien magique donne le même compte
    accountLinking: { enabled: true, trustedProviders: ['google'] },
  },
  plugins: [
    magicLink({
      expiresIn: 60 * 15,
      sendMagicLink: async ({ email, url }) => {
        const m = modeleEmail(
          'Votre lien de connexion',
          'Cliquez sur le bouton pour vous connecter à BioRation. Ce lien est valable 15 minutes.',
          'Me connecter',
          url,
        )
        await sendEmail(email, 'Votre lien de connexion - BioRation', m.html, m.texte)
      },
    }),
    nextCookies(), // doit rester le dernier plugin
  ],
})

export const googleDisponible = googleActif
