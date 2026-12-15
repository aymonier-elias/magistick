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

const CLE = 'favoris';
const CLE_DATES = "favoris_ts";

// IDs des produits favoris, ou [] si pas connecté.
// Exemple : (await getFavoris()).includes(produit.id)
export async function getFavoris({ avecDate = false } = {}) {
  const user = await getUtilisateurConnecte();
  if (!user) return avecDate ? { favoris: [], dates: {} } : [];

  const data = await wc((api) => api.get(`customers/${user.id}`, { _fields: 'meta_data' }));
  const liste = data.meta_data.find((m) => m.key === CLE)?.value;
  const date = data.meta_data.find((m) => m.key === CLE_DATES)?.value;

  let favoris;
  if (Array.isArray(liste)) favoris = liste.map(Number);
  else favoris = liste ? [Number(liste)] : []; // ancienne valeur : un seul ID

  return avecDate ? { favoris, dates: JSON.parse(date || '{}') } : favoris;
}

// Produits favoris complets (pour la page /favoris), avec modele3d.
export async function getFavorisDetailed() {
  const { favoris: idsFavoris, dates } = await getFavoris({ avecDate: true });
  const favoris = (await getProduitsParIds(idsFavoris))
  .map((p) => ({ ...p, addedAt: dates[p.id] ?? null }))
  .sort((a, b) => (b.addedAt ?? 0) - (a.addedAt ?? 0)); // Ligne qui range par ordre du dernier ajouté aux favoris
  let prix_total = favoris.reduce((somme, p) => somme + (Number(p.price) || 0), 0);
  prix_total = formatPrix(prix_total);
  let ids = [];
  favoris.forEach(fav => {
    if (fav.stock_status == "instock") {
      const id = Number(fav.id)
      ids.push(id);
    }
  });
  return { favoris, prix_total, favoris_count: favoris.length, ids, dates };
}

// Enregistre la liste des favoris de l'utilisateur (à appeler depuis favoris/actions.js).
export async function enregistrerFavoris(idClient, favoris) {
  const { dates: anciennes } = await getFavoris({ avecDate: true });
  const maintenant = Date.now();
  const dates = Object.fromEntries(favoris.map((id) => [id, anciennes[id] ?? maintenant]));

  await wc((api) => api.put(`customers/${idClient}`, {
    meta_data: [
      { key: CLE, value: favoris },
      { key: CLE_DATES, value: JSON.stringify(dates) }
    ]
  }));
}
