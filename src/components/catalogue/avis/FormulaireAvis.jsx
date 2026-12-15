"use client";

// Formulaire d'avis d'un produit (réservé aux utilisateurs connectés : la page
// ne l'affiche que pour eux). Le nom et l'email sont ajoutés côté serveur.

// React
import { useActionState } from "react";

// bdd
import { ajoutAvis } from "@/bdd/avis/actions";

// Composants
import { BoutonPrincipal, Champ } from "@/components/form/Champ";


export default function FormulaireAvis({ idProduit }) {
    // bind : l'action reçoit l'ID du produit en premier argument
    const [etat, action, enCours] = useActionState(ajoutAvis.bind(null, idProduit), null);

    return (
        <form action={action}>
            <h3>Donner mon avis</h3>

            <Champ label="Commentaire" name="comment" autoComplete="off" required />
            <label>
                Note (1 à 5) *
                <input type="number" name="rating" min={1} max={5} defaultValue={5} required />
            </label>

            {etat?.erreur ? <p role="alert">{etat.erreur}</p> : null}
            {etat?.message ? <p role="status">{etat.message}</p> : null}

            <BoutonPrincipal disabled={enCours}>
                {enCours ? "Envoi de votre avis..." : "Donner mon avis"}
            </BoutonPrincipal>
        </form>
    );
}
