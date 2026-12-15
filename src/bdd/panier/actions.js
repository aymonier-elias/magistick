'use server';

// Server Actions du panier et de la commande.
//
// ATTENTION : toute fonction exportée ici est appelable par n'importe qui
// (requête POST directe). Ces actions ne touchent qu'au panier du visiteur
// (identifié par son cookie) : c'est voulu. N'y mettez rien d'autre.
//
// Elles ne lancent pas d'erreur vers la page : elles renvoient
// { panier } en cas de succès ou { erreur } (message à afficher).
//
// Exemples d'utilisation :
//   <form action={ajouterAuPanier.bind(null, produit.id)}>
//     <input type="number" name="quantite" defaultValue={1} />   // optionnel
//     <button>Ajouter au panier</button>
//   </form>
//
//   const [etat, action, enCours] = useActionState(passerCommande, null);
//   <form action={action}> ... </form>  // etat?.erreur à afficher

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getPanier, modifierPanier, oublierPanier } from './panier';
import { texte, EMAIL_VALIDE } from '../utils';
import { aUnNumeroDeRue, MESSAGE_NUMERO_RUE } from '@/utils/adresse';
import { getUtilisateurConnecte } from '../auth/session';
import { wc } from '../woocommerce';

// Messages lisibles pour les erreurs courantes de la Store API
const MESSAGES = {
  woocommerce_rest_product_out_of_stock: 'Ce produit n’est plus en stock.',
  woocommerce_rest_product_partially_out_of_stock: 'Stock insuffisant pour cette quantité.',
  woocommerce_rest_cart_invalid_product: 'Ce produit n’existe pas ou n’est plus disponible.',
  woocommerce_rest_cart_invalid_key: 'Cet article n’est plus dans le panier.',
  woocommerce_rest_cart_empty: 'Votre panier est vide.',
  woocommerce_rest_cart_coupon_error: 'Ce code promo n’est pas valable.',
  woocommerce_rest_invalid_payment_method: 'Ce moyen de paiement n’est pas disponible.',
  woocommerce_rest_invalid_email_address: 'Adresse email invalide.',
};

const message = (e) => MESSAGES[e.code] ?? e.message ?? 'Une erreur est survenue.';

// Exécute une modification du panier et met à jour les pages (compteur du Header compris)
async function executer(route, body) {
  try {
    const panier = await modifierPanier(route, body);
    revalidatePath('/', 'layout');
    return { panier };
  } catch (e) {
    console.error(`Erreur panier (${route}) :`, e);
    return { erreur: message(e) };
  }
}

// Quantité entre 1 et 99 (ou valeur par défaut)
const quantiteValide = (valeur, defaut = 1) => {
  const n = Number(valeur);
  return Number.isInteger(n) && n >= 1 && n <= 99 ? n : defaut;
};

// ---------------------------------------------------------------------------
// Panier
// ---------------------------------------------------------------------------

// Ajouter un produit. Avec un formulaire : ajouterAuPanier.bind(null, id),
// la quantité est lue dans le champ « quantite » (1 par défaut).
export async function ajouterAuPanier(idProduit, quantiteOuFormData) {
  const id = Number(idProduit);
  if (!Number.isInteger(id) || id <= 0) return { erreur: 'Produit invalide.' };

  const quantite = quantiteOuFormData instanceof FormData
    ? quantiteValide(quantiteOuFormData.get('quantite'))
    : quantiteValide(quantiteOuFormData);

  return executer('cart/add-item', { id, quantity: quantite });
}

export async function ajouterToutPanier(idsProduits = []) {
  if (!Array.isArray(idsProduits) || !idsProduits.length) return { erreur: 'Aucun produit à ajouter.' };

  let panier;
  for (const id of idsProduits) {
    panier = await ajouterAuPanier(id, 1);
    if (panier.erreur) return panier;
  }
  return panier; // { panier } du dernier ajout
}

// Changer la quantité d'une ligne (cle = items[].key du panier)
export async function changerQuantite(cle, quantite) {
  if (typeof cle !== 'string' || !cle) return { erreur: 'Article invalide.' };
  const n = Number(quantite);
  if (n === 0) return retirerDuPanier(cle);
  return executer('cart/update-item', { key: cle, quantity: quantiteValide(n) });
}

// Retirer une ligne du panier
export async function retirerDuPanier(cle) {
  if (typeof cle !== 'string' || !cle) return { erreur: 'Article invalide.' };
  return executer('cart/remove-item', { key: cle });
}

// Appliquer / retirer un code promo (créé dans WooCommerce > Marketing > Codes promo)
// Avec un formulaire, le code est lu dans le champ « code ».
export async function appliquerCoupon(codeOuFormData) {
  const code = codeOuFormData instanceof FormData ? codeOuFormData.get('code') : codeOuFormData;
  const valeur = String(code ?? '').trim();
  if (!valeur) return { erreur: 'Saisissez un code promo.' };
  return executer('cart/apply-coupon', { code: valeur });
}

export async function retirerCoupon(code) {
  return executer('cart/remove-coupon', { code: String(code ?? '') });
}

// ---------------------------------------------------------------------------
// Livraison
// ---------------------------------------------------------------------------

// Adresse de livraison (France) : WooCommerce calcule alors les options
// de livraison disponibles (panier.livraison). Appelée par le formulaire de commande.
export async function enregistrerAdresse({ adresse = '', codePostal = '', ville = '' } = {}) {
  const postcode = String(codePostal).trim();
  const city = String(ville).trim();
  if (!/^\d{5}$/.test(postcode) || !city) return { erreur: 'Code postal ou ville invalide.' };

  const adresseLivraison = { country: 'FR', postcode, city, address_1: String(adresse).trim() };
  return executer('cart/update-customer', {
    shipping_address: adresseLivraison,
    billing_address: adresseLivraison,
  });
}

// Choix d'une option de livraison (rate_id de panier.livraison.options)
export async function choisirLivraison(packageId, rateId) {
  if (!rateId) return { erreur: 'Choisissez une option de livraison.' };
  return executer('cart/select-shipping-rate', { package_id: Number(packageId) || 0, rate_id: String(rateId) });
}

// ---------------------------------------------------------------------------
// Commande
// ---------------------------------------------------------------------------

// Étape Livraison (à utiliser avec useActionState) : enregistre les coordonnées
// du client dans le panier, sans créer la commande. Le panier reste modifiable ;
// la commande sera créée au paiement.
// Champs du formulaire : prenom, nom, email, telephone, adresse, complement,
// codePostal, ville. Pays : France uniquement.
// En cas de succès : redirige vers /panier/paiment
export async function passerCommande(etatPrecedent, formData) {
  const adresse = {
    first_name: texte(formData, 'prenom'),
    last_name: texte(formData, 'nom'),
    address_1: texte(formData, 'adresse'),
    address_2: texte(formData, 'complement'),
    postcode: texte(formData, 'codePostal'),
    city: texte(formData, 'ville'),
    country: 'FR', // livraison en France uniquement
    phone: texte(formData, 'telephone'),
  };
  const email = texte(formData, 'email').toLowerCase();

  const manquants = ['first_name', 'last_name', 'address_1', 'postcode', 'city'].filter((c) => !adresse[c]);
  if (manquants.length || !email) return { erreur: 'Merci de remplir tous les champs obligatoires.' };
  if (!EMAIL_VALIDE.test(email)) return { erreur: 'Adresse email invalide.' };
  // Même règle que le formulaire (qui peut être contourné) : numéro de rue obligatoire
  if (!aUnNumeroDeRue(adresse.address_1)) return { erreur: MESSAGE_NUMERO_RUE };

  const resultat = await executer('cart/update-customer', {
    billing_address: { ...adresse, email },
    shipping_address: adresse,
  });
  if (resultat.erreur) return resultat;

  redirect('/panier/paiment');
}

// Moyens de paiement du site -> moyen « hors ligne » activé dans WooCommerce.
// La carte est simulée : la commande est créée en chèque, puis marquée payée.
const PAIEMENTS = { carte: 'cheque', virement: 'bacs', cheque: 'cheque' };

// Étape Paiement : crée la commande à partir du panier (coordonnées enregistrées
// par passerCommande), la marque payée si c'est par carte, puis vide le panier.
// moyen : "carte", "virement" ou "cheque". Les données de la carte ne sont jamais
// envoyées ici : elles sont vérifiées dans le navigateur (paiement de démonstration).
// Renvoie { erreur }, ou redirige vers /commande/confirmation?id=...&cle=...
//
// ATTENTION : démonstration seulement. N'importe qui peut appeler cette action
// avec "carte" et obtenir une commande payée sans payer.
export async function payer(moyen) {
  if (!Object.hasOwn(PAIEMENTS, moyen)) return { erreur: 'Moyen de paiement invalide.' };

  const panier = await getPanier();
  if (!panier?.items_count) return { erreur: 'Votre panier est vide.' };
  if (!panier.billing_address?.email) {
    return { erreur: 'Complétez d’abord vos coordonnées à l’étape Livraison.' };
  }

  // 1. Création de la commande : WooCommerce recalcule les prix et vide le panier.
  // En cas d'erreur (stock, livraison…), rien n'est créé et le panier reste intact.
  let commande;
  try {
    commande = await modifierPanier('checkout', {
      billing_address: panier.billing_address,
      shipping_address: panier.shipping_address,
      payment_method: PAIEMENTS[moyen],
    });
  } catch (e) {
    console.error('Erreur création commande :', e);
    return { erreur: message(e) };
  }

  await oublierPanier();
  revalidatePath('/', 'layout');

  // 2. Rattachement au client connecté et paiement (carte uniquement :
  // virement et chèque restent en attente jusqu'à réception)
  try {
    const user = await getUtilisateurConnecte();
    await wc((api) => api.put(`orders/${commande.order_id}`, {
      ...(user && { customer_id: user.id }),
      ...(moyen === 'carte' && {
        // Le chèque a mis la commande « En attente » (on-hold) au checkout, et WooCommerce
        // n'applique set_paid qu'aux commandes « En attente de paiement » (pending) :
        // on l'y remet, puis set_paid la passe « En préparation » avec la date de paiement.
        status: 'pending',
        set_paid: true,
        payment_method_title: 'Carte bancaire (test)',
        transaction_id: `TEST-${Date.now()}`,
      }),
    }));
  } catch (e) {
    console.error(`Erreur paiement commande ${commande.order_id} :`, e);
    return {
      erreur: `Commande n° ${commande.order_id} créée, mais le paiement a échoué. Contactez-nous.`,
    };
  }

  revalidatePath('/profile');
  redirect(`/commande/confirmation?id=${commande.order_id}&cle=${encodeURIComponent(commande.order_key)}`);
}
