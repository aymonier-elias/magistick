// Next / React
import Link from "next/link";
import { ShoppingBag, ArrowRight } from "lucide-react";

// bdd
import { getPanierDetailed } from "@/bdd/panier/panier";
import { getUtilisateurConnecte } from "@/bdd/auth/session";
import { getProduitPublie, getCatalogue } from "@/bdd/produits/produits";
import { getProduitsPublies } from "@/bdd/produits/produits";
import { getFavoris } from "@/bdd/favoris/favoris";

// Composants
import ArticlePanier from "@/components/panier/ArticlePanier";
import Hero from "@/components/global/Hero";
import Coupons, { AjoutCoupon } from "@/components/panier/Coupons";
import EtapesPanier from "@/components/panier/EtapesPanier";
import RecosHybrides from '@/components/reco_ia/RecosHybrides';

// Style
import '@/css/panier/panier.css';

export const metadata = {
    title: "Panier | Magistick",
};

// Page panier (version de test) : liste des articles et total
export default async function Panier() {
    const panier = await getPanierDetailed();
    const user = await getUtilisateurConnecte();
    const favoris = user ? await getFavoris() : [];

    // On récupère les produits WooCommerce pour faire la correspondance id_csv -> produit complet
    const { produits: tousLesProduits } = await getCatalogue({ parPage: 100 });

    if (!panier || panier.items_count === 0) {
        return (
            <div>
                <Hero
                    surtitre="Panier"
                    titrePlein="Votre"
                    titreContour="Panier"
                    description="Vos sceptres sont presque à vous. Un dernier coup d'œil avant de sceller le pacte."
                />

                <div className="panier-corps">
                    <div className="panier-vide aura-bordure">
                        <div className="panier-vide-icone">
                            <ShoppingBag size={32} />
                        </div>
                        <h2>Votre panier est vide</h2>
                        <p>
                            Aucun sceptre ni grimoire n&apos;a encore rejoint votre inventaire.
                        </p>
                        <Link href="/catalogue" className="panier-bouton-principal">
                            <span>Explorer le catalogue</span>
                            <ArrowRight size={18} />
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const unite = panier.totals.currency_minor_unit;
    const coupons = panier.coupons;
    const montants = panier.montants;

    // Récupère les vrais id_csv des produits du panier (car l'API panier ne les renvoie pas)
    const idsCsvPanier = (
        await Promise.all(
            panier.items.map(async (article) => {
                const prod = await getProduitPublie(article.id);
                return prod?.meta_data?.find((m) => m.key === 'id_csv')?.value || prod?.id_csv || null;
            })
        )
    ).filter(Boolean);

    return (
        <div>
            <Hero
                surtitre="Panier"
                titrePlein="Votre"
                titreContour="Panier"
                description="Vos sceptres sont presque à vous. Un dernier coup d'œil avant de sceller le pacte."
            />

            <EtapesPanier etapeActive={1} />

            <div className="panier">
                <div className="panier-colonne-articles">
                    <h2>Vous avez {panier.items_count} article{panier.items_count > 1 ? "s" : ""} dans votre panier !</h2>
                    <ul className="panier-liste">
                        {panier.items.map((article) => (
                            <ArticlePanier key={article.id} article={article} unite={unite} />
                        ))}
                    </ul>
                    <Link href="/catalogue" className="panier-lien-retour aura-bordure">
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
                        Continuer mes achats
                    </Link>
                </div>

                <div className="panier-colonne-droite">
                    <div className="recapPanier aura-bordure">
                        <h2>Récapitulatif</h2>

                        <div className="recapTexte">
                            <p>Sous-total</p>
                            <p>{montants.sousTotal}</p>
                        </div>

                        <div className="reductioon">
                            <div className="recapTexte">
                                <p>Coupons actifs</p>
                                <p>- {montants.reduction}</p>
                            </div>
                            <ul className="coupons">
                                {coupons.map((coupon) => (
                                    <li key={coupon.code}>
                                        {/* Pastille du code, avec la croix pour le retirer au survol */}
                                        <Coupons coupon={coupon} />
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <p className="recap-total">
                            {/* TTC, réductions comprises, sans la livraison (choisie à l'étape suivante) */}
                            Total TTC (hors livraison) : <span>{montants.avantLivraison}</span>
                        </p>
                        {user ? (<Link href={"/panier/order"} className="panier-bouton-principal">Passer commande</Link>) :
                            (<Link href={"/connexion?mode=panier"} className="panier-bouton-principal">Se connecter</Link>)
                        }
                    </div>

                    <div className="codePromoPanier aura-bordure">
                        <h2>Un code promo ?</h2>
                        <AjoutCoupon />
                    </div>
                </div>
            </div>
            {/* Section Recommandations : ne s'affiche que si il y a un article minimum dans le panier */}
            {idsCsvPanier.length > 0 && (
                <section className="panier-recommandations">
                    <RecosHybrides
                        clientId={user?.id || 1}
                        panier={idsCsvPanier}
                        favoris={favoris}
                        produits={tousLesProduits}
                        connecte={Boolean(user)}
                        nombre={4}
                    />
                </section>
            )}
        </div>
    );
}