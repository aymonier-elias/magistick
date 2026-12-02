"use client";

// Bouton « Ajouter au panier » des cartes du catalogue : ajoute 1 exemplaire,
// sans passer par la fiche produit.

import { useActionState } from 'react';
import { ajouterFavoris, retirerFavoris } from '@/bdd/favoris/actions';

export default function BoutonFavoris({ idProduit, isFavoris }) {
    // useActionState appelle (etatPrecedent, formData) : on ajoute 1 exemplaire
    const [etat, action, enCours] = useActionState(() => isFavoris ? retirerFavoris(idProduit) : ajouterFavoris(idProduit), null);

    return (
        <form action={action} className="carte-panier">
            <button type="submit" className="carte-bouton-panier" disabled={enCours}>
                {isFavoris ? 'Retirer des Favoris' : enCours ? 'Ajout...' : 'Ajouter au Favoris <3'}
            </button>

            {etat?.erreur ? <p role="alert" className="carte-panier-message">{etat.erreur}</p> : null}
        </form>
    );
}
