import Link from "next/link";
import { formatPrix } from "@/utils/format";

// bdd
import { enEuros, getPanierDetailed } from "@/bdd/panier/panier";

// Composants
import ArticlePanier from "@/components/panier/ArticlePanier";
import Hero from "@/components/global/Hero";

// Style
import '@/css/panier/panier.css';


export const metadata = {
    title: "Panier | Magistick",
};

// Page panier (version de test) : liste des articles et total.
export default async function Panier() {
    const panier = await getPanierDetailed();

    if (!panier || panier.items_count === 0) {
        return <p>Votre panier est vide.</p>;
    }

    const unite = panier.totals.currency_minor_unit;

    return (
        <div>
            <Hero
                surtitre="Panier"
                titrePlein="Votre"
                titreContour="Panier"
                description="Vos sceptres sont presque à vous. Un dernier coup d'œil avant de sceller le pacte."
            />
            <div className="panier">
                <div>
                    <h2>Vos articles</h2>
                    <ul>
                        {panier.items.map((article) => (

                            <ArticlePanier key={article.id} article={article} unite={unite} />

                        ))}
                    </ul>
                </div>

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