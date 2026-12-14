"use client";

// Bouton « Ajouter au panier » des cartes du catalogue : ajoute 1 exemplaire,
// sans passer par la fiche produit.

// React
import { useActionState, useOptimistic } from 'react';
import { Heart } from "lucide-react";

// bdd
import { ajouterFavoris, retirerFavoris } from '@/bdd/favoris/actions';

// Style
import '@/css/catalogue/catalogue.css';


export default function BoutonFavoris({ idProduit, isFavoris, connecte }) {
    const [favoriOptimiste, setFavoriOptimiste] = useOptimistic(isFavoris);

    const [etat, action, enCours] = useActionState(async () => {
        const nouveauFavori = !favoriOptimiste;
        setFavoriOptimiste(nouveauFavori);
        return isFavoris ? await retirerFavoris(idProduit) : await ajouterFavoris(idProduit);
    }, null);

    return (
        <>
            {connecte ? (
                <form action={action} className="carte-favori">
                    <button type="submit" className={`carte-bouton-favori ${favoriOptimiste ? "actif" : ""} ${enCours ? "chargement" : ""}`}
                        disabled={enCours} aria-label={favoriOptimiste ? "Retirer des favoris" : "Ajouter aux favoris"}>
                        <Heart size={20} className="icone-coeur" fill={favoriOptimiste ? 'var(--rose)' : 'none'} color='var(--rose)' />
                    </button>

                    {etat?.erreur ? <p role="alert" className="carte-panier-message">{etat.erreur}</p> : null}
                </form>
            ) : (
                <div className="carte-favori">
                    <a href='/connexion' className={`carte-bouton-favori ${favoriOptimiste ? "actif" : ""} ${enCours ? "chargement" : ""}`}
                        disabled={enCours} aria-label={favoriOptimiste ? "Retirer des favoris" : "Ajouter aux favoris"}>
                        <Heart size={20} className="icone-coeur" fill={favoriOptimiste ? 'var(--rose)' : 'none'} color='var(--rose)' />
                    </a>
                </div>
            )}
        </>
    )
}