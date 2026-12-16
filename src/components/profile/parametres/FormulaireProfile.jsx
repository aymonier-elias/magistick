"use client";

// Formulaire de modification du profil : compte (prénom, nom, email) et
// coordonnées (téléphone, adresse).
// Les champs sont pré-remplis avec les valeurs actuelles ; un champ vidé
// n'est pas envoyé et garde sa valeur enregistrée (voir updateProfil).

// React
import { useActionState } from "react";

// bdd
import { updateProfil } from "@/bdd/auth/profile";

// Composants
import { BoutonPrincipal, Champ, ChampTelephone } from "@/components/form/Champ";


export default function FormulaireProfile({ client }) {
    // updateProfil est une Server Action : elle modifie toujours le client
    // de la session, jamais un ID venant du formulaire.
    const [etat, action, enCours] = useActionState(updateProfil, null);
    const { billing } = client;

    return (
        <form action={action} className="profil-formulaire">
            <div className="profil-formulaire-ligne">
                <Champ label="Prénom" name="prenom" autoComplete="given-name" defaultValue={client.first_name} maxLength="50" />
                <Champ label="Nom" name="nom" autoComplete="family-name" defaultValue={client.last_name} maxLength="100" />
            </div>
            <Champ label="E-Mail" name="email" type="email" autoComplete="email" defaultValue={client.email} maxLength="254" />
            <ChampTelephone name="telephone" defaultValue={billing.phone} />
            <Champ label="Adresse" name="adresse" autoComplete="address-line1" defaultValue={billing.address_1} maxLength="200" />
            <div className="profil-formulaire-ligne">
                <Champ label="Code postal" name="codePostal" autoComplete="postal-code" defaultValue={billing.postcode} maxLength="12" />
                <Champ label="Ville" name="ville" autoComplete="address-level2" defaultValue={billing.city} maxLength="85" />
            </div>

            {etat?.erreur ? <p role="alert">{etat.erreur}</p> : null}
            {etat?.message ? <p role="status">{etat.message}</p> : null}

            <BoutonPrincipal disabled={enCours}>
                {enCours ? "Mise à jour..." : "Mettre à jour"}
            </BoutonPrincipal>
        </form>
    );
}
