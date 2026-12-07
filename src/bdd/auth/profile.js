'use server';

// Server Action du formulaire de profil (compte + adresse de facturation).
//
// ATTENTION : appelable par n'importe qui (requête POST directe). Le client
// modifié est toujours celui de la session, jamais un ID venant du formulaire.
//
// Un champ laissé vide n'est pas envoyé : la valeur enregistrée est conservée.

import { revalidatePath } from "next/cache";
import { EMAIL_VALIDE, texte } from "../utils";
import { updateClient } from "./clients";
import { getUtilisateurConnecte } from "./session";

// Utilisé avec useActionState : renvoie { erreur } ou { message }.
export async function updateProfil(_etatPrecedent, formData) {
  const user = await getUtilisateurConnecte();
  if (!user) return { erreur: 'Connectez-vous pour modifier votre profil.' };

  const email = texte(formData, 'email').toLowerCase();
  if (email && !EMAIL_VALIDE.test(email)) return { erreur: 'Adresse email invalide.' };

  const emailFacturation = texte(formData, 'emailFacturation').toLowerCase();
  if (emailFacturation && !EMAIL_VALIDE.test(emailFacturation)) {
    return { erreur: 'Adresse email de facturation invalide.' };
  }

  // Code pays ISO à deux lettres (FR, BE, CH…), comme l'attend WooCommerce
  const pays = texte(formData, 'pays').toUpperCase();
  if (pays && !/^[A-Z]{2}$/.test(pays)) return { erreur: 'Pays invalide (ex. FR).' };

  try {
    await updateClient(user.id, {
      // Compte
      prenom: texte(formData, 'prenom'),
      nom: texte(formData, 'nom'),
      email,
      // Adresse de facturation
      prenomAdress: texte(formData, 'prenomFacturation'),
      nomAdress: texte(formData, 'nomFacturation'),
      compangy: texte(formData, 'entreprise'),
      adress_1: texte(formData, 'adresse'),
      postCode: texte(formData, 'codePostal'),
      city: texte(formData, 'ville'),
      state: texte(formData, 'region'),
      country: pays,
      emailAdress: emailFacturation,
      phone: texte(formData, 'telephone'),
    });
  } catch (e) {
    if (e.code === 'woocommerce_rest_customer_invalid_email') return { erreur: 'Cet email est déjà utilisé.' };
    console.error('Erreur profil :', e);
    return { erreur: 'Une erreur est survenue.' };
  }

  revalidatePath('/', 'layout');
  return { message: 'Profil mis à jour !' };
}
