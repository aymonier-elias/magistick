"use client";

// Champs de formulaire réutilisables.

// React
import { useState } from "react";

// Style
import styles from "@/css/form/champs.module.css";


// Champ texte / email / etc. avec son libellé.
// Les autres props (defaultValue, value, onChange, onBlur…) sont transmises à l'input.
export function Champ({ label, name, type = "text", autoComplete = name, required = false, placeholder = label, ...reste }) {
    return (
        <label className={styles.champ}>
            {label} {required && '*'}
            <input type={type} name={name} autoComplete={autoComplete} required={required} placeholder={placeholder} {...reste} />
        </label>
    );
}

// Mot de passe avec bouton Afficher / Masquer.
// autoComplete : "current-password" (connexion) ou "new-password" (inscription).
export function ChampMotDePasse({ label, name, autoComplete = "current-password", required = false }) {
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


// Champs cart //
