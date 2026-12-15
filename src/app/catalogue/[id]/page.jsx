import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

import { formatPrix } from '@/utils/format';
import sanitizeHtml from 'sanitize-html';

// bdd
import { getUtilisateurConnecte } from '@/bdd/auth/session';
import { getProduitPublie } from '@/bdd/produits/produits';
import { urlModele3d } from '@/bdd/produits/modeles3d';
import { getAvisByProduct } from '@/bdd/avis/avis';

// Composants
import FormulaireAvis from '@/components/catalogue/avis/FormulaireAvis';
import AjoutPanier from '@/components/catalogue/AjoutPanier';
import Modele3DProduit from '@/components/catalogue/Modele3DProduit';
import Hero from "@/components/global/Hero";

// Style
import '@/css/catalogue/produit.css';


// La description vient de WooCommerce en HTML : on la nettoie avant de l'afficher.
// sanitize-html n'utilise pas jsdom (qui exige une version récente de Node sur le serveur).
// Par défaut : pas de <script>, <style>, formulaires, attributs style / on* / data-*.
const OPTIONS_SANITIZE = {
  allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
  allowedAttributes: {
    a: ['href', 'name', 'target', 'rel'],
    img: ['src', 'alt', 'width', 'height'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  // Un lien qui ouvre un nouvel onglet ne doit pas donner accès à notre page (window.opener)
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: attribs.target === '_blank' ? { ...attribs, rel: 'noopener noreferrer' } : attribs,
    }),
  },
};

// Texte brut d'une description HTML, pour la balise meta
const texteBrut = (html) => sanitizeHtml(html ?? '', { allowedTags: [], allowedAttributes: {} }).trim();

export async function generateMetadata({ params }) {
  const { id } = await params;
  const produit = await getProduitPublie(id);
  if (!produit) return {};

  return {
    title: `${produit.name} | Magistick`,
    description: texteBrut(produit.short_description || produit.description).slice(0, 160),
  };
}

export default async function Produit({ params }) {
  const { id } = await params;

  // Les deux appels sont indépendants : on les lance en même temps
  const [produit, utilisateur] = await Promise.all([getProduitPublie(id), getUtilisateurConnecte()]);
  if (!produit) notFound();

  const description = sanitizeHtml(produit.description, OPTIONS_SANITIZE);
  const image = produit.images[0];
  const modele3d = urlModele3d(produit);
  const prix = formatPrix(produit.price);

  const avis = await getAvisByProduct(id);
  console.log(avis)

  return (
    <div className="produit-page">
      <Link href="/catalogue" className="bouton-retour aura-bordure">
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </svg>
        Retour au catalogue
      </Link>
      <Hero
        surtitre="Page produit"
        titrePlein={produit.name}
        description="Description personnalisée du produit"
      />

      <div className="produit-corps">

        <div className="produit-image">
          {/* Modèle 3D en priorité (point d'arrivée de l'animation du catalogue), sinon image */}
          {modele3d ? (
            <Modele3DProduit idProduit={produit.id} url={modele3d} nom={produit.name} />
          ) : image ? (
            <Image
              src={image.src}
              alt={image.alt || produit.name}
              width={800}
              height={800}
              sizes="(max-width: 900px) 100vw, 40vw"
              preload
            />
          ) : (
            <p>Aucune image disponible</p>
          )}
        </div>

        <div className="produit-infos">
          <span>Description</span>
          <div dangerouslySetInnerHTML={{ __html: description }} />

          <div className="produit-attributs">
            {produit.attributes.length > 0 ? (
              produit.attributes.map((attribut) => (
                <div key={attribut.id || attribut.name}>
                  {attribut.name}
                  {attribut.options.length > 0 ? (
                    <ul>
                      {attribut.options.map((option) => (
                        <li key={option}>{option}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))
            ) : (
              <p>Aucun Attribut</p>
            )}
          </div>

          <p>{prix ?? 'Prix non renseigné'}</p>

          {/* Ajout au panier réservé aux utilisateurs connectés */}
          {utilisateur ? (
            <AjoutPanier idProduit={produit.id} indisponible={produit.stock_status === 'outofstock'} />
          ) : (
            <p>Veuillez vous connecter pour ajouter cet objet dans votre panier</p>
          )}
        </div>
      </div>

      {utilisateur ? (
        <FormulaireAvis idProduit={produit.id} />
      ) : (
        <p>Connectez-vous pour donner votre avis.</p>
      )}
    </div>
  );
}
