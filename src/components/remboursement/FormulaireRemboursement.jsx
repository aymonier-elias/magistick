"use client";

// Formulaire de contact : envoyé à Contact Form 7 (WordPress) par la Server
// Action envoyerContact, et enregistré par Flamingo dans l'admin.
// utilisateur : client connecté ({ first_name, last_name, email }) pour pré-remplir, ou null.

// React
import { useActionState } from "react";
import { Send } from "lucide-react";

// bdd
import { envoyerRemboursement } from "@/bdd/remboursement/actions";

export default function FormulaireRemboursement({ utilisateur }) {
    const [etat, action, enCours] = useActionState(envoyerRemboursement, null);

    // Valeur de départ d'un champ : ce qui avait été tapé (après une erreur),
    // sinon les infos du client connecté. React vide le formulaire après chaque
    // envoi et le remet à ces valeurs.
    const initiale = (nom, parDefaut = "") => etat?.valeurs?.[nom] ?? parDefaut;
    const erreur = (nom) => etat?.champs?.[nom];

    // Props communes : message d'erreur relié au champ pour les lecteurs d'écran
    const aria = (nom) => (erreur(nom)
        ? { "aria-invalid": true, "aria-describedby": `contact-erreur-${nom}` }
        : {});

    const messageChamp = (nom) => (erreur(nom)
        ? <span id={`contact-erreur-${nom}`} className="contact-erreur">{erreur(nom)}</span>
        : null);

        console.log(utilisateur)

    return (
        <form className="formulaireContact aura-bordure" action={action}>
            <div className="nomPrenom">
                <label>Votre prénom
                    <input type="text" name="prenom" autoComplete="given-name" placeholder="Votre prénom"
                        defaultValue={initiale("prenom", utilisateur?.first_name)} required {...aria("prenom")} maxLength="50" />
                    {messageChamp("prenom")}
                </label>

                <label>Votre nom
                    <input type="text" name="nom" autoComplete="family-name" placeholder="Votre nom"
                        defaultValue={initiale("nom", utilisateur?.last_name)} required {...aria("nom")} maxLength="100" />
                    {messageChamp("nom")}
                </label>
            </div>

            <label>Votre Email
                <div>{ utilisateur.email } <span>(Veuillez </span></div>
                <input type="email" name="email" autoComplete="email" placeholder="Votre email"
                    defaultValue={initiale("email", utilisateur?.email)} required {...aria("email")} maxLength="254" />
                {messageChamp("email")}
            </label>

            <label>Sujet
                <input type="text" name="sujet" autoComplete="off" placeholder="Sujet de votre demande"
                    defaultValue={initiale("sujet")} required {...aria("sujet")} maxLength="150" />
                {messageChamp("sujet")}
            </label>

            <label>Description
                <textarea name="description" placeholder="Décrivez votre demande"
                    defaultValue={initiale("description")} required {...aria("description")} maxLength="1000" />
                {messageChamp("description")}
            </label>

            {/* Champ piège anti-spam : caché aux humains, les robots le remplissent */}
            <div className="contact-piege" aria-hidden="true">
                <label>Ne pas remplir
                    <input type="text" name="site_web" tabIndex={-1} autoComplete="off" />
                </label>
            </div>

            {etat?.erreur ? <p className="contact-message contact-message-erreur" role="alert">{etat.erreur}</p> : null}
            {etat?.message ? <p className="contact-message contact-message-succes" role="status">{etat.message}</p> : null}

            <button type="submit" disabled={enCours}>
                {enCours ? "Envoi..." : "Envoyer le message"}
                <Send size={22} strokeWidth={2} aria-hidden="true" />
            </button>
        </form>
    );
}
