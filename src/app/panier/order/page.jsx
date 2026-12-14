// Page /panier/order : formulaire pour passer commande.
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';

// bdd
import { enEuros, getPanier } from '@/bdd/panier/panier';
import { getUtilisateurConnecte } from '@/bdd/auth/session';
import { getClientById } from '@/bdd/auth/clients';

// Composants
import FormulaireCommande from '@/components/panier/order/FormulaireCommande';
import ShippingZoneRadio from '@/components/panier/order/ShippingZoneRadio';
import Coupons from "@/components/panier/Coupons";
import EtapesPanier from "@/components/panier/EtapesPanier";

// Style
import '@/css/panier/order.css';

export const metadata = {
    title: 'Commande | Magistick',
};

export default async function Commande() {
    const panier = await getPanier();

    // Rien à commander : WooCommerce refuserait de toute façon un panier vide
    if (!panier || panier.items_count === 0) {
        return (
            <div className="commande-conteneur">
                <div className="commande-vide aura-bordure">
                    <p>Votre panier est vide.</p>
                    <Link href="/catalogue" className="panier-bouton-principal">
                        Voir le catalogue
                    </Link>
                </div>
            </div>
        );
    }

    // Client connecté : son adresse de facturation pré-remplit le formulaire
    const user = await getUtilisateurConnecte();
    const client = user ? (await getClientById(user.id).catch(() => null))?.billing ?? {} : {};

    const montants = panier.montants;
    const coupons = panier.coupons ?? [];
    const articles = panier.items ?? [];

    return (
        <div className="commande-page">
            <EtapesPanier etapeActive={2} />

            <div className="commande-conteneur">
                <div className="formulairesShipping">
                    {/* Colonne de gauche : 01 Coordonnées, 02 Adresse, 03 Livraison + boutons */}
                    <div className="commande-colonne-gauche">
                        {/* Formulaire d'informations client (01 Coordonnées + 02 Adresse de livraison) */}
                        <FormulaireCommande
                            client={client}
                            aLivraison={panier.livraison.options.length > 0}
                        />

                        {/* Options de livraison calculées par WooCommerce (03 Mode de livraison) */}
                        <ShippingZoneRadio livraison={panier.livraison} />

                        {/* Barre de navigation en bas à gauche */}
                        <div className="commande-actions-bas">
                            <Link href="/panier" className="commande-bouton-retour">
                                <ArrowLeft size={16} />
                                Retour au panier
                            </Link>

                            {user ? (
                                <Link href="/panier/paiement" className="panier-bouton-principal">
                                    Continuer vers le paiement
                                    <ArrowRight size={16} />
                                </Link>
                            ) : (
                                <Link href="/connexion" className="panier-bouton-principal">
                                    Se connecter
                                    <ArrowRight size={16} />
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* Colonne de droite : Récapitulatif */}
                    <aside className="recapPanier aura-bordure">
                        <h2>Récapitulatif</h2>

                        {/* Liste des articles du panier */}
                        {articles.length > 0 && (
                            <ul className="recap-articles">
                                {articles.map((item) => {
                                    const image = item.images?.[0]?.src;
                                    const prixLigne = item.totals?.line_total
                                        ? enEuros(item.totals.line_total, item.totals.currency_minor_unit)
                                        : item.prix;

                                    return (
                                        <li key={item.key || item.id} className="recap-article">
                                            <div className="recap-article-visuel">
                                                {image ? (
                                                    <img src={image} alt={item.name} />
                                                ) : (
                                                    <span className="recap-article-placeholder" />
                                                )}
                                            </div>
                                            <div className="recap-article-infos">
                                                <p className="recap-article-nom">{item.name}</p>
                                                <span className="recap-article-qte">
                                                    Qté {item.quantity}
                                                </span>
                                            </div>
                                            <p className="recap-article-prix">{prixLigne}</p>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}

                        <div className="recap-lignes">
                            <div className="recapTexte">
                                <p>
                                    Sous-total ({panier.items_count}{" "}
                                    {panier.items_count > 1 ? "articles" : "article"})
                                </p>
                                <p className="recap-valeur">{montants.sousTotal}</p>
                            </div>

                            {coupons.length > 0 && (
                                <div className="reductioon">
                                    <div className="recapTexte">
                                        <p>Coupons actifs</p>
                                        <p className="recap-reduction-valeur">- {montants.reduction}</p>
                                    </div>
                                    <ul className="coupons">
                                        {coupons.map((coupon) => (
                                            <li key={coupon.code}>
                                                <Coupons coupon={coupon} />
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div className="livrason recapTexte">
                                <p>Livraison</p>
                                <p className="recap-livraison-valeur">{montants.livraison}</p>
                            </div>
                        </div>

                        <div className="recap-total">
                            <span>Total TTC</span>
                            <strong>{montants.total}</strong>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}