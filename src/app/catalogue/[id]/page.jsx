// React
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import sanitizeHtml from 'sanitize-html';
import { ArrowLeft, Wand, Lock } from 'lucide-react';

// utils

// bdd
import { getUtilisateurConnecte } from '@/bdd/auth/session';
import { getProduitPublie } from '@/bdd/produits/produits';
import { getAvisByProduct } from '@/bdd/avis/avis';
import { getFavoris } from '@/bdd/favoris/favoris';
import { getCatalogue } from "@/bdd/produits/produits";

// Composants
import FormulaireAvis from '@/components/catalogue/avis/FormulaireAvis';
import AjoutPanier from '@/components/catalogue/AjoutPanier';
import Hero from "@/components/global/Hero";
import Apercu3D from '@/components/catalogue/Apercu3D';
import BoutonFavoris from '@/components/catalogue/BoutonFavoris';
import Etoiles from '@/components/catalogue/Etoiles';
import ProduitsSimilaires from '@/components/reco_ia/ProduitsSimilaires';

// Style
import '@/css/catalogue/produit.css';


// Badge avec les puissances et led couleurs qui vont avec
const couleurs_puissance = {
  apprenti: "#4ade80",   // Vert (Commun)
  adepte: "#38bdf8",     // Bleu cyan (Rare)
  maitre: "#c084fc",     // Violet (Épique)
  "maître": "#c084fc",
  archimage: "#fbbf24",  // Or (Légendaire)
};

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
  const [produit, utilisateur, avis, { produits: tousLesProduits }] = await Promise.all([
    getProduitPublie(id),
    getUtilisateurConnecte(),
    getAvisByProduct(id).catch(() => []),
    getCatalogue({ parPage: 100 }),
  ]);
  if (!produit) notFound();

  const description = sanitizeHtml(produit.description, OPTIONS_SANITIZE);
  const courteDescription = texteBrut(produit.short_description, OPTIONS_SANITIZE);
  const image = produit.images[0];
  const enRupture = produit.stock_status === 'outofstock';

  const puissance = produit.categories?.[0]?.name;
  const couleurBadge = couleurs_puissance[puissance?.toLowerCase()];
  const favoris = utilisateur ? await getFavoris() : [];
  const estFavoris = favoris.some((fav) => Number(fav.id || fav.product_id || fav) === Number(produit.id));

  // Récupère id_csv dans meta_data (ou directement sur produit s'il y est déjà)
  const idCsv = produit.meta_data?.find((m) => m.key === 'id_csv')?.value || produit.id_csv;
  console.log('ID CSV :', idCsv);

  return (
    <div className="produit-page">
      <Link href="/catalogue" className="bouton-retour aura-bordure">
        <ArrowLeft size={18} aria-hidden="true" />
        Retour au catalogue
      </Link>

      <Hero
        surtitre="Page produit"
        titrePlein={produit.name}
        description={courteDescription || "Découvrez les propriétés arcaniques et caractéristiques de cet objet."}
      />

      <div className="produit-conteneur">
        <div className="produit-grille">
          {/* Colonne de gauche : Produit fixe (sticky) */}
          <div className="produit-visuel">
            {image ? (
              <Image
                src={image.src}
                alt={image.alt || produit.name}
                width={800}
                height={800}
                sizes="(max-width: 1024px) 100vw, 45vw"
                preload
              />
            ) : (
              <div className="produit-image-vide">
                <Wand size={32} aria-hidden="true" />
                <p>Aperçu du produit</p>
              </div>
            )}
          </div>

          {/* Colonne de droite : Cartes empilées qui défilent */}
          <div className="produit-colonne-droite">
            {/* Carte 1 : Fiche principale */}
            <section className="produit-carte aura-bordure">
              <div className="produit-entete-haut">
                {puissance ? (
                  <span className="carte-badge" style={{ "--couleur-badge": couleurBadge }}>
                    {puissance}
                  </span>
                ) : (
                  <span />
                )}

                <BoutonFavoris
                  idProduit={produit.id}
                  isFavoris={estFavoris}
                  connecte={Boolean(utilisateur)}
                />
              </div>

              <div className="produit-titre-bloc">
                <h1>{produit.name}</h1>
                <Etoiles note={produit.average_rating} nombreAvis={produit.rating_count} />
              </div>

              {courteDescription ? (
                <div
                  className="produit-description-courte"
                  dangerouslySetInnerHTML={{ __html: courteDescription }}
                />
              ) : null}

              {produit.attributes.length > 0 ? (
                <div className="produit-attributs">
                  {produit.attributes.map((attribut) => (
                    <div key={attribut.id || attribut.name} className="produit-attribut-ligne">
                      <span className="produit-attribut-nom">{attribut.name}</span>
                      <span className="produit-attribut-valeur">
                        {attribut.options.length > 0 ? attribut.options.join(' · ') : 'À renseigner'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}

              <AjoutPanier
                idProduit={produit.id}
                indisponible={enRupture}
                prix={Number(produit.price)}
                stock={produit.manage_stock && !produit.backorders_allowed ? produit.stock_quantity : null}
              >
                <Link href={`/personnaliser?produit=${produit.id}`} className="produit-bouton-personnaliser">
                  Personnaliser
                </Link>
              </AjoutPanier>
            </section>

            {/* Carte 2 : Description longue */}
            {description ? (
              <section className="produit-carte aura-bordure">
                <h2 className="produit-carte-titre">
                  Description détaillée
                </h2>
                <div
                  className="produit-description-longue-contenu"
                  dangerouslySetInnerHTML={{ __html: description }}
                />
              </section>
            ) : null}

            {/* Carte 3 : Avis des acquéreurs */}
            <section className="produit-carte aura-bordure">
              <div className="produit-avis-entete">
                <h2 className="produit-carte-titre">
                  Avis des acquéreurs
                </h2>
                <span className="produit-avis-compteur">{avis.length} avis</span>
              </div>

              {avis.length > 0 ? (
                <ul className="produit-avis-liste">
                  {avis.map((item, index) => (
                    <li key={item.id || index} className="produit-avis-carte">
                      <div className="produit-avis-carte-haut">
                        <strong>{item.reviewer || item.auteur || 'Mage anonyme'}</strong>
                        <Etoiles note={item.rating} />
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
            </section>
          </div>
        </div>

        <ProduitsSimilaires
          idCsv={idCsv}
          produits={tousLesProduits}
          favoris={favoris}
          connecte={Boolean(utilisateur)}
          nombre={4}
        />
      </div>
    </div>
  );
}