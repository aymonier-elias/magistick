"use client";

// Bouton « Tout ajouter au panier » de la page favoris : ajoute 1 exemplaire
// de chaque produit en favori.

// React
import { useActionState } from 'react';

// bdd
import { ajouterToutPanier } from '@/bdd/panier/actions';

export default function BoutonToutPanier({ ids }) {
    // useActionState appelle (etatPrecedent, formData) : on ajoute 1 exemplaire
    const [etat, action, enCours] = useActionState(() => ajouterToutPanier(ids), null);

    return (
        <form action={action} className="carte-panier">
            <button type="submit" className="carte-bouton-panier" disabled={enCours}>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M6 2L3 6v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V6l-3-4H6zM3.8 6h16.4M16 10a4 4 0 1 1-8 0" />
                </svg>
                {enCours ? 'Ajout...' : 'Tout ajouter au panier'}
            </button>

            {etat?.erreur ? <p role="alert" className="carte-panier-message">{etat.erreur}</p> : null}
            {etat?.panier ? <p role="status" className="carte-panier-message">Ajouté au panier !</p> : null}
        </form>
    );
}