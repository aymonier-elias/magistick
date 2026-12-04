import Link from "next/link";
import { enEuros, getPanierDetailed } from "@/bdd/panier/panier";
import { formatPrix } from "@/utils/format";
import Apercu3D from "@/components/catalogue/Apercu3D";

import '@/css/panier/panier.css';
import { getShippingZones, getZoneMethods } from "@/bdd/shipping/shipping";

export const metadata = {
    title: "Panier | Magistick",
};

// Page panier (version de test) : liste des articles et total.
export default async function Panier() {
    const panier = await getPanierDetailed();
    const shippingZones = await getShippingZones();
    const zoneMethods = await getZoneMethods(1);
    console.log(shippingZones);
    console.log(zoneMethods);

    if (!panier || panier.items_count === 0) {
        return <p>Votre panier est vide.</p>;
    }

    const unite = panier.totals.currency_minor_unit;

    return (
        <div>
            <h1>VOTRE PANIER</h1>
            <div className="panier">
                <ul>
                    <h2>Vos articles</h2>
                    {panier.items.map((article) => (
                        <li className="listePanier" key={article.key}>
                            <div className="listePanierImg">
                                {/* Présentation : modèle 3D du produit, sinon placeholder */}
                                {article.modele3d ? (
                                    <Apercu3D url={article.modele3d} nom={article.name} />
                                ) : (
                                    <div className="apercu3d apercu3d-vide">
                                        <span>Aperçu 3D bientôt disponible</span>
                                    </div>
                                )}
                            </div>
                            <div className="listePanierInfos">
                                <div>
                                    <div>
                                        {article.categories[0].name}
                                    </div>
                                    <div>
                                        <h3>{article.name}</h3>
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