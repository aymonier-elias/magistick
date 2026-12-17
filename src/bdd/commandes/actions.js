'use server';

// Server Actions sur les commandes du client connecté.
//
// ATTENTION : toute fonction exportée ici est appelable par n'importe qui
// (requête POST directe). Chaque action vérifie que la commande appartient
// bien au client de la session.
//
// Utilisation : useActionState(annulerCommande.bind(null, commande.id), null)
// Renvoient { erreur } / { message }, ou redirigent.

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getUtilisateurConnecte } from '../auth/session';
import { ajouterAuPanier } from '../panier/actions';
import { wc } from '../woocommerce';
import { getCommandeDuClient } from './commandes';

// Statuts dans lesquels le client peut encore annuler (pas encore préparée)
const ANNULABLES = ['pending', 'on-hold'];

// Commande du client connecté, ou { erreur }
async function commandeDuClient(idCommande) {
  const user = await getUtilisateurConnecte();
  if (!user) return { erreur: 'Connectez-vous pour gérer vos commandes.' };

  const commande = await getCommandeDuClient(idCommande, user.id);
  if (!commande) return { erreur: 'Commande introuvable.' };
  return { commande };
}

// Annuler une commande qui n'est pas encore en préparation
export async function annulerCommande(idCommande, etatPrecedent, formData) {
  try {
    const { commande, erreur } = await commandeDuClient(idCommande);
    if (erreur) return { erreur };
    if (!ANNULABLES.includes(commande.status)) {
      return { erreur: 'Cette commande ne peut plus être annulée.' };
    }

    await wc((api) => api.put(`orders/${commande.id}`, { status: 'cancelled' }));
  } catch (e) {
    console.error('Erreur annulation commande :', e);
    return { erreur: 'Impossible d’annuler la commande.' };
  }

  revalidatePath('/profile');
  return { message: 'Commande annulée.' };
}

// Remettre tous les produits d'une commande dans le panier, puis aller au panier
export async function recommander(idCommande, etatPrecedent, formData) {
  try {
    const { commande, erreur } = await commandeDuClient(idCommande);
    if (erreur) return { erreur };

    for (const ligne of commande.line_items) {
      const resultat = await ajouterAuPanier(ligne.variation_id || ligne.product_id, ligne.quantity);
      if (resultat.erreur) return { erreur: `${ligne.name} : ${resultat.erreur}` };
    }
  } catch (e) {
    console.error('Erreur recommander :', e);
    return { erreur: 'Impossible de remettre la commande dans le panier.' };
  }

  redirect('/panier');
}
