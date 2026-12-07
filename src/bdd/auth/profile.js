'use server';

import { revalidatePath } from "next/cache";
import { EMAIL_VALIDE, texte } from "../utils";
import { updateClient } from "./clients";
import { getUtilisateurConnecte } from "./session";

export async function updateProfil(etatPrecedent, formData) {
  const user = await getUtilisateurConnecte();
  if (!user) return { erreur: 'Connectez-vous pour modifier votre profil.' };

  const email = texte(formData, 'email').toLowerCase();
  if (email && !EMAIL_VALIDE.test(email)) return { erreur: 'Adresse email invalide.' };

  try {
    await updateClient(user.id, {
      email,
      prenom: texte(formData, 'prenom'),
      nom: texte(formData, 'nom'),
    });
  } catch (e) {
    if (e.code === 'woocommerce_rest_customer_invalid_email') return { erreur: 'Cet email est déjà utilisé.' };
    console.error('Erreur profil :', e);
    return { erreur: 'Une erreur est survenue.' };
  }

  revalidatePath('/', 'layout'); // le Header affiche le prénom
  return { message: 'Profil mis à jour !' };
}