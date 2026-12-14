"use client";

// Colonne de droite de /connexion : onglets et formulaires connexion / inscription.

import Link from 'next/link';

// React
import { useState, useActionState, useEffect, useRef } from 'react';

// bdd
import { connexion, inscription } from '@/bdd/auth/actions';

// Composants
import { Champ, ChampMotDePasse, BoutonPrincipal } from '@/components/form/Champ';

// Style
import styles from '@/css/connexion/connexion.module.css';


function Messages({ etat }) {
    return (
        <>
            {etat?.erreur ? <p className={styles.erreur}>{etat.erreur}</p> : null}
            {etat?.message ? <p className={styles.succes}>{etat.message}</p> : null}
        </>
    );
}

export default function Formulaire({ modeInitial }) {
    const [isConnexion, setIsConnexion] = useState(modeInitial !== 'register');

    // Chaque formulaire appelle directement sa Server Action
    const [etatConnexion, actionConnexion, connexionEnCours] = useActionState(connexion, null);
    const [etatInscription, actionInscription, inscriptionEnCours] = useActionState(inscription, null);

    const classeOnglet = (actif) => (actif ? `${styles.onglet} ${styles.actif}` : styles.onglet);

    // Halo rose sur la bordure des champs Prénom / Nom quand la souris s'en approche.
    // On donne à chaque input la position de la souris (--x, --y) et une intensité
    // (--halo, de 0 à 1) qui augmente à mesure qu'on se rapproche du champ.
    const grilleRef = useRef(null);

    useEffect(() => {
        const grille = grilleRef.current;
        if (!grille) return;

        const PORTEE = 120; // distance (px) à partir de laquelle le halo apparaît

        function suivreSouris(e) {
            for (const input of grille.querySelectorAll('input')) {
                const r = input.getBoundingClientRect();
                const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
                const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
                const halo = Math.max(0, 1 - Math.hypot(dx, dy) / PORTEE);

                input.style.setProperty('--x', `${e.clientX - r.left}px`);
                input.style.setProperty('--y', `${e.clientY - r.top}px`);
                input.style.setProperty('--halo', halo.toFixed(3));
            }
        }

        window.addEventListener('pointermove', suivreSouris, { passive: true });
        return () => window.removeEventListener('pointermove', suivreSouris);
    }, [isConnexion]);

    return (
        <div className={styles.droite}>

            <Link href="/" className={styles.retour}>
                Retour à la boutique
            </Link>

            <div className={styles.boite}>

                {/* Onglets Connexion / Inscription */}
                <div className={styles.boutons}>
                    <span className={isConnexion ? styles.pastille : `${styles.pastille} ${styles.pastilleDroite}`} />

                    <button type="button" className={classeOnglet(isConnexion)} onClick={() => setIsConnexion(true)}>
                        CONNEXION
                    </button>

                    <button type="button" className={classeOnglet(!isConnexion)} onClick={() => setIsConnexion(false)}>
                        INSCRIPTION
                    </button>
                </div>

                {isConnexion ? (
                    <form className={styles.formConnexion} action={actionConnexion}>

                        <div className={styles.entete}>
                            <h2>Ravis de vous revoir</h2>
                            <p>Connectez-vous pour retrouver vos favoris et vos commandes.</p>
                        </div>

                        <Champ label="E-Mail" name="email" type="email" required />
                        <ChampMotDePasse label="Mot de passe" name="mdp" autoComplete="current-password" required />

                        <div className={styles.mdpOublie}>
                            <a href="#">Mot de passe oublié ?</a>
                        </div>

                        <Messages etat={etatConnexion} />

                        <BoutonPrincipal disabled={connexionEnCours}>
                            {connexionEnCours ? "Connexion..." : "Se connecter"}
                        </BoutonPrincipal>

                        <p className={styles.bascule}>
                            Pas encore de compte ?
                            <button type="button" className={styles.lienBtn} onClick={() => setIsConnexion(false)}>
                                Créer un compte
                            </button>
                        </p>

                    </form>
                ) : (
                    <form className={styles.formInscription} action={actionInscription}>

                        <div className={styles.entete}>
                            <h2>Rejoignez le cercle</h2>
                            <p>Créez votre compte en moins d&apos;une minute.</p>
                        </div>

                        <div className={styles.grille} ref={grilleRef}>
                            <Champ label="Prénom" name="prenom" autoComplete="given-name" required className={styles.halo} />
                            <Champ label="Nom" name="nom" autoComplete="family-name" required className={styles.halo} />
                        </div>

                        <Champ label="E-Mail" name="email" type="email" required />
                        <ChampMotDePasse label="Mot de passe" name="mdp" autoComplete="new-password" required />

                        <label className={styles.accepter}>
                            <input type="checkbox" name="cgu" required />
                            <span>
                                J&apos;accepte les{' '}
                                <a href="#">conditions générales</a>
                                {' '}et la{' '}
                                <a href="#">politique de confidentialité</a>.
                            </span>
                        </label>

                        <Messages etat={etatInscription} />

                        <BoutonPrincipal disabled={inscriptionEnCours}>
                            {inscriptionEnCours ? "Création..." : "Créer mon compte"}
                        </BoutonPrincipal>

                        <p className={styles.bascule}>
                            Déjà membre ?
                            <button type="button" className={styles.lienBtn} onClick={() => setIsConnexion(true)}>
                                Se connecter
                            </button>
                        </p>

                    </form>
                )}

            </div>
        </div>
    );
}
