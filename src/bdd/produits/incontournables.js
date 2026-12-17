// Produits « incontournables » de la page d'accueil — serveur uniquement.
//
// Ce sont les produits « mis en avant » dans WooCommerce (l'étoile dans la liste des produits de l'admin).
// S'il n'y en a pas assez, on complète avec les plus vendus.
import 'server-only';
import { wc } from '../woocommerce';
import { urlModele3d } from './modeles3d';
import { sansSurMesure } from '../panier/surMesure';

// Renvoie au plus `nombre` produits, avec leur champ modele3d (comme getCatalogue).
// Ne lance jamais d'erreur : liste vide si la boutique ne répond pas.
export async function getIncontournables(nombre = 4) {
  try {
    const exclus = await sansSurMesure();
    const lister = (params) =>
      wc((api) => api.get('products', { status: 'publish', per_page: nombre, ...exclus, ...params }));

    const produits = await lister({ featured: true });
    if (produits.length < nombre) {
      const dejaLa = new Set(produits.map((p) => p.id));
      const populaires = await lister({ orderby: 'popularity', per_page: nombre * 2 });
      produits.push(...populaires.filter((p) => !dejaLa.has(p.id)));
    }
    return produits.slice(0, nombre).map((p) => ({ ...p, modele3d: urlModele3d(p) }));
  } catch (e) {
    console.error('Erreur incontournables :', e);
    return [];
  }
}
