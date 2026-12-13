"use client";

// Changement de mot de passe (l'actuel est vérifié côté serveur).

import { useActionState } from "react";
import { changerMotDePasse } from "@/bdd/auth/profile";
import { BoutonPrincipal, ChampMotDePasse } from "@/components/form/Champ";

export default function FormulaireMotDePasse() {
    const [etat, action, enCours] = useActionState(changerMotDePasse, null);

    return (
        // key : vide les champs après un changement réussi
        <form action={action} className="profil-formulaire" key={etat?.message ?? "formulaire"}>
            <ChampMotDePasse label="Mot de passe actuel" name="actuel" autoComplete="current-password" required />
            <ChampMotDePasse label="Nouveau mot de passe (8 caractères min.)" name="nouveau" autoComplete="new-password" required />
            <ChampMotDePasse label="Confirmer le nouveau mot de passe" name="confirmation" autoComplete="new-password" required />

            {etat?.erreur ? <p role="alert">{etat.erreur}</p> : null}
            {etat?.message ? <p role="status">{etat.message}</p> : null}

            <BoutonPrincipal disabled={enCours}>
                {enCours ? "Modification..." : "Changer le mot de passe"}
            </BoutonPrincipal>
        </form>
    );
}
