'use client';

// Boutons - / + d'une ligne du panier : modifient la quantité dans WooCommerce.
// changerQuantite revalide la page, qui se réaffiche avec la nouvelle quantité et le nouveau total.

// React
import { useState, useTransition, useEffect } from 'react';

// bdd
import { changerQuantite } from '@/bdd/panier/actions';


export default function QuantitePanier({ cle, quantite, stock = 4 }) {
    const [enCours, demarrer] = useTransition();
    const [erreur, setErreur] = useState(null);

    const [newQuantite, setNewQuantite] = useState(quantite)

    // console.log(quantite)

    const changer = (n) => {
        setErreur(null);
        demarrer(async () => {
            const resultat = await changerQuantite(cle, n);
            if (resultat?.erreur) setErreur(resultat.erreur);
        });
    };

    useEffect(() => {
        if(newQuantite === quantite){
            return;
        }
        const timeout = setTimeout(() => {
            changer(newQuantite);
        }, 700)

        return () => clearTimeout(timeout);
    }, [newQuantite])

    return (
        <div className="quantitePanier">
            <button
                type="submit"
                // onClick={() => changer(quantite - 1)}
                onClick={() => setNewQuantite(newQuantite > 1 ? newQuantite - 1 : newQuantite)}
                disabled={enCours || quantite <= 1}
                aria-label="Diminuer la quantité"
            >
                -
            </button>
            <output aria-live="polite"> {newQuantite} </output>
            <button
                type="button"
                // onClick={() => changer(quantite + 1)}
                onClick={() => setNewQuantite(newQuantite < stock ? newQuantite + 1 : newQuantite)}
                disabled={enCours || quantite >= stock}
                aria-label="Augmenter la quantité"
            >
                +
            </button>

            {erreur ? <p role="alert">{erreur}</p> : null}
        </div>
    );
}
