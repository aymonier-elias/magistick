"use client";

// Formulaire d'adresse pour passer commande.
// Pas besoin d'envoyer le panier : le serveur le retrouve grâce au cookie
// panier_token, et WooCommerce recalcule lui-même les prix.

// React
import { useActionState } from "react";

// bdd
import { updateProfil } from "@/bdd/auth/profile";

// Composants
import { BoutonPrincipal, Champ } from "@/components/form/Champ";


export default function FormProfile({user}) {
    // passerCommande est une Server Action ('use server') : le navigateur
    // ne reçoit qu'une référence pour l'appeler, jamais son code ni les clés.
    const [etat, action, enCours] = useActionState(updateProfil, null);

    return (
        <form action={action}>
            {etat?.erreur ? <p role="alert">{etat.erreur}</p> : null}

            <Champ label="Prénom" name="prenom" autoComplete="given-name" placeholder={user.first_name}/>
            <Champ label="Nom" name="nom" autoComplete="family-name" placeholder={user.last_name}/>
            <Champ label="E-Mail" name="email" type="email" placeholder={user.email}/>

            <BoutonPrincipal disabled={enCours}>
                {enCours ? "Mise à jour..." : "Mettre a jour"}
            </BoutonPrincipal>
        </form>
    );
}
