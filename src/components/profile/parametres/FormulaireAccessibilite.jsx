"use client";

// Préférences d'accessibilité : une case par option (voir bdd/accessibilite).
// options : [{ cle, libelle, aide, active }]

import { useActionState } from "react";
import { enregistrerAccessibilite } from "@/bdd/accessibilite/actions";
import { BoutonPrincipal } from "@/components/form/Champ";

export default function FormulaireAccessibilite({ options }) {
    const [etat, action, enCours] = useActionState(enregistrerAccessibilite, null);

    return (
        <form action={action} className="profil-formulaire">
            <ul className="profil-options">
                {options.map((option) => (
                    <li key={option.cle}>
                        <label className="profil-option">
                            <input type="checkbox" name={option.cle} defaultChecked={option.active} />
                            <span className="profil-option-interrupteur" aria-hidden="true" />
                            <span className="profil-option-texte">
                                <strong>{option.libelle}</strong>
                                <span>{option.aide}</span>
                            </span>
                        </label>
                    </li>
                ))}
            </ul>

            {etat?.message ? <p role="status">{etat.message}</p> : null}

            <BoutonPrincipal disabled={enCours}>
                {enCours ? "Enregistrement..." : "Enregistrer mes préférences"}
            </BoutonPrincipal>
        </form>
    );
}
