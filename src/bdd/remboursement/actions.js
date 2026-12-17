'use server';

// Server Action du formulaire de contact.
//
// Le message est envoyé au plugin WordPress Contact Form 7 par son API REST ;
// le plugin Flamingo l'enregistre dans l'admin (Flamingo > Messages entrants).
// L'ID du formulaire CF7 est dans .env.local : CF7_FORMULAIRE_CONTACT=123
//
// Les noms des champs du formulaire CF7 doivent être les mêmes qu'ici :
//   [text* prenom] [text* nom] [email* email] [text* sujet] [textarea* description maxlength:500]
//
// Utilisé avec useActionState : renvoie { message }, ou { erreur, champs, valeurs }
// (champs : { prenom: "Ce champ est obligatoire.", … } pour afficher sous chaque champ ;
// valeurs : ce qui avait été tapé, car React vide le formulaire après chaque envoi).

import { urlWordPress, texte, EMAIL_VALIDE } from '../utils';

const CHAMPS = ['prenom', 'nom', 'email', 'sujet', 'description'];

// Champ piège : invisible pour les humains, rempli par les robots
const PIEGE = 'site_web';

export async function envoyerRemboursement(_etatPrecedent, formData) {
  // Robot : on fait comme si tout s'était bien passé, sans rien envoyer
  if (texte(formData, PIEGE)) return { message: 'Message envoyé, merci !' };

  const valeurs = Object.fromEntries(CHAMPS.map((nom) => [nom, texte(formData, nom)]));

  // Vérification de base avant d'appeler WordPress (CF7 vérifie aussi de son côté)
  const champs = {};
  for (const nom of CHAMPS) if (!valeurs[nom]) champs[nom] = 'Ce champ est obligatoire.';
  if (valeurs.email && !EMAIL_VALIDE.test(valeurs.email)) champs.email = 'Adresse email invalide.';
  if (valeurs.description.length > 500) champs.description = '500 caractères maximum.';
  if (Object.keys(champs).length) return { erreur: 'Vérifiez les champs indiqués.', champs, valeurs };

  const id = process.env.CF7_FORMULAIRE_REMBOURSEMENT;
  if (!id) {
    console.error('Contact : CF7_FORMULAIRE_CONTACT manquant dans .env.local');
    return { erreur: 'Le formulaire de contact n’est pas encore disponible.', valeurs };
  }

  // Corps attendu par CF7 : les champs + l'identifiant du formulaire dans la page
  const corps = new FormData();
  for (const nom of CHAMPS) corps.set(nom, valeurs[nom]);
  corps.set('_wpcf7_unit_tag', `wpcf7-f${id}-o1`);

  let data;
  try {
    const reponse = await fetch(
      `${urlWordPress()}/wp-json/contact-form-7/v1/contact-forms/${id}/feedback`,
      { method: 'POST', body: corps, cache: 'no-store' }
    );
    data = await reponse.json();
  } catch (e) {
    console.error('Erreur contact :', e);
    return { erreur: 'Impossible d’envoyer le message pour le moment.', valeurs };
  }

  switch (data.status) {
    case 'mail_sent':
      return { message: 'Message envoyé, merci ! Nous vous répondons au plus vite.' };

    case 'validation_failed':
      // Messages de CF7, champ par champ
      return {
        erreur: 'Vérifiez les champs indiqués.',
        champs: Object.fromEntries((data.invalid_fields ?? []).map((f) => [f.field, f.message])),
        valeurs,
      };

    case 'mail_failed':
      // L'e-mail n'est pas parti, mais Flamingo a enregistré le message
      console.error('Contact : e-mail non envoyé par WordPress (message gardé dans Flamingo).');
      return { message: 'Message reçu, merci ! Nous vous répondons au plus vite.' };

    default:
      // spam, formulaire introuvable…
      console.error('Contact : réponse inattendue de CF7', data);
      return { erreur: 'Impossible d’envoyer le message pour le moment.', valeurs };
  }
}
