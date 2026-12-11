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
    Apprenti: "#4ade80",
    Adepte: "#38bdf8",
    Maître: "#c084fc",
    Archimage: "#fbbf24",
};

// Nettoyer la description car à cause de WP Woocommerce on a des balises autout qu'on ne veut pas
const texteBrut = (html) =>
    (html ?? "")
        .replace(/<[^>]*>/g, " ")
        .replace(/&#8217;|&rsquo;/g, "'")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/\s+/g, " ")
        .trim();

export default function ArticlePanier({ article, unite }) {
    const categorie = article.categories?.[0]?.name;
    const couleurBadge = COULEURS_BADGE[categorie] ?? "var(--blanc)";
    const description = texteBrut(article.short_description || article.description);
    const typeMagie =
        article.attributs?.find((a) => a.name.toLowerCase().includes("magie"))?.terms?.[0]?.name ||
        article.attributs?.find((a) => a.name.toLowerCase().includes("magie"))?.options?.[0];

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
                    {typeMagie && (
                        <p className="listePanierTypeMagie">
                            Type de magie : <span>{typeMagie}</span>
                        </p>
                    )}
                    {description && (
                        <p className="listePanierDescription">{description}</p>
                    )}
                </div>

                <div className="listePanierInfosPrix">
                    <QuantitePanier cle={article.key} quantite={article.quantity} />
                    <span>{formatPrix(enEuros(article.totals.line_total, unite))}</span>
                </div>

                <form
                    action={retirerDuPanier.bind(null, article.key)}
                    className="listePanierSupprimer"
                >
                    <button type="submit" aria-label="Supprimer l'article">
                        <X size={16} />
                    </button>
                </form>
            </div>
        </li>
    );
}