'use server';

// Server Action du formulaire de profil (compte + adresse de facturation).
//
// ATTENTION : appelable par n'importe qui (requête POST directe). Le client
// modifié est toujours celui de la session, jamais un ID venant du formulaire.
//
// Un champ laissé vide n'est pas envoyé : la valeur enregistrée est conservée.

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { EMAIL_VALIDE, texte } from "../utils";
import { wc } from "../woocommerce";
import { oublierPanier } from "../panier/panier";
import { updateClient } from "./clients";
import { getUtilisateurConnecte, demanderToken, fermerSession } from "./session";

// Texte à recopier pour confirmer la suppression du compte
const CONFIRMATION_SUPPRESSION = 'SUPPRIMER';

// Changer le mot de passe : l'actuel est vérifié auprès de WordPress d'abord.
// Utilisé avec useActionState : renvoie { erreur } ou { message }.
export async function changerMotDePasse(_etatPrecedent, formData) {
  const user = await getUtilisateurConnecte();
  if (!user) return { erreur: 'Connectez-vous pour modifier votre mot de passe.' };

  const actuel = String(formData.get('actuel') ?? '');
  const nouveau = String(formData.get('nouveau') ?? '');
  const confirmation = String(formData.get('confirmation') ?? '');

  if (!actuel || !nouveau) return { erreur: 'Tous les champs sont obligatoires.' };
  if (nouveau.length < 8) return { erreur: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' };
  if (nouveau !== confirmation) return { erreur: 'Les deux nouveaux mots de passe ne correspondent pas.' };

  try {
    if (!(await demanderToken(user.email, actuel))) return { erreur: 'Mot de passe actuel incorrect.' };
    await wc((api) => api.put(`customers/${user.id}`, { password: nouveau }));
  } catch (e) {
    console.error('Erreur mot de passe :', e);
    return { erreur: 'Une erreur est survenue.' };
  }

  return { message: 'Mot de passe modifié !' };
}

// Supprimer définitivement le compte (les commandes passées restent dans
// WooCommerce, détachées du compte). Il faut recopier « SUPPRIMER » et donner
// son mot de passe. Redirige vers l'accueil, déconnecté.
export async function supprimerCompte(_etatPrecedent, formData) {
  const user = await getUtilisateurConnecte();
  if (!user) return { erreur: 'Vous n’êtes pas connecté.' };

  if (texte(formData, 'confirmation') !== CONFIRMATION_SUPPRESSION) {
    return { erreur: `Recopiez « ${CONFIRMATION_SUPPRESSION} » pour confirmer.` };
  }

  try {
    if (!(await demanderToken(user.email, String(formData.get('mdp') ?? '')))) {
      return { erreur: 'Mot de passe incorrect.' };
    }
    // force : WooCommerce ne sait pas mettre un client à la corbeille
    await wc((api) => api.delete(`customers/${user.id}`, { force: true }));
  } catch (e) {
    console.error('Erreur suppression compte :', e);
    return { erreur: 'Impossible de supprimer le compte.' };
  }

  await fermerSession();
  await oublierPanier();
  redirect('/');
}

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
