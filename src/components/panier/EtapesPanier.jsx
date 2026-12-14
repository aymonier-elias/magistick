import { Fragment } from "react";
import "@/css/panier/etapesPanier.css";

// étapes s'affichant au dessus de la page panier et qui suit l'utilisateur dans le tunnel d'achat
const ETAPES = [
    { numero: 1, libelle: "Panier" },
    { numero: 2, libelle: "Livraison" },
    { numero: 3, libelle: "Paiement" },
    { numero: 4, libelle: "Validation" },
];

export default function EtapesPanier({ etapeActive = 1 }) {
    return (
        <nav className="etapes-commande" aria-label="Étapes de la commande">
            <ol className="etapes-liste">
                {ETAPES.map((etape, index) => {
                    const estActive = etape.numero === etapeActive;
                    const estPassee = etape.numero < etapeActive;

                    return (
                        <Fragment key={etape.numero}>
                            <li
                                className={`etape-item ${estActive ? "active" : ""} ${estPassee ? "passee" : ""}`}
                                aria-current={estActive ? "step" : undefined}
                            >
                                <span className="etape-numero">
                                    {estPassee ? "✓" : etape.numero}
                                </span>
                                <span className="etape-libelle">{etape.libelle}</span>
                            </li>

                            {index < ETAPES.length - 1 && (
                                <li
                                    className={`etape-trait ${estPassee ? "actif" : ""}`}
                                    aria-hidden="true"
                                />
                            )}
                        </Fragment>
                    );
                })}
            </ol>
        </nav>
    );
}