'use client';

// Utilisateur connecté dans le Header : son nom, qui ouvre un menu déroulant
// (profil, paramètres, déconnexion).
// Le menu se ferme au clic ailleurs, avec Échap et au clic sur un lien.

// Next / React
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, LogOut, Settings, User } from "lucide-react";

// bdd
import { deconnexion } from "@/bdd/auth/actions";

// Style
import styles from "@/css/global/userCard.module.css";

export default function UserCard({ user }) {
    const [ouvert, setOuvert] = useState(false);
    const conteneur = useRef(null);
    const bouton = useRef(null);
    const idMenu = useId();
    const fermer = () => setOuvert(false);

    // Menu ouvert : fermeture au clic en dehors et avec Échap
    useEffect(() => {
        if (!ouvert) return;

        const clicDehors = (e) => {
            if (!conteneur.current?.contains(e.target)) setOuvert(false);
        };
        const echap = (e) => {
            if (e.key === "Escape") {
                setOuvert(false);
                bouton.current?.focus();
            }
        };

        document.addEventListener("pointerdown", clicDehors);
        document.addEventListener("keydown", echap);
        return () => {
            document.removeEventListener("pointerdown", clicDehors);
            document.removeEventListener("keydown", echap);
        };
    }, [ouvert]);

    const nom = `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || user.email;

    return (
        // Le menu est à côté du bouton, pas dedans : le HTML interdit un bouton
        // (ou un lien, un formulaire) à l'intérieur d'un <button>.
        <div className={styles.userMenu} ref={conteneur}>
            <button
                ref={bouton}
                type="button"
                className={`${styles.userCard} ${ouvert ? styles.ouvert : ""}`}
                onClick={() => setOuvert((etat) => !etat)}
                aria-expanded={ouvert}
                aria-controls={idMenu}
            >
                <span className={styles.nom}>{nom}</span>
                <ChevronDown size={16} className={styles.chevron} aria-hidden="true" />
            </button>

            {ouvert && (
                <div id={idMenu} className={styles.dropDown}>
                    <div className={styles.entete}>
                        <span className={styles.enteteNom}>{nom}</span>
                        <span className={styles.enteteEmail}>{user.email}</span>
                    </div>

                    <Link href="/profile" className={styles.item} onClick={fermer}>
                        <User size={16} aria-hidden="true" /> Mon profil
                    </Link>
                    <Link href="/profile?onglet=parametres" className={styles.item} onClick={fermer}>
                        <Settings size={16} aria-hidden="true" /> Paramètres
                    </Link>

                    <form action={deconnexion} className={styles.separateur}>
                        <button type="submit" className={`${styles.item} ${styles.deconnexion}`}>
                            <LogOut size={16} aria-hidden="true" /> Déconnexion
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}
