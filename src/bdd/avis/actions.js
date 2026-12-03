'use server';

// Server Actions des avis produits.
//
// ATTENTION : toute fonction exportée ici est appelable par n'importe qui
// (requête POST directe). Le nom et l'email de l'auteur viennent toujours de
// la session, jamais du formulaire.
//
// Utilisation : useActionState(ajoutAvis.bind(null, produit.id), null)
// Renvoie { erreur } ou { message }.

import { revalidatePath } from 'next/cache';
import { getUtilisateurConnecte } from '../auth/session';
import { texte } from '../utils';
import { wc } from '../woocommerce';

// etatPrecedent : ajouté par useActionState (inutilisé ici, mais obligatoire
// pour que formData arrive bien en 3e position)
export async function ajoutAvis(idProduit, etatPrecedent, formData) {
  const id = Number(idProduit);
  if (!Number.isInteger(id) || id <= 0) return { erreur: 'Produit invalide.' };

  const user = await getUtilisateurConnecte();
  if (!user) return { erreur: 'Connectez-vous pour donner votre avis.' };

  const commentaire = texte(formData, 'comment');
  const note = Number(formData.get('rating'));
  if (!commentaire) return { erreur: 'Écrivez un commentaire.' };
  if (!Number.isInteger(note) || note < 1 || note > 5) return { erreur: 'La note doit être entre 1 et 5.' };

  try {
    await wc((api) =>
      api.post('products/reviews', {
        product_id: id,
        review: commentaire,
        reviewer: `${user.first_name} ${user.last_name}`.trim() || user.email,
        reviewer_email: user.email,
        rating: note,
      })
    );
  } catch (e) {
    console.error('Erreur avis :', e);
    return { erreur: 'Impossible d’envoyer votre avis.' };
  }

  revalidatePath(`/catalogue/${id}`);
  return { message: 'Merci pour votre avis !' };
}
