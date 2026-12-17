// Panier WooCommerce — serveur uniquement.
//
// Le panier est géré par WooCommerce via la Store API (/wp-json/wc/store/v1),
// l'API publique « côté client » de WooCommerce : prix, stock, coupons,
// livraison et création de la commande sont calculés par WooCommerce.
//
// Le panier est identifié par un jeton (en-tête Cart-Token), gardé dans un
// cookie httpOnly sur notre site et renvoyé à chaque appel.
//
// Lecture : getPanier() / getPanierDetailed() depuis un Server Component.
// Modifications : uniquement via les Server Actions de panier/actions.js
// (Next ne permet d'écrire le cookie que là).
import 'server-only';
import { cookies } from 'next/headers';
import { getProduitsParIds } from '../produits/produits';
import { urlWordPress, optionsCookie } from '../utils';
import { formatPrix } from '@/utils/format';

const COOKIE = 'panier_token';
const DUREE_COOKIE = 60 * 60 * 24 * 2; // 48 h, comme la session WooCommerce

const urlStoreApi = () => `${urlWordPress()}/wp-json/wc/store/v1`;

// ---------------------------------------------------------------------------
// Appel à la Store API
// ---------------------------------------------------------------------------

// Appelle la Store API avec le jeton du panier (celui du cookie par défaut,
// ou `token` s'il est fourni ; null = sans jeton).
// Renvoie { data, nouveauToken } ; en cas de refus, lance une erreur avec .code
// (ex. woocommerce_rest_product_out_of_stock) et .status.
async function storeApi(route, { method = 'GET', body, token } = {}) {
  if (token === undefined) token = (await cookies()).get(COOKIE)?.value;

  const reponse = await fetch(`${urlStoreApi()}/${route}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Cart-Token': token }),
    },
    body: body && JSON.stringify(body),
    cache: 'no-store',
  });

  const data = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    const erreur = new Error(data.message || `Store API ${reponse.status}`);
    erreur.code = data.code;
    erreur.status = reponse.status;
    throw erreur;
  }

  return { data, nouveauToken: reponse.headers.get('Cart-Token') };
}

// Garde le jeton du panier dans le cookie (Server Actions uniquement)
async function enregistrerToken(token) {
  if (!token) return;
  (await cookies()).set(COOKIE, token, optionsCookie(DUREE_COOKIE));
}

// ---------------------------------------------------------------------------
// Lecture (Server Components)
// ---------------------------------------------------------------------------

// Montants du panier, taxes comprises, déjà formatés pour l'affichage (« 75,00 € »).
function calculerMontants(totals) {
  const u = totals.currency_minor_unit;
  // Somme d'un montant hors taxes et de ses taxes, en euros
  const euros = (champ) => enEuros(totals[champ], u) + enEuros(totals[`${champ}_tax`], u);

  const total = enEuros(totals.total_price, u);
  const livraison = euros('total_shipping');

  return {
    sousTotal: formatPrix(euros('total_items')),       // articles, avant réduction
    reduction: formatPrix(euros('total_discount')),    // codes promo
    livraison: formatPrix(livraison),
    avantLivraison: formatPrix(total - livraison),     // total sans la livraison, réductions comprises
    total: formatPrix(total),                          // ce que paie le client
    // Taxes comprises dans le total, une ligne par taxe (« TVA 20 % »)
    taxes: (totals.tax_lines ?? [])
      .filter((taxe) => Number(taxe.price) > 0)
      .map((taxe) => ({
        nom: taxe.name,
        taux: taxe.rate,
        montant: formatPrix(enEuros(taxe.price, u)),
      })),
  };
}

// Panier actuel, ou null s'il n'y en a pas encore (rien ajouté) ou en cas d'erreur.
// Champs utiles : items_count, items[{ key, id, name, quantity, sku, prices, totals }],
// totals{ total_items, total_shipping, total_tax, total_price, currency_minor_unit },
// coupons, shipping_rates, errors. Les montants de la Store API sont en centimes (voir enEuros).
//
// Ajoutés pour l'affichage, déjà formatés en euros (« 75,00 € », utilisables dans un composant client) :
//   montants{ sousTotal, reduction, livraison, avantLivraison, total, taxes[{ nom, taux, montant }] }
//   items[].montant   : total de la ligne, avant les codes promo (line_subtotal)
//   coupons[].reduction : réduction apportée par le code
//   livraison{ packageId, options[{ id, nom, prix, choisie }] } : options de livraison
//     calculées par WooCommerce pour l'adresse du panier (vide tant qu'aucune zone choisie)
export async function getPanier() {
  // Pas de jeton = rien ajouté : inutile d'appeler WooCommerce, qui créerait
  // un nouveau panier vide (et une session) à chaque visite.
  if (!(await cookies()).get(COOKIE)?.value) return null;

  try {
    const panier = (await storeApi('cart')).data;
    const u = panier.totals.currency_minor_unit;

    panier.montants = calculerMontants(panier.totals);
    panier.items = panier.items.map((article) => ({
      ...article,
      montant: formatPrix(enEuros(article.totals.line_subtotal, u) + enEuros(article.totals.line_subtotal_tax, u)),
    }));
    panier.coupons = (panier.coupons ?? []).map((coupon) => ({
      ...coupon,
      reduction: formatPrix(enEuros(coupon.totals.total_discount, u) + enEuros(coupon.totals.total_discount_tax, u)),
    }));

    // Un seul colis (package) : options de livraison du premier
    const colis = panier.shipping_rates?.[0];
    panier.livraison = {
      packageId: colis?.package_id ?? 0,
      options: (colis?.shipping_rates ?? []).map((option) => {
        const taxes = enEuros(option.taxes, option.currency_minor_unit ?? u);
        return {
          id: option.rate_id,
          nom: option.name,
          prix: formatPrix(enEuros(option.price, option.currency_minor_unit ?? u) + taxes),
          choisie: option.selected,
        };
      }),
    };

    return panier;
  } catch (e) {
    console.error('Erreur lecture panier :', e);
    return null;
  }
}

// Panier avec, pour chaque article : modele3d, attributs et categories du produit.
export async function getPanierDetailed() {
  const panier = await getPanier();
  if (!panier?.items?.length) return panier;

  const produits = await getProduitsParIds(panier.items.map((a) => a.id));

  panier.items = panier.items.map((article) => {
    const produit = produits.find((p) => p.id === article.id);
    return {
      ...article,
      modele3d: produit?.modele3d ?? null,
      attributs: produit?.attributes ?? [],
      categories: produit?.categories ?? [],
      stock_quantity: produit?.stock_quantity,
    };
  });
  return panier;
}

// Nombre d'articles dans le panier (pour le compteur du Header), 0 si erreur ou vide.
export async function getNombreArticles() {
  return (await getPanier())?.items_count ?? 0;
}

// Montant de la Store API (chaîne en centimes) -> nombre en euros.
// Exemple : enEuros("55500", 2) -> 555
export function enEuros(montant, unite = 2) {
  return Number(montant || 0) / 10 ** unite;
}

// ---------------------------------------------------------------------------
// Modifications (à appeler depuis panier/actions.js uniquement)
// ---------------------------------------------------------------------------

// Erreurs renvoyées quand une écriture arrive sans jeton de panier valide
const ERREURS_NONCE = ['woocommerce_rest_missing_nonce', 'woocommerce_rest_invalid_nonce'];

// Demande un nouveau panier (vide) à WooCommerce et renvoie son jeton.
async function nouveauJeton() {
  const { nouveauToken } = await storeApi('cart', { token: null });
  if (!nouveauToken) throw new Error('Store API : aucun Cart-Token renvoyé.');
  return nouveauToken;
}

// POST sur une route de la Store API, puis garde le jeton (nouveau panier ou
// panier expiré remplacé). Renvoie le panier à jour, ou la réponse du checkout.
//
// La Store API refuse toute écriture sans jeton de panier valide (sinon elle
// exige un nonce WordPress, que seul un navigateur sur le site WordPress
// possède) : au premier ajout, ou si le jeton a expiré, on en demande un
// nouveau par un GET /cart, puis on refait la requête avec.
export async function modifierPanier(route, body) {
  let token = (await cookies()).get(COOKIE)?.value ?? (await nouveauJeton());

  let reponse;
  try {
    reponse = await storeApi(route, { method: 'POST', body, token });
  } catch (e) {
    if (!ERREURS_NONCE.includes(e.code)) throw e;
    token = await nouveauJeton();
    reponse = await storeApi(route, { method: 'POST', body, token });
  }

  await enregistrerToken(reponse.nouveauToken ?? token);
  return reponse.data;
}

// Après une commande : oublie le jeton (WooCommerce a vidé ce panier)
export async function oublierPanier() {
  (await cookies()).delete(COOKIE);
}