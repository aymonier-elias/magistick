// Favoris de l'utilisateur connecté — serveur uniquement.
//
// Stockés dans le compte client WooCommerce : méta « favoris » = liste d'IDs
// de produits (ex. [12, 45]).
//
// Lecture : getFavoris() / getFavorisDetailed() depuis un Server Component.
// Modifications : uniquement via les Server Actions de favoris/actions.js
import 'server-only';
import { getUtilisateurConnecte } from '../auth/session';
import { getProduitsParIds } from '../produits/produits';
import { wc } from '../woocommerce';

const CLE = 'favoris';

// IDs des produits favoris, ou [] si pas connecté.
// Exemple : (await getFavoris()).includes(produit.id)
export async function getFavoris() {
  const user = await getUtilisateurConnecte();
  if (!user) return [];

  const data = await wc((api) => api.get(`customers/${user.id}`, { _fields: 'meta_data' }));
  const favoris = data.meta_data.find((m) => m.key === CLE)?.value;

  if (Array.isArray(favoris)) return favoris.map(Number);
  return favoris ? [Number(favoris)] : []; // ancienne valeur : un seul ID
}

// Produits favoris complets (pour la page /favoris), avec modele3d.
export async function getFavorisDetailed() {
  return getProduitsParIds(await getFavoris());
}

// Enregistre la liste des favoris de l'utilisateur (à appeler depuis favoris/actions.js).
export async function enregistrerFavoris(idClient, favoris) {
  await wc((api) => api.put(`customers/${idClient}`, { meta_data: [{ key: CLE, value: favoris }] }));
}
