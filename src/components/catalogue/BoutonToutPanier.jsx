"use client";

// Bouton « Ajouter au panier » des cartes du catalogue : ajoute 1 exemplaire,
// sans passer par la fiche produit.

// React
import { useActionState } from 'react';

// bdd
import { ajouterToutPanier } from '@/bdd/panier/actions';


export default function BoutonToutPanier({ ids, prixTotal }) {
    // useActionState appelle (etatPrecedent, formData) : on ajoute 1 exemplaire
    const [etat, action, enCours] = useActionState(() => ajouterToutPanier(ids), null);

    return (
        <form action={action} className="carte-panier">
            <button type="submit" className="carte-bouton-panier" disabled={enCours}>
                {enCours ? 'Ajout...' : 'Ajouter au panier. Prix : ' + prixTotal}
            </button>

            {etat?.erreur ? <p role="alert" className="carte-panier-message">{etat.erreur}</p> : null}
            {etat?.panier ? <p role="status" className="carte-panier-message">Ajouté au panier !</p> : null}
        </form>
    );
}
