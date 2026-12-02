'use server';

// Server Actions des favoris.
//
// ATTENTION : toute fonction exportée ici est appelable par n'importe qui
// (requête POST directe). Le client modifié est toujours celui de la session,
// jamais un ID venant du formulaire.
//
// Renvoient { favoris } en cas de succès ou { erreur } (message à afficher).

import { revalidatePath } from 'next/cache';
import { getUtilisateurConnecte } from '../auth/session';
import { getFavoris, enregistrerFavoris } from './favoris';

// Lit les favoris, applique `modifier` à la liste, puis enregistre.
async function executer(idProduit, modifier) {
  const id = Number(idProduit);
  if (!Number.isInteger(id) || id <= 0) return { erreur: 'Produit invalide.' };

  const user = await getUtilisateurConnecte();
  if (!user) return { erreur: 'Connectez-vous pour gérer vos favoris.' };

  try {
    const favoris = modifier(await getFavoris(), id);
    await enregistrerFavoris(user.id, favoris);
    revalidatePath('/', 'layout');
    return { favoris };
  } catch (e) {
    console.error('Erreur favoris :', e);
    return { erreur: 'Une erreur est survenue.' };
  }
}

export async function ajouterFavoris(idProduit) {
  return executer(idProduit, (favoris, id) => (favoris.includes(id) ? favoris : [...favoris, id]));
}

export async function retirerFavoris(idProduit) {
  return executer(idProduit, (favoris, id) => favoris.filter((f) => f !== id));
}
