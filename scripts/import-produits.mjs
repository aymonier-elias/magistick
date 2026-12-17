// Import des produits Magistick dans WooCommerce depuis un CSV.
//
// Colonnes attendues :
//   produit_id,nom,type_magie,type_produit,stock,puissance,prix,description_courte,description_longue
//   - produit_id         -> champ personnalisé « id_csv » du produit (numéro du produit dans le CSV)
//   - nom                -> SKU (référence) ; le nom affiché est rendu lisible
//   - type_magie         -> attribut global « Type de magie » (vide = « Sur mesure »)
//   - type_produit       -> attribut global « Type de produit » (sceptre, livre)
//   - stock              -> quantité en stock (vide = stock non géré, toujours disponible)
//   - puissance          -> catégorie (Apprenti, Adepte, Maître, Archimage)
//   - prix               -> prix TTC (« 1.599 » est lu comme 1599)
//   - description_courte -> description courte (texte)
//   - description_longue -> description complète (HTML) ; vide = description courte
//
// Le script est rejouable : catégories, attributs, termes et produits sont
// retrouvés (par slug / SKU) et mis à jour au lieu d'être dupliqués.
//
// Attention : les modèles 3D de secours sont rangés par SKU
// (public/object3D/<sku>/<sku>.glb). Si un SKU change, renommer aussi le dossier.
//
// Utilisation (lit WC_URL, WC_CONSUMER_KEY, WC_CONSUMER_SECRET) :
//   node --env-file=.env.local scripts/import-produits.mjs chemin/vers/fichier.csv             (simulation)
//   node --env-file=.env.local scripts/import-produits.mjs chemin/vers/fichier.csv --appliquer (écrit dans WooCommerce)

import fs from 'node:fs';
import WooCommerceRestApiModule from '@woocommerce/woocommerce-rest-api';

const WooCommerceRestApi = WooCommerceRestApiModule.default ?? WooCommerceRestApiModule;

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const CATEGORIES = {
  apprenti: 'Apprenti',
  adepte: 'Adepte',
  maitre: 'Maître',
  archimage: 'Archimage',
};

// Attributs globaux : colonne du CSV -> attribut WooCommerce et ses termes
// Clé du champ personnalisé qui garde le produit_id du CSV
const CLE_ID_CSV = 'id_csv';

const ATTRIBUTS = {
  type_magie: {
    slug: 'type_magie',
    nom: 'Type de magie',
    vide: 'custom', // valeur utilisée quand la colonne est vide (produit sur mesure)
    termes: {
      eau: 'Eau',
      feu: 'Feu',
      celeste: 'Céleste',
      sanctuaire: 'Sanctuaire',
      blanche: 'Blanche',
      noire: 'Noire',
      prestige: 'Prestige',
      custom: 'Sur mesure',
    },
  },
  type_produit: {
    slug: 'type_produit',
    nom: 'Type de produit',
    termes: {
      sceptre: 'Sceptre',
      livre: 'Livre',
    },
  },
};

// Mots du nom technique -> forme affichée (accents)
const MOTS = {
  purete: 'pureté',
  celeste: 'céleste',
  desolation: 'désolation',
  ecarlate: 'écarlate',
  eclipse: 'éclipse',
  emeraude: 'émeraude',
  seraphin: 'séraphin',
};

// ---------------------------------------------------------------------------
// Lecture du CSV
// ---------------------------------------------------------------------------

function lireCsv(chemin) {
  const texte = fs.readFileSync(chemin, 'utf8').replace(/^﻿/, '');
  const lignes = [];
  let champ = '';
  let ligne = [];
  let guillemets = false;

  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (guillemets) {
      if (c === '"' && texte[i + 1] === '"') { champ += '"'; i++; }
      else if (c === '"') guillemets = false;
      else champ += c;
    } else if (c === '"') guillemets = true;
    else if (c === ',') { ligne.push(champ); champ = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texte[i + 1] === '\n') i++;
      ligne.push(champ); champ = '';
      if (ligne.some((v) => v !== '')) lignes.push(ligne);
      ligne = [];
    } else champ += c;
  }
  ligne.push(champ);
  if (ligne.some((v) => v !== '')) lignes.push(ligne);

  const [entetes, ...donnees] = lignes;
  return donnees.map((valeurs) =>
    Object.fromEntries(entetes.map((e, i) => [e.trim(), (valeurs[i] ?? '').trim()]))
  );
}

// "sceptre_de_purete_II" -> "Sceptre de pureté II"
const nomLisible = (nomTechnique) => {
  const phrase = nomTechnique.split('_').map((m) => MOTS[m] ?? m).join(' ');
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
};

// Espaces multiples réduits, majuscule initiale, point final
const phrase = (texte) => {
  const t = texte.replace(/ {2,}/g, ' ').trim();
  if (!t) return '';
  const avecMajuscule = t.charAt(0).toUpperCase() + t.slice(1);
  return /[.!?>]$/.test(avecMajuscule) ? avecMajuscule : `${avecMajuscule}.`;
};

// "1.599" (séparateur de milliers) -> "1599" ; "99" -> "99" ; "12,50" -> "12.50"
const prix = (valeur) => {
  const v = valeur.replace(/\s/g, '');
  if (/^\d{1,3}(\.\d{3})+$/.test(v)) return v.replace(/\./g, '');
  return v.replace(',', '.');
};

function convertirLigne(ligne) {
  const erreurs = [];
  const id = Number(ligne.produit_id);
  if (!Number.isInteger(id) || id <= 0) erreurs.push(`produit_id invalide « ${ligne.produit_id} »`);
  if (!/^[a-zA-Z0-9_-]+$/.test(ligne.nom)) erreurs.push(`nom (SKU) invalide « ${ligne.nom} »`);
  if (!CATEGORIES[ligne.puissance]) erreurs.push(`puissance inconnue « ${ligne.puissance} »`);

  const termes = {};
  for (const [colonne, attribut] of Object.entries(ATTRIBUTS)) {
    const valeur = ligne[colonne] || attribut.vide;
    if (!attribut.termes[valeur]) erreurs.push(`${colonne} inconnu « ${ligne[colonne]} »`);
    termes[colonne] = valeur;
  }

  const p = prix(ligne.prix);
  if (!/^\d+(\.\d+)?$/.test(p)) erreurs.push(`prix invalide « ${ligne.prix} »`);

  const stock = ligne.stock === '' ? null : Number(ligne.stock);
  if (stock !== null && (!Number.isInteger(stock) || stock < 0)) erreurs.push(`stock invalide « ${ligne.stock} »`);

  const courte = phrase(ligne.description_courte);
  if (!courte) erreurs.push('description_courte vide');

  if (erreurs.length) throw new Error(`Ligne ${ligne.produit_id} (${ligne.nom}) : ${erreurs.join(', ')}`);

  return {
    id,
    sku: ligne.nom,
    nom: nomLisible(ligne.nom),
    prix: p,
    stock,
    categorie: ligne.puissance,
    termes,
    descriptionCourte: courte,
    description: phrase(ligne.description_longue) || courte,
  };
}

// ---------------------------------------------------------------------------
// WooCommerce
// ---------------------------------------------------------------------------

function connexion() {
  const { WC_URL, WC_CONSUMER_KEY, WC_CONSUMER_SECRET } = process.env;
  if (!WC_URL || !WC_CONSUMER_KEY || !WC_CONSUMER_SECRET) {
    throw new Error('WC_URL, WC_CONSUMER_KEY et WC_CONSUMER_SECRET doivent être définis (--env-file=.env.local).');
  }
  return new WooCommerceRestApi({
    url: WC_URL,
    consumerKey: WC_CONSUMER_KEY,
    consumerSecret: WC_CONSUMER_SECRET,
    version: 'wc/v3',
  });
}

async function appel(promesse) {
  try {
    return (await promesse).data;
  } catch (e) {
    const d = e.response?.data;
    throw new Error(`WooCommerce ${e.response?.status ?? ''} : ${d?.message || e.message}`);
  }
}

// Tous les produits (toutes les pages)
async function tousLesProduits(api) {
  const produits = [];
  for (let page = 1; ; page++) {
    const lot = await appel(api.get('products', { per_page: 100, page, status: 'any' }));
    produits.push(...lot);
    if (lot.length < 100) return produits;
  }
}

async function main() {
  const [chemin, ...options] = process.argv.slice(2);
  const appliquer = options.includes('--appliquer');

  if (!chemin) {
    console.error('Usage : node --env-file=.env.local scripts/import-produits.mjs fichier.csv [--appliquer]');
    process.exit(1);
  }

  const produits = lireCsv(chemin).map(convertirLigne);
  const doublons = ['id', 'sku'].flatMap((cle) =>
    produits.map((p) => p[cle]).filter((v, i, liste) => liste.indexOf(v) !== i).map((v) => `${cle} ${v}`)
  );
  if (doublons.length) throw new Error(`Doublons dans le CSV : ${doublons.join(', ')}`);

  console.log(`${produits.length} produits lus dans le CSV.`);
  console.log(appliquer ? 'Mode : ÉCRITURE dans WooCommerce\n' : 'Mode : simulation (ajoutez --appliquer pour écrire)\n');

  const api = connexion();
  const ecrire = async (libelle, fn) => {
    console.log(`  ${appliquer ? '' : '[simulation] '}${libelle}`);
    return appliquer ? fn() : { id: '(nouveau)' };
  };

  // 1. Catégories
  console.log('Catégories');
  const categoriesExistantes = await appel(api.get('products/categories', { per_page: 100 }));
  const idsCategories = {};
  for (const [slug, nom] of Object.entries(CATEGORIES)) {
    const existante = categoriesExistantes.find((c) => c.slug === slug);
    idsCategories[slug] = existante
      ? (console.log(`  existe déjà : ${nom}`), existante.id)
      : (await ecrire(`création : ${nom}`, () => appel(api.post('products/categories', { name: nom, slug })))).id;
  }

  // 2. Attributs globaux + termes
  console.log('\nAttributs');
  const attributsExistants = await appel(api.get('products/attributes'));
  const idsAttributs = {};
  for (const [colonne, config] of Object.entries(ATTRIBUTS)) {
    let attribut = attributsExistants.find((a) => a.slug === `pa_${config.slug}`);
    if (attribut) console.log(`  existe déjà : ${config.nom}`);
    else {
      attribut = await ecrire(`création : ${config.nom}`, () =>
        appel(api.post('products/attributes', {
          name: config.nom,
          slug: config.slug,
          type: 'select',
          order_by: 'name',
          has_archives: false,
        }))
      );
    }
    idsAttributs[colonne] = attribut.id;

    const termesExistants = typeof attribut.id === 'number'
      ? await appel(api.get(`products/attributes/${attribut.id}/terms`, { per_page: 100 }))
      : [];
    for (const [slug, nom] of Object.entries(config.termes)) {
      if (termesExistants.some((t) => t.slug === slug)) console.log(`    terme existe déjà : ${nom}`);
      else await ecrire(`  terme : ${nom}`, () =>
        appel(api.post(`products/attributes/${attribut.id}/terms`, { name: nom, slug }))
      );
    }
  }

  // 3. Produits (retrouvés par SKU)
  console.log('\nProduits');
  const existants = await tousLesProduits(api);
  const parSku = new Map(existants.filter((p) => p.sku).map((p) => [p.sku, p]));

  const utilises = new Set();
  let crees = 0;
  let modifies = 0;
  for (const p of produits) {
    const donnees = {
      name: p.nom,
      sku: p.sku,
      type: 'simple',
      status: 'publish',
      regular_price: p.prix,
      description: p.description,
      short_description: p.descriptionCourte,
      manage_stock: p.stock !== null,
      ...(p.stock !== null ? { stock_quantity: p.stock } : { stock_status: 'instock' }),
      categories: [{ id: idsCategories[p.categorie] }],
      meta_data: [{ key: CLE_ID_CSV, value: String(p.id) }],
      attributes: Object.entries(ATTRIBUTS).map(([colonne, config]) => ({
        id: idsAttributs[colonne],
        visible: true,
        variation: false,
        options: [config.termes[p.termes[colonne]]],
      })),
    };

    const existant = parSku.get(p.sku);
    const stock = p.stock === null ? 'stock non géré' : `stock ${p.stock}`;
    const resume = `[id_csv ${p.id}] ${p.nom} — ${p.prix} € — ${stock} — ${CATEGORIES[p.categorie]} — `
      + Object.entries(ATTRIBUTS).map(([colonne, config]) => config.termes[p.termes[colonne]]).join(' / ');

    if (existant) {
      utilises.add(existant.id);
      await ecrire(`mise à jour #${existant.id} : ${resume}`, () => appel(api.put(`products/${existant.id}`, donnees)));
      modifies++;
    } else {
      await ecrire(`création : ${resume}`, () => appel(api.post('products', donnees)));
      crees++;
    }
  }

  // Produits de WooCommerce absents du CSV : signalés, jamais supprimés
  const absents = existants.filter((p) => !utilises.has(p.id));
  if (absents.length) {
    console.log('\nAbsents du CSV (laissés tels quels) :');
    for (const p of absents) console.log(`  #${p.id} ${p.sku || '(sans SKU)'} — ${p.name}`);
  }

  console.log(`\nTerminé : ${crees} créé(s), ${modifies} mis à jour${appliquer ? '' : ' (simulation, rien n\'a été écrit)'}.`);
}

main().catch((e) => {
  console.error(`\nErreur : ${e.message}`);
  process.exit(1);
});
