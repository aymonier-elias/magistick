import Link from "next/link";
import { enEuros, getPanierDetailed } from "@/bdd/panier/panier";
import { formatPrix } from "@/utils/format";

import '@/css/panier/panier.css';

export const metadata = {
    title: "Panier | Magistick",
};

// Page panier (version de test) : liste des articles et total.
export default async function Panier() {
    const panier = await getPanierDetailed();
    console.log(panier);

    if (!panier || panier.items_count === 0) {
        return <p>Votre panier est vide.</p>;
    }

    const unite = panier.totals.currency_minor_unit;
    console.log(panier);

    return (
        <div>
            <h1>VOTRE PANIER</h1>
            <div className="panier">
                <ul>
                    <h2>Vos articles</h2>
                    {panier.items.map((article) => (
                        <li className="listePanier" key={article.key}>
                            <div className="listePanierImg">
                                <img src={article.images[0] && article.images[0].src} alt={article.images[0] ? (article.images[0].alt) : ("Image indisponible")} />
                            </div>
                            <div className="listePanierInfos">
                                <div>
                                    <div>
                                        {article.name}
                                    </div>
                                    <div>
                                        <p><span>-</span> {article.quantity} <span>+</span></p>
                                    </div>
                                </div>
                                <div className="listePanierInfosPrix">
                                    {formatPrix(enEuros(article.totals.line_total, unite))}
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
                <div className="recapPanier">
                    <h2>Récapitulatif</h2>
                    <div className="recapTexte">
                        <p>Sous total ({panier.items_count} article{panier.items_count > 1 ? "s" : ""}) </p>
                        <p>{formatPrix(enEuros(panier.totals.total_price, unite))}</p>
                    </div>
                    <div className="recapTexte">
                        <p>Livraison</p>
                        <p>Offerte</p>
                    </div>
                    <p>Total TTC : {formatPrix(enEuros(panier.totals.total_price, unite))}</p>
                    <Link href={"/panier/order"}>Passer commande</Link>
                </div>
            </div>
            <Link href={"/catalogue"}>Continuer vos achats ?</Link>
        </div>
    );
}