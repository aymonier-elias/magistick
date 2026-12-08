import { formatPrix } from "@/utils/format";

// bdd
import { enEuros } from "@/bdd/panier/panier";

// Composants
import QuantitePanier from "./QuantitePanier";
import Apercu3D from "../catalogue/Apercu3D";


export default function ArticlePanier({ article, unite }) {
    return (
        <li className="listePanier">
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
                    <QuantitePanier cle={article.key} quantite={article.quantity} />
                </div>
                <div className="listePanierInfosPrix">
                    {formatPrix(enEuros(article.totals.line_total, unite))}
                </div>
            </div>
        </li>
    );
}