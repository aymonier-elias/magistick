"use client"

// Options de livraison calculées par WooCommerce pour le panier (panier.livraison).
// Choisir une option l'enregistre dans le panier : la page se rafraîchit avec le nouveau total.

// React
import { useState, useTransition } from "react";

// bdd
import { choisirLivraison } from "@/bdd/panier/actions";


export default function ShippingZoneRadio({ livraison }) {
    const [erreur, setErreur] = useState(null);
    const [enCours, demarrer] = useTransition();

    if (!livraison?.options.length) {
        return (
            <fieldset className="commande-carte">
                <legend className="commande-carte-titre">
                    <span className="commande-numero">03</span>
                    Mode de livraison
                </legend>
                <p className="commande-info-livraison">
                    Entrez votre adresse pour voir les options de livraison.
                </p>
            </fieldset>
        );
    }

    // const choisir = (rateId) => {
    //     demarrer(async () => {
    //         const resultat = await choisirLivraison(livraison.packageId, rateId);
    //         setErreur(resultat?.erreur ?? null);
    //     });
    // };

    return (
        <fieldset className="commande-carte aura-bordure" disabled={enCours}>
            <legend className="commande-carte-titre">
                <span className="commande-numero">03</span>
                Mode de livraison
            </legend>

            <div className="livraison-options">
                {livraison.options.map((option) => (
                    <label
                        key={option.id}
                        className={`livraison-option ${option.choisie ? "active" : ""}`}
                    >
                        <span className="livraison-option-infos">
                            <input
                                name="methode"
                                type="radio"
                                value={option.id}
                                checked={option.choisie}
                                onChange={() => choisir(option.id)}
                            />
                            <span className="livraison-option-titre">{option.nom}</span>
                        </span>
                        <span className="livraison-option-prix">{option.prix}</span>
                    </label>
                ))}
            </div>

            {erreur ? <p className="commande-alerte" role="alert">{erreur}</p> : null}
        </fieldset>
    );
}
