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
        return <p>Entrez votre adresse pour voir les options de livraison.</p>;
    }

    const choisir = (rateId) => {
        demarrer(async () => {
            const resultat = await choisirLivraison(livraison.packageId, rateId);
            setErreur(resultat?.erreur ?? null);
        });
    };

    return (
        <fieldset disabled={enCours}>
            <legend>Mode de livraison</legend>
            {livraison.options.map((option) => (
                <label key={option.id}>
                    <input
                        name="methode"
                        type="radio"
                        value={option.id}
                        checked={option.choisie}
                        onChange={() => choisir(option.id)}
                    />
                    {option.nom} : {option.prix}
                </label>
            ))}
            {erreur ? <p role="alert">{erreur}</p> : null}
        </fieldset>
    );
}
