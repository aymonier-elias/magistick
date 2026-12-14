// Fond de la colonne de gauche de /connexion : nébuleuse violette / bleue,
// volutes de fumée et petites étoiles qui scintillent.
// Composant serveur : tout est en SVG + CSS, aucun JavaScript côté navigateur.

// Style
import styles from '@/css/connexion/magie.module.css';


/* Générateur pseudo-aléatoire déterministe (mêmes étoiles à chaque rendu) */
function creerAlea(graine) {
    let s = graine;
    return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const alea = creerAlea(42);
const arrondi = (n) => Math.round(n * 100) / 100;

const ETOILES = Array.from({ length: 70 }, () => ({
    x: arrondi(alea() * 100),
    y: arrondi(alea() * 100),
    r: arrondi(0.4 + alea() * alea() * 1.6),
    dur: arrondi(2.5 + alea() * 4),
    delai: arrondi(-alea() * 6),
}));

/* Une couche de fumée : bruit fractal coloré, rendu une seule fois par le
   navigateur puis simplement déplacé (transform) pour l'animation. */
function Fumee({ id, graine, frequence, couleur, className }) {
    const [r, g, b] = couleur;
    return (
        <div className={`${styles.fumee} ${className}`}>
            <svg viewBox="0 0 800 1000" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                    <filter id={id} x="0" y="0" width="100%" height="100%">
                        <feTurbulence type="fractalNoise" baseFrequency={frequence} numOctaves="4" seed={graine} />
                        {/* On ne garde que les zones « denses » du bruit, teintées dans la couleur voulue */}
                        <feColorMatrix
                            type="matrix"
                            values={`0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  2.6 0 0 0 -1.15`}
                        />
                    </filter>
                </defs>
                <rect width="800" height="1000" filter={`url(#${id})`} />
            </svg>
        </div>
    );
}

export default function FondMagique() {
    return (
        <div className={styles.fond} aria-hidden="true">
            <Fumee id="fumee-violette" graine={3} frequence="0.0035 0.006" couleur={[0.62, 0.25, 0.98]} className={styles.fumeeViolette} />
            <Fumee id="fumee-bleue" graine={11} frequence="0.005 0.008" couleur={[0.3, 0.55, 1]} className={styles.fumeeBleue} />
            <Fumee id="fumee-rose" graine={27} frequence="0.006 0.004" couleur={[0.95, 0.35, 0.7]} className={styles.fumeeRose} />

            <svg className={styles.etoiles} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {ETOILES.map((e, i) => (
                    <ellipse
                        key={i}
                        className={styles.etoile}
                        cx={e.x}
                        cy={e.y}
                        rx={e.r * 0.12}
                        ry={e.r * 0.1}
                        style={{ animationDuration: `${e.dur}s`, animationDelay: `${e.delai}s` }}
                    />
                ))}
            </svg>

            <div className={styles.vignette} />
        </div>
    );
}
