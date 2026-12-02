// Commandes WooCommerce (REST API v3, clés admin) — serveur uniquement.
// Lecture seule : pour CRÉER une commande, utiliser passerCommande
// (actions-panier.js), qui passe par la Store API et recalcule les prix.
import 'server-only';
import { wc } from './woocommerce';

// Les 10 dernières commandes, tous statuts confondus
export function getCommandes() {
  return wc((api) => api.get('orders'));
}
