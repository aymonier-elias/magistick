"use client";

// Champs de formulaire réutilisables.

// React
import { useEffect, useId, useRef, useState } from "react";

// Drapeaux (SVG) : seulement ceux des pays proposés, pour ne pas charger les 250
import { BE, CH, DE, ES, FR, GB, IT, LU, MA, US } from "country-flag-icons/react/3x2";
import { Check, ChevronDown } from "lucide-react";

// Utils
import {
    PAYS_TELEPHONE,
    chiffresMax,
    estComplet,
    formaterInternational,
    formaterNational,
    lireNumero,
} from "@/utils/telephone";

// Style
import styles from "@/css/form/champs.module.css";


// Champ texte / email / etc. avec son libellé.
// Les autres props (defaultValue, value, onChange, onBlur…) sont transmises à l'input.
// autoComplete : à préciser avec une valeur standard ("email", "username",
// "given-name", "postal-code"…), c'est ce qui permet au navigateur de proposer
// et d'enregistrer les infos. Sans valeur, il devine tout seul.
export function Champ({ label, name, type = "text", autoComplete, required = false, placeholder = label, maxLength = 100, ...reste }) {
    return (
        <label className={styles.champ}>
            <span>{label} {required && <span className="requis" aria-hidden="true">*</span>}</span>            <input
                type={type}
                name={name}
                autoComplete={autoComplete}
                required={required}
                placeholder={placeholder}
                {...reste}
                maxLength={maxLength} />
        </label>
    );
}

// Mot de passe avec bouton Afficher / Masquer.
// autoComplete : "current-password" (connexion) ou "new-password" (inscription).
export function ChampMotDePasse({ label, name, autoComplete = "current-password", required = false, maxLength = 128 }) {
    const [affiche, setAffiche] = useState(false);

    return (
        <label className={styles.champ}>
            {label}
            <span className={styles.motDePasse}>
                <input
                    type={affiche ? "text" : "password"}
                    name={name}
                    autoComplete={autoComplete}
                    required={required}
                    maxLength={maxLength}
                />
                <button
                    type="button"
                    className={styles.afficher}
                    onClick={() => setAffiche((actuel) => !actuel)}
                    aria-pressed={affiche}
                >
                    {affiche ? "Masquer" : "Afficher"}
                </button>
            </span>
        </label>
    );
}

// Bouton d'envoi principal
export function BoutonPrincipal({ children, disabled = false }) {
    return (
        <button type="submit" className={styles.boutonPrincipal} disabled={disabled}>
            {children}
        </button>
    );
}

// Code pays -> drapeau (à compléter si on ajoute un pays dans utils/telephone.js)
const DRAPEAUX = { BE, CH, DE, ES, FR, GB, IT, LU, MA, US };

// Drapeau d'un pays, ou son code s'il n'a pas de drapeau
function Drapeau({ code }) {
    const Svg = DRAPEAUX[code];
    return Svg
        ? <Svg className={styles.drapeau} aria-hidden="true" />
        : <span className={styles.drapeauCode} aria-hidden="true">{code}</span>;
}

// "États-Unis" -> "etats-unis" : pour retrouver un pays en tapant sa première lettre
const sansAccent = (texte) => texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Liste déroulante des pays (remplace le <select> natif, qui ne peut pas
// afficher d'images). Accessible : bouton + listbox ARIA.
// Clavier : ↓/↑ (ouvrir, se déplacer), Début/Fin, Entrée ou Espace (choisir),
// Échap (fermer), une lettre (aller au pays qui commence par cette lettre).
function ChoixPays({ pays, onChoisir }) {
    const [ouvert, setOuvert] = useState(false);
    const [actif, setActif] = useState(0); // index du pays en surbrillance
    const conteneur = useRef(null);
    const bouton = useRef(null);
    const liste = useRef(null);
    const idListe = useId();

    const indexChoisi = Math.max(0, PAYS_TELEPHONE.findIndex((p) => p.code === pays.code));
    const dernier = PAYS_TELEPHONE.length - 1;

    const ouvrir = () => {
        setActif(indexChoisi);
        setOuvert(true);
    };

    const fermer = (rendreFocus = true) => {
        setOuvert(false);
        if (rendreFocus) bouton.current?.focus();
    };

    const choisir = (index) => {
        setOuvert(false);
        onChoisir(PAYS_TELEPHONE[index]);
    };

    // Liste ouverte : le focus va dessus, et un clic ailleurs la ferme
    useEffect(() => {
        if (!ouvert) return;
        liste.current?.focus();
        const clicDehors = (e) => {
            if (!conteneur.current?.contains(e.target)) setOuvert(false);
        };
        document.addEventListener("pointerdown", clicDehors);
        return () => document.removeEventListener("pointerdown", clicDehors);
    }, [ouvert]);

    // Le pays en surbrillance reste visible quand on se déplace au clavier
    useEffect(() => {
        if (ouvert) liste.current?.querySelector(`[data-index="${actif}"]`)?.scrollIntoView({ block: "nearest" });
    }, [actif, ouvert]);

    const clavierBouton = (e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            ouvrir();
        }
    };

    const clavierListe = (e) => {
        switch (e.key) {
            case "ArrowDown": e.preventDefault(); setActif((i) => Math.min(dernier, i + 1)); break;
            case "ArrowUp": e.preventDefault(); setActif((i) => Math.max(0, i - 1)); break;
            case "Home": e.preventDefault(); setActif(0); break;
            case "End": e.preventDefault(); setActif(dernier); break;
            case "Enter":
            case " ": e.preventDefault(); choisir(actif); break;
            case "Escape": e.preventDefault(); fermer(); break;
            case "Tab": fermer(false); break;
            default:
                // Une lettre : pays suivant qui commence par cette lettre
                if (e.key.length === 1 && /\p{L}/u.test(e.key)) {
                    const lettre = sansAccent(e.key);
                    const ordre = [...PAYS_TELEPHONE.keys()].map((k) => (actif + 1 + k) % PAYS_TELEPHONE.length);
                    const trouve = ordre.find((i) => sansAccent(PAYS_TELEPHONE[i].nom).startsWith(lettre));
                    if (trouve !== undefined) setActif(trouve);
                }
        }
    };

    return (
        <div className={styles.pays} ref={conteneur}>
            <button
                ref={bouton}
                type="button"
                className={styles.paysBouton}
                onClick={() => (ouvert ? fermer() : ouvrir())}
                onKeyDown={clavierBouton}
                aria-haspopup="listbox"
                aria-expanded={ouvert}
                aria-controls={idListe}
                aria-label={`Pays de l'indicatif : ${pays.nom} (${pays.indicatif})`}
            >
                <Drapeau code={pays.code} />
                <ChevronDown className={styles.paysChevron} size={14} aria-hidden="true" />
            </button>

            {ouvert ? (
                <ul
                    id={idListe}
                    ref={liste}
                    role="listbox"
                    tabIndex={-1}
                    aria-label="Pays de l'indicatif"
                    aria-activedescendant={`${idListe}-${actif}`}
                    className={styles.paysListe}
                    onKeyDown={clavierListe}
                >
                    {PAYS_TELEPHONE.map((p, i) => {
                        const choisi = p.code === pays.code;
                        return (
                            <li
                                key={p.code}
                                id={`${idListe}-${i}`}
                                data-index={i}
                                role="option"
                                aria-selected={choisi}
                                className={`${styles.paysOption}${i === actif ? ` ${styles.actif}` : ""}${choisi ? ` ${styles.choisi}` : ""}`}
                                onPointerMove={() => setActif(i)}
                                onClick={() => choisir(i)}
                            >
                                <Drapeau code={p.code} />
                                <span className={styles.paysNom}>{p.nom}</span>
                                <span className={styles.paysIndicatif}>{p.indicatif}</span>
                                <Check className={styles.paysCoche} size={14} aria-hidden="true" />
                            </li>
                        );
                    })}
                </ul>
            ) : null}
        </div>
    );
}

// Téléphone avec choix du pays : l'indicatif, le nombre de chiffres, le
// découpage et l'exemple s'adaptent au pays choisi (voir utils/telephone.js).
// La valeur envoyée (champ caché `name`) est au format international :
// "+33 6 12 34 56 78". defaultValue accepte ce format ou "06 12 34 56 78".
export function ChampTelephone({ label = "Téléphone", name = "telephone", required = false, defaultValue = "" }) {
    const id = useId();
    const champ = useRef(null);

    const initial = lireNumero(defaultValue);
    const [pays, setPays] = useState(initial.pays);
    const [chiffres, setChiffres] = useState(initial.chiffres.slice(0, chiffresMax(initial.pays)));

    const complet = estComplet(chiffres, pays);

    // Message du navigateur si le numéro est commencé mais incomplet
    useEffect(() => {
        const attendu = pays.chiffres.join(" ou ");
        champ.current?.setCustomValidity(
            chiffres && !complet ? `Numéro incomplet : ${attendu} chiffres attendus pour ${pays.nom}.` : ""
        );
    }, [chiffres, complet, pays]);

    // Saisie : on ne garde que les chiffres, dans la limite du pays.
    // Un numéro collé avec indicatif (+32 470…) change le pays tout seul.
    const saisir = (e) => {
        const valeur = e.target.value;
        if (valeur.trim().startsWith("+")) {
            const lu = lireNumero(valeur);
            setPays(lu.pays);
            setChiffres(lu.chiffres.slice(0, chiffresMax(lu.pays)));
            return;
        }
        setChiffres(valeur.replace(/\D/g, "").slice(0, chiffresMax(pays)));
    };

    // Changement de pays : on coupe les chiffres en trop, puis on revient au numéro
    const choisirPays = (nouveau) => {
        setPays(nouveau);
        setChiffres((actuels) => actuels.slice(0, chiffresMax(nouveau)));
        champ.current?.focus();
    };

    return (
        <div className={styles.champ}>
            <label htmlFor={id}>{label} {required && "*"}</label>

            {/* champ-telephone : classe globale pour les pages qui restylent leurs champs (ex. order.css) */}
            <div className={`${styles.telephone} champ-telephone`}>
                <ChoixPays pays={pays} onChoisir={choisirPays} />
                <span className={styles.indicatif} aria-hidden="true">{pays.indicatif}</span>

                <input
                    ref={champ}
                    id={id}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    value={formaterNational(chiffres, pays)}
                    onChange={saisir}
                    placeholder={pays.exemple}
                    // Chiffres max + espaces du découpage
                    maxLength={chiffresMax(pays) + pays.groupes.length - 1}
                    required={required}
                    aria-describedby={`${id}-aide`}
                />
            </div>

            {/* Compteur pendant la saisie (l'exemple est déjà dans le placeholder) */}
            <span id={`${id}-aide`} className={styles.aide}>
                {chiffres ? `${chiffres.length} / ${chiffresMax(pays)} chiffres${complet ? " ✓" : ""}` : null}
            </span>

            {/* Valeur envoyée au serveur, au format international */}
            <input type="hidden" name={name} value={complet ? formaterInternational(chiffres, pays) : ""} />
        </div>
    );
}