import { formatPrix } from "@/utils/format";

// bdd
import { enEuros } from "@/bdd/panier/panier";
import { retirerDuPanier } from "@/bdd/panier/actions";

// Composants
import QuantitePanier from "./QuantitePanier";
import Apercu3D from "../catalogue/Apercu3D";

// Icon
import { X } from "lucide-react";

// Couleurs pour les puissances différentes
const COULEURS_BADGE = {
    Apprenti: "#5CE3C6",
    Adepte: "#7C8BFF",
    Maître: "#9D3CC0",
    Archimage: "#F4B860",
};

export default function ArticlePanier({ article, unite }) {
    const categorie = article.categories?.[0]?.name;
    const couleurBadge = COULEURS_BADGE[categorie] ?? "var(--blanc)";

    return (
        <li className="listePanier aura-bordure">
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
                    {categorie && (
                        <div
                            className="carte-badge"
                            style={{ "--couleur-badge": couleurBadge }}
                        >
                            {categorie}
                        </div>
                    )}
                    <div>
                        <h3>{article.name}</h3>
                    </div>
                    <QuantitePanier cle={article.key} quantite={article.quantity} />
                </div>
                <div className="listePanierInfosPrix">
                    {formatPrix(enEuros(article.totals.line_total, unite))}
                </div>
                <form action={retirerDuPanier.bind(null, article.key)}>
                    <button type="submit">
                        <X />
                    </button>
                </form>
            </div>
        </li>
    );
}