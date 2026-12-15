'use client';

// React
import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';

// Style
import '@/css/chargement/chargement.css';


// Les trois étapes reprennent la section « Savoir-faire » de la page À propos.
// debut / fin = la plage de pourcentage pendant laquelle chaque pièce du sceptre se dessine.
const ETAPES = [
    { numero: 'I', titre: 'Le manche', message: "Tournage de l'ébène…", debut: 0, fin: 45 },
    { numero: 'II', titre: 'La monture', message: "Façonnage des pétales d'or…", debut: 35, fin: 75 },
    { numero: 'III', titre: 'La pierre', message: "Éveil de l'améthyste…", debut: 65, fin: 100 },
];

const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';

// Vitesse max du compteur (en % par image) : 0.9 ≈ 2 s minimum pour aller de 0 à 100,
// même si tout est déjà en cache. Augmentez pour un loader plus court.
const VITESSE_MAX = 0.9;

// Sécurités anti-blocage (en ms)
const DELAI_IMMOBILE = 3000; // compteur immobile depuis 3 s → on termine
const DUREE_MAX = 8000; // le loader ne dure jamais plus de 8 s

// Durées des deux phases de fin (en ms) : doivent correspondre au CSS
const DUREE_EVEIL = 900;
const DUREE_SORTIE = 1100;

function avancement(valeur, debut, fin) {
    return Math.min(1, Math.max(0, (valeur - debut) / (fin - debut)));
}

// Écran de chargement affiché au premier chargement du site (placé dans layout.jsx).
// Il suit le chargement réel des modèles 3D (useProgress de drei) : l'anneau se remplit,
// le sceptre se dessine pièce par pièce, puis la pierre s'éveille et le sceau
// s'ouvre comme un iris pour dévoiler la page.
export default function EcranChargement() {
    const { active, progress, total } = useProgress();

    const [affiche, setAffiche] = useState(0);
    const [phase, setPhase] = useState('charge'); // charge → eveil → sortie → fini
    const [pageChargee, setPageChargee] = useState(false);

    const racineRef = useRef(null);
    const cristalRef = useRef(null);
    const cibleRef = useRef(0);
    const afficheRef = useRef(0);

    // Cible du compteur : la progression des modèles 3D s'il y en a,
    // sinon 100 % une fois la page chargée (pour les pages sans 3D).
    const progressionSure = Number.isFinite(progress) ? progress : 0;
    const cible = active ? progressionSure : total > 0 || pageChargee ? 100 : 30;
    useEffect(() => {
        cibleRef.current = Math.max(cibleRef.current, cible); // le compteur ne recule jamais
    }, [cible]);

    // Page chargée + petit délai, le temps que les modèles 3D commencent à charger
    useEffect(() => {
        let minuteur;
        const pret = () => {
            minuteur = setTimeout(() => setPageChargee(true), 800);
        };
        if (document.readyState === 'complete') pret();
        else window.addEventListener('load', pret, { once: true });
        return () => {
            clearTimeout(minuteur);
            window.removeEventListener('load', pret);
        };
    }, []);

    // Bloque le défilement tant que l'écran est affiché
    const termine = phase === 'fini';
    useEffect(() => {
        if (termine) return undefined;
        const avant = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'hidden';
        return () => {
            document.documentElement.style.overflow = avant;
        };
    }, [termine]);

    // Compteur lissé : rattrape la cible en douceur, sans dépasser VITESSE_MAX.
    // Les sécurités sont DANS la boucle, pour ne jamais rester bloqué :
    // - plus de DELAI_IMMOBILE ms sans que le compteur avance → on file à 100 %
    // - plus de DUREE_MAX ms au total → on file à 100 %
    useEffect(() => {
        let id;
        const debut = performance.now();
        let dernierMouvement = debut;

        const boucle = (maintenant) => {
            if (!Number.isFinite(cibleRef.current)) cibleRef.current = 100;
            if (maintenant - dernierMouvement > DELAI_IMMOBILE || maintenant - debut > DUREE_MAX) {
                cibleRef.current = 100;
            }

            const ecart = cibleRef.current - afficheRef.current;
            if (ecart > 0.01) {
                const pas = Math.min(ecart * 0.06 + 0.05, VITESSE_MAX);
                afficheRef.current = Math.min(cibleRef.current, afficheRef.current + pas);
                setAffiche(afficheRef.current);
                dernierMouvement = maintenant;
            }
            if (afficheRef.current >= 100) {
                setPhase('eveil');
                return;
            }
            id = requestAnimationFrame(boucle);
        };
        id = requestAnimationFrame(boucle);
        return () => cancelAnimationFrame(id);
    }, []);

    // Enchaînement des phases de fin
    useEffect(() => {
        if (phase === 'eveil') {
            // Position de la pierre à l'écran : l'iris s'ouvrira depuis ce point
            const r = cristalRef.current?.getBoundingClientRect();
            if (r && racineRef.current) {
                racineRef.current.style.setProperty('--cx', `${r.left + r.width / 2}px`);
                racineRef.current.style.setProperty('--cy', `${r.top + r.height / 2}px`);
            }
            const t = setTimeout(() => setPhase('sortie'), DUREE_EVEIL);
            return () => clearTimeout(t);
        }
        if (phase === 'sortie') {
            // Signal pour les composants qui veulent attendre la fin du loader
            document.documentElement.dataset.chargement = 'fini';
            window.dispatchEvent(new Event('magistick:pret'));
            const t = setTimeout(() => setPhase('fini'), DUREE_SORTIE);
            return () => clearTimeout(t);
        }
        return undefined;
    }, [phase]);

    if (termine) return null;

    const traceManche = avancement(affiche, ETAPES[0].debut, ETAPES[0].fin);
    const traceMonture = avancement(affiche, ETAPES[1].debut, ETAPES[1].fin);
    const tracePierre = avancement(affiche, ETAPES[2].debut, ETAPES[2].fin);

    const etapeEnCours = [...ETAPES].reverse().find((e) => affiche >= e.debut) ?? ETAPES[0];
    const message = phase === 'charge' ? etapeEnCours.message : 'Votre sceptre est prêt.';

    return (
        <div
            ref={racineRef}
            className={`chargement chargement--${phase}`}
            role="status"
            aria-live="polite"
            aria-label={`Chargement de Magistick : ${Math.floor(affiche)} %`}
        >
            <div className="chargement-scene">
                <p className="chargement-surtitre">Maison Magistick</p>

                <svg className="chargement-sceau" viewBox="0 0 400 400" aria-hidden="true">
                    <defs>
                        <path
                            id="chargement-chemin-runes"
                            d="M200,200 m-150,0 a150,150 0 1,1 300,0 a150,150 0 1,1 -300,0"
                        />
                        <radialGradient id="chargement-lumiere" cx="50%" cy="40%" r="62%">
                            <stop offset="0%" style={{ stopColor: '#fff5f9', stopOpacity: 0.95 }} />
                            <stop offset="40%" style={{ stopColor: 'var(--charg-rose)', stopOpacity: 0.6 }} />
                            <stop offset="100%" style={{ stopColor: 'var(--charg-rose)', stopOpacity: 0 }} />
                        </radialGradient>
                    </defs>

                    {/* Cadran gradué, tourne très lentement */}
                    <g className="chargement-cadran">
                        <circle className="chargement-trait" cx="200" cy="200" r="190" />
                        <circle className="chargement-graduations" cx="200" cy="200" r="184" />
                        <circle className="chargement-reperes" cx="200" cy="200" r="184" />
                        <path className="chargement-losange" d="M200 2 L204 8 L200 14 L196 8 Z" />
                        <path className="chargement-losange" d="M398 200 L392 204 L386 200 L392 196 Z" />
                        <path className="chargement-losange" d="M200 398 L196 392 L200 386 L204 392 Z" />
                        <path className="chargement-losange" d="M2 200 L8 196 L14 200 L8 204 Z" />
                    </g>

                    {/* Anneau de runes, tourne en sens inverse */}
                    <g className="chargement-runes">
                        <text>
                            <textPath href="#chargement-chemin-runes" textLength="930" lengthAdjust="spacing">
                                {RUNES + RUNES}
                            </textPath>
                        </text>
                    </g>

                    <circle className="chargement-cercle-interieur" cx="200" cy="200" r="136" />

                    {/* Progression : l'arc fait le tour de l'anneau */}
                    <circle className="chargement-piste" cx="200" cy="200" r="170" />
                    <circle
                        className="chargement-progression"
                        cx="200"
                        cy="200"
                        r="170"
                        pathLength="1"
                        style={{ strokeDashoffset: 1 - affiche / 100 }}
                    />
                    <g className="chargement-curseur" style={{ transform: `rotate(${affiche * 3.6}deg)` }}>
                        <circle cx="200" cy="30" r="3.2" />
                    </g>
                    <circle className="chargement-onde" cx="200" cy="200" r="170" />

                    {/* Le sceptre, centré dans le sceau */}
                    <g transform="translate(146 20) scale(0.9)">
                        {/* I — Le manche (ébène) */}
                        <g className="chargement-piece chargement-manche" style={{ '--trace': traceManche }}>
                            <path pathLength="1" d="M50 146 C47 220, 54 290, 52 352" />
                            <path pathLength="1" d="M70 146 C73 220, 66 290, 68 352" />
                            <path pathLength="1" d="M52 190 C57 185, 63 195, 69 189" />
                            <path pathLength="1" d="M51 250 C56 245, 62 255, 68 249" />
                            <path pathLength="1" d="M52 305 C56 300, 62 310, 67 304" />
                        </g>

                        {/* II — La monture (pétales d'or, bagues, embout) */}
                        <g className="chargement-piece chargement-monture" style={{ '--trace': traceMonture }}>
                            <path pathLength="1" d="M47 126 H73 Q76 126 76 129 V133 Q76 136 73 136 H47 Q44 136 44 133 V129 Q44 126 47 126 Z" />
                            <path pathLength="1" d="M50 140 H70 Q72 140 72 142 V144 Q72 146 70 146 H50 Q48 146 48 144 V142 Q48 140 50 140 Z" />
                            <path pathLength="1" d="M60 126 C36 120, 30 90, 42 64" />
                            <path pathLength="1" d="M60 126 C84 120, 90 90, 78 64" />
                            <path pathLength="1" d="M60 126 L60 112" />
                            <path pathLength="1" d="M52 352 H68 Q70 352 70 354 V358 Q70 360 68 360 H52 Q50 360 50 358 V354 Q50 352 52 352 Z" />
                            <path pathLength="1" d="M54 360 L60 386 L66 360" />
                        </g>

                        {/* III — La pierre (améthyste) */}
                        <g className="chargement-piece chargement-pierre" style={{ '--trace': tracePierre }}>
                            <path className="chargement-lueur" d="M60 18 L80 58 L60 112 L40 58 Z" />
                            <path ref={cristalRef} pathLength="1" d="M60 18 L80 58 L60 112 L40 58 Z" />
                            <path pathLength="1" d="M40 58 L80 58" />
                            <path pathLength="1" d="M60 18 L50 58 L60 112 M60 18 L70 58 L60 112" />
                        </g>
                    </g>

                    {/* Étincelle à la pointe de la pierre, au moment de l'éveil */}
                    <path
                        className="chargement-etincelle"
                        d="M200 22 L201.8 34.2 L214 36 L201.8 37.8 L200 50 L198.2 37.8 L186 36 L198.2 34.2 Z"
                    />
                </svg>

                <div className="chargement-compteur">
                    <span>{Math.floor(affiche)}</span>
                    <small>%</small>
                </div>

                <ol className="chargement-etapes">
                    {ETAPES.map((etape) => {
                        const trace = avancement(affiche, etape.debut, etape.fin);
                        return (
                            <li
                                key={etape.numero}
                                className={trace > 0 ? 'est-active' : undefined}
                                style={{ '--trace': trace }}
                            >
                                <span className="chargement-numero">{etape.numero}</span>
                                {etape.titre}
                            </li>
                        );
                    })}
                </ol>

                <p className="chargement-message" key={message}>{message}</p>
            </div>
        </div>
    );
}