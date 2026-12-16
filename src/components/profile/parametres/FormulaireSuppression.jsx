"use client";

// Suppression du compte : replié par défaut, il faut recopier « SUPPRIMER »
// et donner son mot de passe (vérifiés côté serveur).

import { useActionState } from "react";
import { supprimerCompte } from "@/bdd/auth/profile";
import { Champ, ChampMotDePasse } from "@/components/form/Champ";

export default function FormulaireSuppression() {
    const [etat, action, enCours] = useActionState(supprimerCompte, null);

    return (
        <details className="profil-suppression">
            <summary className="profil-bouton profil-bouton-danger">Supprimer mon compte</summary>

            <form action={action} className="profil-formulaire">
                <Champ label="Recopiez SUPPRIMER pour confirmer" name="confirmation" autoComplete="off" placeholder="SUPPRIMER" required maxLength="16" />
                <ChampMotDePasse label="Mot de passe" name="mdp" autoComplete="current-password" required />

                {etat?.erreur ? <p role="alert">{etat.erreur}</p> : null}

                <button type="submit" className="profil-bouton profil-bouton-danger" disabled={enCours}>
                    {enCours ? "Suppression..." : "Supprimer définitivement"}
                </button>
            </form>
        </details>
    );
}
