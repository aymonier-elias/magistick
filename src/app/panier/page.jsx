import Link from "next/link";
import { formatPrix } from "@/utils/format";

// bdd
import { enEuros, getPanierDetailed } from "@/bdd/panier/panier";
import { getUtilisateurConnecte } from "@/bdd/auth/session";

// Composants
import ArticlePanier from "@/components/panier/ArticlePanier";
import Hero from "@/components/global/Hero";
import Coupons, { AjoutCoupon } from "@/components/panier/Coupons";
import EtapesPanier from "@/components/panier/EtapesPanier";

// Style
import '@/css/panier/panier.css';


export const metadata = {
    title: "Panier | Magistick",
};

// Page panier (version de test) : liste des articles et total
export default async function Panier() {
    const panier = await getPanierDetailed();
    const user = await getUtilisateurConnecte();

    if (!panier || panier.items_count === 0) {
        return <p className="panier-vide">Votre panier est vide.</p>;
    }

    const unite = panier.totals.currency_minor_unit;
    const coupons = panier.coupons;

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
                            <p>{formatPrix(enEuros(panier.totals.total_price, unite))}</p>
                        </div>
                        <p>Coupons actif</p>
                        <ul className="coupons">
                            {coupons.map((coupon) => (
                                <li key={coupon.code} className="recapTexte">
                                    <p>{coupon.code}</p>
                                    <p>- {formatPrix(enEuros(coupon.totals.total_discount, coupon.totals.currency_minor_unit))}</p>
                                </li>
                            ))}
                        </ul>
                        <p>Total TTC : {formatPrix(enEuros(panier.totals.total_price, unite))}</p>
                        {user ? <Link href={"/panier/order"}>Passer commande</Link> : <Link href={"/connexion"}>Se connectée</Link>}
                        <div className="recapTexte">
                            <p>Livraison</p>
                            <p className="recap-livraison">Offerte</p>
                        </div>
                        <p className="recap-total">
                            Total TTC : <span>{formatPrix(enEuros(panier.totals.total_price, unite))}</span>
                        </p>
                        {user ? (<Link href={"/panier/order"} className="panier-bouton-principal">Passer commande</Link>) :
                            (<Link href={"/connexion"} className="panier-bouton-principal">Se connecter</Link>)
                        }
                    </div>

                    <div className="codePromoPanier aura-bordure">
                        <h2>Un code promo ?</h2>
                        <AjoutCoupon />
                    </div>
                </div>
            </div>
        </div>
    );
}