import { formatPrix } from "@/utils/format";

// Composants
import Apercu3D from "./Apercu3D";
import LienProduit from "./LienProduit";
import BoutonPanier from "./BoutonPanier";
import BoutonFavoris from "./BoutonFavoris";
import Etoiles from "./Etoiles";


const couleurs_puissance = {
    apprenti: "#4ade80",   // Vert (Commun)
    adepte: "#38bdf8",     // Bleu cyan (Rare)
    maitre: "#c084fc",     // Violet (Épique)
    archimage: "#fbbf24",  // Or (Légendaire)
};

// Carte produit du catalogue :
// badge de puissance, aperçu 3D (ou placeholder), nom, prix, note, boutons.
// connecte : affiche « Ajouter au panier » (réservé aux utilisateurs connectés).
export default function ProduitCard({ produit, connecte = false, isFavoris = false }) {
    const lien = `/catalogue/${produit.id}`;
    const puissance = produit.categories?.[0]?.name;
    const indisponible = produit.stock_status === "outofstock";

    const clePuissance = puissance
        ?.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
    const couleurBadge = couleurs_puissance[clePuissance] || "var(--blanc)";

    return (
        <article className="carte-produit aura-bordure">
            {puissance && <span className="carte-badge" style={{ "--couleur-badge": couleurBadge }}>{puissance}</span>}

            {/* Présentation : modèle 3D du produit, sinon placeholder */}
            {produit.modele3d ? (
                <Apercu3D url={produit.modele3d} nom={produit.name} />
            ) : (
                <div className="apercu3d apercu3d-vide">
                    <span>Aperçu 3D bientôt disponible</span>
                </div>
            )}

            <h2 className="carte-nom">
                {produit.name}
                <LienProduit
                    href={lien}
                    idProduit={produit.id}
                    modele3d={produit.modele3d}
                    className="carte-lien"
                    aria-label={produit.name}
                />
            </h2>

            <div className="carte-ligne">
                <span className="carte-prix">
                    {formatPrix(produit.price) ?? "Prix non renseigné"}
                </span>
                <Etoiles note={produit.average_rating} nombreAvis={produit.rating_count} />
            </div>

            {indisponible ? <p className="carte-indisponible">Indisponible</p> : null}

            <BoutonPanier idProduit={produit.id} indisponible={indisponible} />
            {/* {connecte ? <BoutonFavoris idProduit={produit.id} isFavoris={isFavoris} /> : null} */}

            <BoutonFavoris idProduit={produit.id} isFavoris={isFavoris} connecte={connecte} />
        </article>
    );
}
