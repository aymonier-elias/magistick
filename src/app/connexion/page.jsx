import { redirect } from 'next/navigation';

// bdd
import { getUtilisateurConnecte } from '@/bdd/auth/session';

// Composants
import CercleMagique from '@/components/svg/CercleMagique';
import Formulaire from '@/components/connexion/Formulaire';
import FondMagique from '@/components/connexion/FondMagique';
import PaillettesMagiques from '@/components/connexion/PaillettesMagiques';

// Style
import styles from '@/css/connexion/connexion.module.css';


export const metadata = {
    title: 'Connexion | Magistick',
};

// /connexion?mode=register ouvre directement l'onglet inscription.
// La colonne de gauche (SVG décoratif) reste rendue côté serveur : seul le
// formulaire part dans le JavaScript du navigateur.
export default async function Connexion({ searchParams }) {
    const [{ mode }, utilisateur] = await Promise.all([searchParams, getUtilisateurConnecte()]);

    // Déjà connecté : rien à faire ici
    if (utilisateur) redirect('/');

    return (
        <div className={styles.conteneur}>
            <div className={styles.gauche}>
                <FondMagique />

                <div className={styles.cercle}>
                    <CercleMagique />
                </div>

                <div className={styles.texte}>
                    <h1>
                        Votre sceptre <span>vous attend.</span>
                    </h1>
                </div>

                <PaillettesMagiques />
            </div>

            <Formulaire modeInitial={mode} />
        </div>
    );
}
