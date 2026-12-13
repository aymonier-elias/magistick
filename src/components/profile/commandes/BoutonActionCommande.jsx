"use client";

// Bouton d'une action sur une commande (annuler, commander à nouveau).
// action : Server Action déjà liée à la commande (action.bind(null, id)).
// confirmation : si fourni, demande confirmation avant d'envoyer.

import { useActionState } from "react";

export default function BoutonActionCommande({ action, children, confirmation, danger = false, enCoursTexte = "Patientez..." }) {
    const [etat, envoyer, enCours] = useActionState(action, null);

    // Annule l'envoi si l'utilisateur refuse la confirmation
    const confirmer = (e) => {
        if (confirmation && !window.confirm(confirmation)) e.preventDefault();
    };

    return (
        <form action={envoyer} onSubmit={confirmer} className="profil-action">
            <button
                type="submit"
                className={`profil-bouton ${danger ? "profil-bouton-danger" : "profil-bouton-secondaire"}`}
                disabled={enCours}
            >
                {enCours ? enCoursTexte : children}
            </button>

            {etat?.erreur ? <p role="alert">{etat.erreur}</p> : null}
            {etat?.message ? <p role="status">{etat.message}</p> : null}
        </form>
    );
}
