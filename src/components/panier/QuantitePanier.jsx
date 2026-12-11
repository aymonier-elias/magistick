'use client';

// Boutons - / + d'une ligne du panier : modifient la quantité dans WooCommerce.
// changerQuantite revalide la page, qui se réaffiche avec la nouvelle quantité et le nouveau total.

// React
import { useState, useTransition } from 'react';

// bdd
import { changerQuantite } from '@/bdd/panier/actions';


export default function QuantitePanier({ cle, quantite }) {
    const [enCours, demarrer] = useTransition();
    const [erreur, setErreur] = useState(null);

    const changer = (n) => {
        setErreur(null);
        demarrer(async () => {
            const resultat = await changerQuantite(cle, n);
            if (resultat?.erreur) setErreur(resultat.erreur);
        });
    };

    return (
        <div className="quantitePanier">
            <button
                type="submit"
                onClick={() => changer(quantite - 1)}
                disabled={enCours || quantite <= 1}
                aria-label="Diminuer la quantité"
            >
                -
            </button>
            <output aria-live="polite"> {quantite} </output>
            <button
                type="button"
                onClick={() => changer(quantite + 1)}
                disabled={enCours || quantite >= 99}
                aria-label="Augmenter la quantité"
            >
                +
            </button>

            {erreur ? <p role="alert">{erreur}</p> : null}
        </div>
    );
}
