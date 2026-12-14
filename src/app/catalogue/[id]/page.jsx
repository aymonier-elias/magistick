// React
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import sanitizeHtml from 'sanitize-html';
import { ArrowLeft, Sparkles, Star, Lock } from 'lucide-react';

// utils
import { formatPrix } from '@/utils/format';

// bdd
import { getUtilisateurConnecte } from '@/bdd/auth/session';
import { getProduitPublie } from '@/bdd/produits/produits';
import { getAvisByProduct } from '@/bdd/avis/avis';

// Composants
import FormulaireAvis from '@/components/catalogue/avis/FormulaireAvis';
import AjoutPanier from '@/components/catalogue/AjoutPanier';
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
  const [produit, utilisateur, avis] = await Promise.all([
    getProduitPublie(id),
    getUtilisateurConnecte(),
    getAvisByProduct(id).catch(() => []),
  ]);
  if (!produit) notFound();

  const description = sanitizeHtml(produit.description, OPTIONS_SANITIZE);
  const courteDescription = texteBrut(produit.short_description);
  const image = produit.images[0];
  const prix = formatPrix(produit.price);
  const enRupture = produit.stock_status === 'outofstock';
  const listeAvis = Array.isArray(avis) ? avis : [];

  return (
    <div className="produit-page">
      <Link href="/catalogue" className="bouton-retour aura-bordure">
        <ArrowLeft size={18} aria-hidden="true" />
        Retour au catalogue
      </Link>

      <Hero
        surtitre="Artefact du catalogue"
        titrePlein={produit.name}
        description={courteDescription || "Découvrez les propriétés arcaniques et caractéristiques de cet objet."}
      />

      <div className="produit-conteneur">
        <section className="produit-corps">
          <div className="produit-image aura-bordure">
            {image ? (
              <Image
                src={image.src}
                alt={image.alt || produit.name}
                width={800}
                height={800}
                sizes="(max-width: 960px) 100vw, 45vw"
                preload
              />
            ) : (
              <div className="produit-image-vide">
                <Sparkles size={32} aria-hidden="true" />
                <p>Aucune image disponible</p>
              </div>
            )}
          </div>

          <div className="produit-infos aura-bordure">
            <div className="produit-entete">
              <div className="produit-entete-haut">
                <span className={`produit-statut ${enRupture ? 'rupture' : 'dispo'}`}>
                  {enRupture ? 'Rupture de stock' : 'En stock'}
                </span>
                {produit.categories?.length > 0 && (
                  <span className="produit-categorie">{produit.categories[0].name}</span>
                )}
              </div>
              <h1>{produit.name}</h1>
              <p className="produit-prix">{prix ?? 'Prix non renseigné'}</p>
            </div>

            <div className="produit-description-bloc">
              <span className="produit-sous-titre">Description</span>
              <div className="produit-description-contenu" dangerouslySetInnerHTML={{ __html: description }} />
            </div>

            <div className="produit-attributs">
              <span className="produit-sous-titre">Caractéristiques</span>
              {produit.attributes.length > 0 ? (
                <div className="produit-attributs-liste">
                  {produit.attributes.map((attribut) => (
                    <div key={attribut.id || attribut.name} className="produit-attribut-item">
                      <span className="produit-attribut-nom">{attribut.name}</span>
                      {attribut.options.length > 0 && (
                        <ul className="produit-attribut-options">
                          {attribut.options.map((option) => (
                            <li key={option}>{option}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="produit-attribut-vide">Aucune caractéristique particulière.</p>
              )}
            </div>

            <div className="produit-action">
              {utilisateur ? (
                <AjoutPanier idProduit={produit.id} indisponible={enRupture} />
              ) : (
                <div className="produit-connexion-requise">
                  <p>
                    <Lock size={16} aria-hidden="true" />
                    Connectez-vous pour ajouter cet artefact à votre panier.
                  </p>
                  <Link href="/connexion" className="produit-bouton-connexion">
                    Se connecter
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="produit-avis-section aura-bordure">
          <div className="produit-avis-entete">
            <h2>
              <span className="produit-numero-section">✦</span>
              Avis des acquéreurs
            </h2>
            <span className="produit-avis-compteur">{listeAvis.length} avis</span>
          </div>

          <div className="produit-avis-grille">
            <div className="produit-avis-liste-col">
              {listeAvis.length > 0 ? (
                <ul className="produit-avis-liste">
                  {listeAvis.map((item, index) => (
                    <li key={item.id || index} className="produit-avis-carte">
                      <div className="produit-avis-carte-haut">
                        <strong>{item.reviewer || item.auteur || 'Mage anonyme'}</strong>
                        {typeof item.rating === 'number' && (
                          <span className="produit-avis-note" aria-label={`Note : ${item.rating} sur 5`}>
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                size={14}
                                className={i < item.rating ? 'etoile-active' : 'etoile-inactive'}
                              />
                            ))}
                          </span>
                        )}
                      </div>
                      <div
                        className="produit-avis-texte"
                        dangerouslySetInnerHTML={{
                          __html: sanitizeHtml(item.review || item.contenu || '', OPTIONS_SANITIZE),
                        }}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="produit-avis-vide">
                  Aucun avis n&apos;a encore été gravé pour cet artefact. Soyez le premier à partager votre expérience !
                </p>
              )}
            </div>

            <div className="produit-avis-form-col">
              {utilisateur ? (
                <FormulaireAvis idProduit={produit.id} />
              ) : (
                <div className="produit-connexion-requise">
                  <p>
                    <Lock size={16} aria-hidden="true" />
                    Connectez-vous pour laisser votre avis sur ce produit.
                  </p>
                  <Link href="/connexion" className="produit-bouton-connexion">
                    Se connecter
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
