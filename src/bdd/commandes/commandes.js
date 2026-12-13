// Commandes WooCommerce (REST API v3, clés admin) — serveur uniquement.
// Lecture seule : pour CRÉER une commande, utiliser passerCommande
// (panier/actions.js), qui passe par la Store API et recalcule les prix.
import 'server-only';
import { wc } from '../woocommerce';

// Commande passée, pour la page de confirmation, ou null.
// La clé de commande (order_key, renvoyée au checkout) est obligatoire :
// sans elle, impossible de lire la commande de quelqu'un d'autre en changeant l'ID.
export async function getCommande(id, cle) {
  const idCommande = Number(id);
  if (!Number.isInteger(idCommande) || idCommande <= 0 || typeof cle !== 'string' || !cle) return null;

  try {
    const commande = await wc((api) => api.get(`orders/${idCommande}`));
    if (commande.order_key !== cle) return null;
    return {
      id: commande.id,
      numero: commande.number,
      statut: commande.status,
      date: commande.date_created,
      total: commande.total,
      devise: commande.currency,
      livraison: commande.shipping_total,
      paiement: commande.payment_method_title,
      facturation: commande.billing,
      adresseLivraison: commande.shipping,
      lignes: commande.line_items.map((l) => ({
        id: l.product_id,
        nom: l.name,
        quantite: l.quantity,
        total: l.total,
        sku: l.sku,
      })),
    };
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}

// Commande `id` si elle appartient bien au client `idClient`, sinon null.
// À utiliser avant toute action sur une commande (annuler, recommander…).
export async function getCommandeDuClient(id, idClient) {
  const idCommande = Number(id);
  if (!Number.isInteger(idCommande) || idCommande <= 0) return null;

  try {
    const commande = await wc((api) => api.get(`orders/${idCommande}`));
    return commande.customer_id === idClient ? commande : null;
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}

// Les 10 dernières commandes, tous statuts confondus (test)
export function getCommandes() {
  return wc((api) => api.get('orders'));
} 

export function getUserCommande(iduser) {
  return wc((api) => api.get('orders', {customer: iduser, per_page:20, orderby: 'date'}));
}

export function getUserCommandeByStatus(iduser, status) {
  return wc((api) => api.get('orders', {customer: iduser, status: status, per_page:20, orderby: 'date'}));
}