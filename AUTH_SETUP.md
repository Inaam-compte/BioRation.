# Activer les comptes utilisateurs (Better Auth)

Par défaut (`DISABLE_AUTH` absent ou différent de `false`), le site fonctionne comme avant :
aucune connexion, un compte principal partagé. Les comptes ne s'activent qu'avec
`DISABLE_AUTH=false`.

## Ce que ça apporte
- Inscription : prénom, nom, e-mail, mot de passe, avec e-mail de confirmation obligatoire.
- Connexion par mot de passe, par lien magique envoyé par e-mail, ou avec Google (facultatif).
- Chaque utilisateur ne voit que ses animaux, aliments, stocks, fournisseurs et commandes.

## Ordre des opérations (important)
1. **Base de données** : exécuter une fois `prisma/manual/2026-12-auth-additive.sql` dans l'éditeur
   SQL de Neon (ajoute 5 colonnes et un index unique ; ne supprime rien). À faire **avant** de
   déployer cette version, sinon l'enregistrement du profil (`/api/user/profile`) échouera.
2. **Variables d'environnement Vercel** :

   | Variable | Rôle |
   |---|---|
   | `DISABLE_AUTH` | `false` pour activer la connexion |
   | `BETTER_AUTH_SECRET` | longue chaîne aléatoire (32 caractères ou plus) |
   | `BETTER_AUTH_URL` | adresse du site, ex. `https://bio-ration.vercel.app` |
   | `RESEND_API_KEY` | clé API Resend pour envoyer les e-mails |
   | `EMAIL_FROM` | expéditeur, ex. `BioRation <no-reply@votre-domaine.com>` (domaine vérifié sur Resend) |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | facultatif : active « Continuer avec Google » |

   Sans `RESEND_API_KEY`, aucun e-mail n'est envoyé (les liens sont seulement affichés dans la
   console du serveur) : en production, les clients ne pourraient pas confirmer leur compte.
   Avec le compte Resend gratuit sans domaine vérifié, les e-mails ne peuvent être envoyés qu'à
   l'adresse du propriétaire du compte Resend.
3. **Google (facultatif)** : dans la console Google Cloud, créer un « ID client OAuth »
   (application Web) avec l'URI de redirection autorisée
   `https://bio-ration.vercel.app/api/auth/callback/google` (adapter à votre domaine).
4. **Récupérer les données existantes** : après votre première inscription, décommenter et
   exécuter le bloc final de `prisma/manual/2026-12-auth-additive.sql` (avec votre e-mail) pour
   rattacher les données du compte principal à votre compte.
