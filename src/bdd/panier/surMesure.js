// Sceptres créés dans l'atelier (/personnalisation) — serveur uniquement.
//
// Le panier WooCommerce n'accepte que des produits de la boutique. Il y a donc UN produit
// « Sceptre sur mesure » (créé tout seul au premier ajout), et chaque création en est une
// variation, avec son prix et sa description.
// Ce produit est retiré du catalogue du site : voir sansSurMesure().
import 'server-only';
import { createHash } from 'node:crypto';
import { unstable_cache, updateTag } from 'next/cache';
import { wc } from '../woocommerce';
import { recapitulatifPrix } from './tarifsSceptre';

const SKU = 'sceptre-sur-mesure';
const ATTRIBUT = 'Création';
const TAG = 'sur-mesure';

const chercherProduit = async () =>
  (await wc((api) => api.get('products', { sku: SKU, status: 'publish', _fields: 'id' })))[0]?.id ?? null;

const idEnCache = unstable_cache(chercherProduit, ['id-sur-mesure'], { revalidate: 300, tags: [TAG] });

// À ajouter aux paramètres d'une liste de produits pour ne pas y montrer « Sceptre sur mesure ».
export async function sansSurMesure() {
  const id = await idEnCache();
  return id ? { exclude: String(id) } : {};
}

async function idProduit() {
  const id = await chercherProduit();
  if (id) return id;

  const produit = await wc((api) => api.post('products', {
    name: 'Sceptre sur mesure',
    type: 'variable',
    sku: SKU,
    status: 'publish', // obligatoire pour pouvoir le mettre au panier
    catalog_visibility: 'hidden',
    short_description: 'Sceptre imaginé par le client dans l’atelier Magistick.',
    attributes: [{ name: ATTRIBUT, visible: true, variation: true, options: ['Sur mesure'] }],
  }));
  updateTag(TAG);
  return produit.id;
}

const texteSimple = (valeur) => (/^[\p{L}\p{M} '’-]{1,30}$/u.test(valeur ?? '') ? valeur.trim() : '');

// Description et prix d'une création, ou null si elle n'est pas valable.
// Le prix est toujours recalculé ici : celui affiché dans le navigateur peut être truqué.
export function analyserCreation(json) {
  if (typeof json !== 'string' || json.length > 20000) return null;

  try {
    const sceptre = JSON.parse(json);
    if (!sceptre || typeof sceptre !== 'object' || Array.isArray(sceptre)) return null;

    if (!/^[a-z_]{1,30}$/.test(sceptre.forme_embout ?? 'griffes')) return null;
    const pierres = sceptre.nombre_pierres ?? 1;
    if (![1, 2, 3].includes(pierres)) return null;
    if (sceptre.type_gravure === 'prenom' && !/^[\p{L}\p{M}][\p{L}\p{M} '’-]{0,19}$/u.test(sceptre.prenom_gravure || 'sans')) return null;

    const { lignes, total } = recapitulatifPrix(sceptre);
    if (!lignes.every(([, , prix]) => Number.isFinite(prix)) || total < 20 || total > 1000) return null;

    const couleur = texteSimple(sceptre.couleur?.nom);
    const detail = lignes.map(([element, choix]) =>
      `${element} : ${choix}${element === 'Pierre' && couleur ? ` (${couleur})` : ''}`
    );
    const description = detail.join(', ').replace(/[<>]/g, '').slice(0, 400);
    const pierre = lignes.find(([element]) => element === 'Pierre')[1];
    const matiere = lignes.find(([element]) => element === 'Manche')[1];

    return {
      nom: `${matiere}, ${pierre}${couleur ? ` ${couleur}` : ''}`.replace(/[<>]/g, '').slice(0, 120),
      description,
      prix: total,
      sku: `${SKU}-${createHash('sha256').update(`${json}|${total}`).digest('hex').slice(0, 16)}`,
      json,
    };
  } catch {
    return null;
  }
}

// ID de la variation WooCommerce de cette création (créée si elle n'existe pas encore).
export async function idCreation(creation) {
  const id = await idProduit();
  const chercher = async () =>
    (await wc((api) => api.get(`products/${id}/variations`, { sku: creation.sku, _fields: 'id' })))[0]?.id;

  const existante = await chercher();
  if (existante) return existante;

  try {
    const variation = await wc((api) => api.post(`products/${id}/variations`, {
      sku: creation.sku,
      status: 'publish',
      regular_price: String(creation.prix),
      description: creation.description,
      attributes: [{ name: ATTRIBUT, option: creation.nom }],
      // Tous les réglages de l'atelier, pour pouvoir fabriquer (ou réafficher) le sceptre
      meta_data: [{ key: '_sceptre_atelier', value: creation.json }],
    }));
    return variation.id;
  } catch (e) {
    // Double clic : l'autre demande vient peut-être de la créer
    const creee = await chercher();
    if (creee) return creee;
    throw e;
  }
}
