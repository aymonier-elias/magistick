"use client";

// Formulaire d'adresse pour passer commande.
// Pas besoin d'envoyer le panier : le serveur le retrouve grâce au cookie
// panier_token, et WooCommerce recalcule lui-même les prix.

// React
import { useActionState } from "react";

// bdd
import { passerCommande } from "@/bdd/panier/actions";

// Composants
import { BoutonPrincipal, Champ } from "@/components/form/Champ";


export default function FormulaireCommande() {
    // passerCommande est une Server Action ('use server') : le navigateur
    // ne reçoit qu'une référence pour l'appeler, jamais son code ni les clés.
    const [etat, action, enCours] = useActionState(passerCommande, null);

    return (
        <form action={action}>
            {etat?.erreur ? <p role="alert">{etat.erreur}</p> : null}

            <Champ label="E-Mail" name="email" type="email" required />

            <h3>Adresse</h3>
            <Champ label="Nom" name="nom" autoComplete="family-name" required />
            <Champ label="Prénom" name="prenom" autoComplete="given-name" required />
            <Champ label="Adresse" name="adresse" autoComplete="address-line1" required />
            <Champ label="Complément" name="complement" autoComplete="address-line2" />
            <Champ label="Code Postal" name="codePostal" autoComplete="postal-code" required />
            <Champ label="Ville" name="ville" autoComplete="address-level2" required />
            <Champ label="Téléphone" name="telephone" type="tel" autoComplete="tel" required />
            {/* Pays : FR par défaut dans passerCommande (WooCommerce attend un code ISO) */}

            <BoutonPrincipal disabled={enCours}>
                {enCours ? "Passage de la commande..." : "Passer commande"}
            </BoutonPrincipal>
        </form>
    );
}
