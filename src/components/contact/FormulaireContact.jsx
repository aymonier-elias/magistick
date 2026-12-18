"use client";

// Formulaire de contact : envoyé à Contact Form 7 (WordPress) par la Server
// Action envoyerContact, et enregistré par Flamingo dans l'admin.
// utilisateur : client connecté ({ first_name, last_name, email }) pour pré-remplir, ou null.
//
// Le formulaire est une lettre qui sort d'une enveloppe (css/contact/enveloppe.css).
// À l'envoi, la lettre glisse dedans, l'enveloppe se ferme puis s'envole.
// Si le serveur refuse le message, la lettre ressort avec ce qui avait été tapé.

// React
import { useActionState, useState } from "react";
import { Play, Send } from "lucide-react";

// Composants
import Logo from "@/components/svg/Logo";

// bdd
import { envoyerContact } from "@/bdd/contact/actions";

// Style
import "@/css/contact/enveloppe.css";

// Place l'enveloppe en bas de l'écran : on voit tout son envol, puis le message de confirmation
const montrer = (element) => {
    const attente = setTimeout(() => element.scrollIntoView({ block: "end", behavior: "smooth" }), 100);
    return () => clearTimeout(attente);
};

export default function FormulaireContact({ utilisateur = null }) {
    const [etat, action, enCours] = useActionState(envoyerContact, null);

    // Enveloppe fermée après un envoi réussi, jusqu'au clic sur « Écrire une autre lettre »
    const [etatVu, setEtatVu] = useState(null);
    const [apercu, setApercu] = useState(false); // bouton de test « Voir l'animation »
    const [retour, setRetour] = useState(false); // l'enveloppe revient après son envol
    const envoyee = apercu || (Boolean(etat?.message) && etatVu !== etat);
    const classes = ["enveloppe", enCours && "enveloppe-encours", envoyee && "enveloppe-envoyee",
        retour && !envoyee && "enveloppe-retour"].filter(Boolean).join(" ");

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

    return (
        <form className={classes} action={action}>
            <div className="enveloppe-objet">
                {/* Dos de l'enveloppe et rabat ouvert, derrière la lettre */}
                <svg className="enveloppe-rabat-ouvert" viewBox="0 0 800 400" preserveAspectRatio="none" aria-hidden="true">
                        <defs>
                            {/* Lumière des plis */}
                            <linearGradient id="env-gauche"><stop offset="0" stopColor="#33248a" /><stop offset=".5" stopColor="#1a1250" /></linearGradient>
                            <linearGradient id="env-droite"><stop offset=".5" stopColor="#160f47" /><stop offset="1" stopColor="#2b1d78" /></linearGradient>
                            <linearGradient id="env-bas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a36ab" /><stop offset=".35" stopColor="#35258a" /><stop offset="1" stopColor="#221766" /></linearGradient>
                            <linearGradient id="env-haut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#281b74" /><stop offset="1" stopColor="#4d39b0" /></linearGradient>
                            {/* Doublure : petites étoiles roses */}
                            <pattern id="env-doublure" width="34" height="34" patternUnits="userSpaceOnUse">
                                <rect width="34" height="34" fill="#150d42" />
                                <path d="M9 2Q10 8 16 9Q10 10 9 16Q8 10 2 9Q8 8 9 2ZM26 19Q27 25 33 26Q27 27 26 33Q25 27 19 26Q25 25 26 19Z" />
                            </pattern>
                        </defs>
                    <path d="M4 400V386Q4 378 10 372L370 24Q400 -6 430 24L790 372Q796 378 796 386V400" />
                </svg>
                <span className="enveloppe-dos" aria-hidden="true" />

                <div className="enveloppe-zone">
                    <div className="lettre aura-bordure" inert={envoyee}>
                        <label>
                            <span>Votre prénom <span className="requis" aria-hidden="true">*</span></span>
                            <input type="text" name="prenom" autoComplete="given-name" placeholder="Votre prénom"
                                defaultValue={initiale("prenom", utilisateur?.first_name)} required {...aria("prenom")} maxLength="50" />
                            {messageChamp("prenom")}
                        </label>

                        <label>
                            <span>Votre nom <span className="requis" aria-hidden="true">*</span></span>
                            <input type="text" name="nom" autoComplete="family-name" placeholder="Votre nom"
                                defaultValue={initiale("nom", utilisateur?.last_name)} required {...aria("nom")} maxLength="100" />
                            {messageChamp("nom")}
                        </label>

                        <label className="lettre-large">
                            <span>Votre email <span className="requis" aria-hidden="true">*</span></span>
                            <input type="email" name="email" autoComplete="email" placeholder="Votre email"
                                defaultValue={initiale("email", utilisateur?.email)} required {...aria("email")} maxLength="254" />
                            {messageChamp("email")}
                        </label>

                        <label className="lettre-large">
                            <span>Sujet <span className="requis" aria-hidden="true">*</span></span>
                            <input type="text" name="sujet" autoComplete="off" placeholder="Sujet de votre demande"
                                defaultValue={initiale("sujet")} required {...aria("sujet")} maxLength="150" />
                            {messageChamp("sujet")}
                        </label>

                        <label className="lettre-large">
                            <span>Description <span className="requis" aria-hidden="true">*</span></span>
                            <textarea name="description" placeholder="Décrivez votre demande"
                                defaultValue={initiale("description")} required {...aria("description")} maxLength="500" />
                            {messageChamp("description")}
                        </label>

                        {/* Champ piège anti-spam : caché aux humains, les robots le remplissent */}
                        <div className="contact-piege" aria-hidden="true">
                            <label>Ne pas remplir
                                <input type="text" name="site_web" tabIndex={-1} autoComplete="off" />
                            </label>
                        </div>

                        {etat?.erreur ? <p className="contact-message contact-message-erreur lettre-large" role="alert">{etat.erreur}</p> : null}
                    </div>
                </div>

                {/* Devant de l'enveloppe */}
                <div className="enveloppe-poche">
                    <svg viewBox="0 0 800 330" preserveAspectRatio="none" aria-hidden="true">
                        <path d="M4 15Q4 3 15 8L400 176L15 322Q4 327 4 315Z" className="enveloppe-cote" />
                        <path d="M796 15Q796 3 785 8L400 176L785 322Q796 327 796 315Z" className="enveloppe-cote" />
                        <path d="M14 326Q3 326 12 319L366 123Q400 105 434 123L788 319Q797 326 786 326Z" className="enveloppe-bas" />
                        <path d="M58 312L372 139Q400 125 428 139L742 312" className="enveloppe-filet" />
                    </svg>

                    {/* Rabat fermé : à part, pour que le navigateur l'anime sans redessiner l'enveloppe */}
                    <svg className="enveloppe-rabat-ferme" viewBox="0 0 800 330" preserveAspectRatio="none" aria-hidden="true">
                        <path d="M14 4Q3 4 12 11L366 185Q400 203 434 185L788 11Q797 4 786 4Z" />
                        <path d="M58 18L372 169Q400 183 428 169L742 18" className="enveloppe-filet" />
                    </svg>

                    <div className="enveloppe-grain" aria-hidden="true" />
                    <div className="enveloppe-volume" aria-hidden="true" />

                    {/* Classe « logo » : même animation au survol que le logo du header (css/global/logo.css) */}
                    <div className="enveloppe-sceau" aria-hidden="true">
                        <span className="logo"><Logo width={54} /></span>
                    </div>

                    <button type="submit" className="enveloppe-envoyer" disabled={enCours || envoyee}>
                        {enCours ? "Envoi..." : "Envoyer le message"}
                        <Send size={22} strokeWidth={2} aria-hidden="true" />
                    </button>

                    {/* TEST : joue l'animation sans rien envoyer. Visible seulement avec « npm run dev »,
                        jamais sur le site en ligne. À supprimer quand le formulaire sera branché. */}
                    {process.env.NODE_ENV === "development" ? (
                        <button type="button" className="enveloppe-apercu" onClick={() => setApercu(true)}
                            disabled={enCours || envoyee} aria-label="Voir l'animation">
                            <Play size={15} aria-hidden="true" /><span>Voir l&apos;animation</span>
                        </button>
                    ) : null}
                </div>
            </div>

            {envoyee ? (
                <div className="enveloppe-trainee" aria-hidden="true">
                    {/* Ruban de lumière : même trajectoire que l'enveloppe (@keyframes contact-depart) */}
                    <svg viewBox="0 0 1 1">
                        <path pathLength="1" d="M0 0C130 50 290 0 280 -140C270 -290 40 -300 40 -160C40 -40 260 -10 400 -150C500 -250 560 -330 600 -430" />
                        <path pathLength="1" d="M0 0C130 50 290 0 280 -140C270 -290 40 -300 40 -160C40 -40 260 -10 400 -150C500 -250 560 -330 600 -430" />
                        <path pathLength="1" d="M0 0C130 50 290 0 280 -140C270 -290 40 -300 40 -160C40 -40 260 -10 400 -150C500 -250 560 -330 600 -430" />
                    </svg>
                    {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ "--i": i }} />)}
                    <b /><b />
                </div>
            ) : null}

            {envoyee ? (
                <div className="enveloppe-merci" ref={montrer}>
                    <p className="enveloppe-merci-titre">Votre lettre est partie</p>
                    <p role="status">{apercu ? "Aperçu de l'animation : aucun message n'a été envoyé." : etat.message}</p>
                    <button type="button" onClick={() => { setEtatVu(etat); setApercu(false); setRetour(true); }}>Écrire une autre lettre</button>
                </div>
            ) : null}
        </form>
    );
}
