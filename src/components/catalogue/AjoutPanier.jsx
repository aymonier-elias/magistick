"use client";

// Prix, sélecteur de quantité (- / +) et bouton « Ajouter au panier » d'une
// fiche produit. Le prix affiché suit la quantité choisie.
//
// stock : quantité disponible, ou null si illimitée (stock non suivi par
//         WooCommerce, ou précommandes acceptées).
// children : éléments ajoutés à côté du formulaire (ex. lien « Personnaliser »).

// React
import { useActionState, useState } from 'react';

// bdd
import { ajouterAuPanier } from '@/bdd/panier/actions';

// Utils
import { formatPrix } from '@/utils/format';


const QUANTITE_MAX = 99; // même limite que la Server Action

export default function AjoutPanier({ idProduit, indisponible = false, stock = null, prix = 0, children }) {
    // Limite : le stock s'il est suivi, sinon 99 (et jamais plus de 99)
    const max = stock === null ? QUANTITE_MAX : Math.max(1, Math.min(stock, QUANTITE_MAX));
    const [quantite, setQuantite] = useState(1);

    // useActionState appelle (etatPrecedent, formData) : on transmet l'id
    // du produit et le formulaire à ajouterAuPanier(id, formData).
    const [etat, action, enCours] = useActionState(
        (_etatPrecedent, formData) => ajouterAuPanier(idProduit, formData),
        null
    );

    return (
        <>
            {/* Prix total pour la quantité choisie (+ prix unitaire au-delà d'un exemplaire) */}
            <p className="produit-prix">
                Prix : {formatPrix(prix * quantite) ?? 'Prix non renseigné'}
                {quantite > 1 ? (
                    <span className="produit-prix-unite"> ({formatPrix(prix)} / unité)</span>
                ) : null}
            </p>

            <div className="produit-action">
                <form action={action}>
                    <div>
                        <button
                            type="button"
                            onClick={() => setQuantite((q) => Math.max(1, q - 1))}
                            disabled={quantite <= 1}
                            aria-label="Diminuer la quantité"
                        >
                            -
                        </button>
                        <output aria-live="polite"> {quantite} </output>
                        <button
                            type="button"
                            onClick={() => setQuantite((q) => Math.min(max, q + 1))}
                            disabled={quantite >= max}
                            aria-label="Augmenter la quantité"
                        >
                            +
                        </button>
                    </div>

                    {/* Valeur envoyée à la Server Action */}
                    <input type="hidden" name="quantite" value={quantite} />

                    <button type="submit" disabled={indisponible || enCours}>
                        {indisponible ? 'Indisponible' : enCours ? 'Ajout...' : 'Ajouter au panier'}
                    </button>
                </form>

                {children}
            </div>

            {/* Stock atteint : on prévient pourquoi « + » est bloqué */}
            {stock !== null && !indisponible && quantite >= max ? (
                <p className="produit-stock-max">Plus que {stock} en stock</p>
            ) : null}

            {etat?.erreur ? <p role="alert">{etat.erreur}</p> : null}
            {etat?.panier ? <p role="status">Ajouté au panier !</p> : null}
        </>
    );
}
