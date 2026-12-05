/**
 * Envoi d'e-mails via Resend (https://resend.com) avec un simple appel HTTP.
 * Variables : RESEND_API_KEY (clé API) et EMAIL_FROM (ex. "BioRation <no-reply@votre-domaine.com>").
 * Sans RESEND_API_KEY (développement local), le message est affiché dans la console du serveur
 * pour pouvoir tester les liens de confirmation et de connexion.
 */
export async function sendEmail(to: string, subject: string, html: string, texte: string) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.log(`\n[e-mail non envoyé : RESEND_API_KEY absente]\nÀ : ${to}\nObjet : ${subject}\n${texte}\n`)
    return
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? 'BioRation <onboarding@resend.dev>',
      to,
      subject,
      html,
      text: texte,
    }),
  })
  if (!res.ok) {
    throw new Error(`Échec de l'envoi de l'e-mail (${res.status})`)
  }
}

const echapper = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function modeleEmail(titre: string, intro: string, libelleBouton: string, url: string) {
  const html = `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
<h2 style="color:#166534">${echapper(titre)}</h2>
<p>${echapper(intro)}</p>
<p><a href="${echapper(url)}" style="background:#16a34a;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;display:inline-block">${echapper(libelleBouton)}</a></p>
<p style="color:#6b7280;font-size:12px">Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br>${echapper(url)}</p>
<p style="color:#6b7280;font-size:12px">Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.</p>
</div>`
  const texte = `${titre}\n\n${intro}\n\n${libelleBouton} : ${url}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.`
  return { html, texte }
}
