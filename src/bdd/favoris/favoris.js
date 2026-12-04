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
import { formatPrix } from '@/utils/format';
import favoris from '@/app/favoris/page';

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
  const favoris = await getProduitsParIds(await getFavoris());
  let prix_total = favoris.reduce((somme, p) => somme + (Number(p.price) || 0), 0);
  prix_total = formatPrix(prix_total);
  let ids = [];
  favoris.forEach(fav => {
    if (fav.stock_status == "instock") {
      const id = Number(fav.id)
      ids.push(id);
    }
  });
  return { favoris, prix_total, favoris_count: favoris.length, ids };
}

// Enregistre la liste des favoris de l'utilisateur (à appeler depuis favoris/actions.js).
export async function enregistrerFavoris(idClient, favoris) {
  await wc((api) => api.put(`customers/${idClient}`, { meta_data: [{ key: CLE, value: favoris }] }));
}
