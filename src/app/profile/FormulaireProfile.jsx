"use client";

// Formulaire de modification du profil (prénom, nom, email).
// Les champs sont pré-remplis avec les valeurs actuelles ; un champ vidé
// n'est pas envoyé et garde sa valeur enregistrée (voir updateProfil).

// React
import { useActionState } from "react";

// bdd
import { updateProfil } from "@/bdd/auth/profile";

// Composants
import { BoutonPrincipal, Champ } from "@/components/form/Champ";


export default function FormulaireProfile({ user }) {
    // updateProfil est une Server Action : elle modifie toujours le client
    // de la session, jamais un ID venant du formulaire.
    const [etat, action, enCours] = useActionState(updateProfil, null);

    return (
        <form action={action}>
            <Champ label="Prénom" name="prenom" autoComplete="given-name" defaultValue={user.first_name} />
            <Champ label="Nom" name="nom" autoComplete="family-name" defaultValue={user.last_name} />
            <Champ label="E-Mail" name="email" type="email" defaultValue={user.email} />

            {etat?.erreur ? <p role="alert">{etat.erreur}</p> : null}
            {etat?.message ? <p role="status">{etat.message}</p> : null}

            <BoutonPrincipal disabled={enCours}>
                {enCours ? "Mise à jour..." : "Mettre à jour"}
            </BoutonPrincipal>
        </form>
    );
}
