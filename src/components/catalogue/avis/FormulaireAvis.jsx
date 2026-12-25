"use client";

// Formulaire d'avis d'un produit (réservé aux utilisateurs connectés : la page
// ne l'affiche que pour eux). Le nom et l'email sont ajoutés côté serveur.

// React
import { useActionState, useState } from "react";
import { MessageSquarePlus } from "lucide-react";

// bdd
import { ajoutAvis } from "@/bdd/avis/actions";

// Composants
import { BoutonPrincipal, Champ } from "@/components/form/Champ";

const NOTES = [1, 2, 3, 4, 5];

const LIBELLES_NOTE = {
    1: "Mauvais",
    2: "Passable",
    3: "Moyen",
    4: "Bon",
    5: "Excellent",
};

export default function FormulaireAvis({ idProduit }) {
    // bind : l'action reçoit l'ID du produit en premier argument
    const [etat, action, enCours] = useActionState(ajoutAvis.bind(null, idProduit), null);
    const [note, setNote] = useState(5);
    const [survol, setSurvol] = useState(null);

    const noteAffichee = survol ?? note;

    return (
        <form action={action}>
            <h3>Donner mon avis</h3>

            <Champ label="Commentaire" name="comment" autoComplete="off" required />

            <fieldset className="avis-note-groupe">
                <legend>
                    Note <span className="requis" aria-hidden="true">*</span>
                </legend>

                <div className="avis-note-ligne">
                    <div
                        className="avis-note-cases"
                        onMouseLeave={() => setSurvol(null)}
                    >
                        {NOTES.map((valeur) => (
                            <label
                                key={valeur}
                                className={`avis-note-case${note === valeur ? " active" : ""}`}
                                onMouseEnter={() => setSurvol(valeur)}
                            >
                                <input
                                    type="radio"
                                    name="rating"
                                    value={valeur}
                                    checked={note === valeur}
                                    onChange={() => setNote(valeur)}
                                    aria-label={`${valeur} sur 5 : ${LIBELLES_NOTE[valeur]}`}
                                    required
                                />
                                <span>{valeur}</span>
                            </label>
                        ))}
                    </div>

                    <span className="avis-note-libelle">
                        {LIBELLES_NOTE[noteAffichee]}
                    </span>
                </div>
            </fieldset>

            {etat?.erreur ? <p role="alert">{etat.erreur}</p> : null}
            {etat?.message ? <p role="status">{etat.message}</p> : null}

            <BoutonPrincipal disabled={enCours}>
                <MessageSquarePlus size={18} strokeWidth={2} aria-hidden="true" />
                {enCours ? "Envoi de votre avis..." : "Donner mon avis"}
            </BoutonPrincipal>
        </form>
    );
}