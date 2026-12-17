'use server';

// Server Action de l'atelier : met le sceptre créé dans le panier du visiteur.
// Comme toute Server Action, elle est appelable par n'importe qui : la création
// est vérifiée et son prix recalculé côté serveur (voir surMesure.js).

import { ajouterAuPanier } from './actions';
import { analyserCreation, idCreation } from './surMesure';

// json : les réglages du sceptre (texte JSON envoyé par l'atelier).
// Renvoie { ok } ou { erreur } (message à afficher).
export async function ajouterSceptreSurMesure(json) {
  const creation = analyserCreation(json);
  if (!creation) return { erreur: 'Ce sceptre ne peut pas être ajouté au panier.' };

  try {
    const { erreur } = await ajouterAuPanier(await idCreation(creation), 1);
    return erreur ? { erreur } : { ok: true };
  } catch (e) {
    console.error('Erreur sceptre sur mesure :', e);
    return { erreur: 'La boutique ne répond pas. Réessaie dans un instant.' };
  }
}
