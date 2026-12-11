'use client';

// React
import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';

// Style
import '@/css/chargement/chargement.css';


// Les trois étapes reprennent la section « Savoir-faire » de la page À propos.
// debut / fin = la plage de pourcentage pendant laquelle chaque partie du sceptre se dessine.
const ETAPES = [
    { numero: '01', titre: 'Le bois', message: 'Tournage du bois ancien…', debut: 0, fin: 45 },
    { numero: '02', titre: 'Le métal', message: 'Coulée du laiton doré…', debut: 35, fin: 75 },
    { numero: '03', titre: 'La pierre', message: 'Éveil du cristal…', debut: 65, fin: 100 },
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
// Il suit le chargement réel des modèles 3D (useProgress de drei), puis le cristal
// s'illumine, éclate en lumière et dévoile la page.
export default function EcranChargement() {
    const { active, progress, total } = useProgress();

    const [affiche, setAffiche] = useState(0);
    const [phase, setPhase] = useState('charge'); // charge → eveil → sortie → fini
    const [pageChargee, setPageChargee] = useState(false);

    const racineRef = useRef(null);
    const canvasRef = useRef(null);
    const cristalRef = useRef(null);
    const cibleRef = useRef(0);
    const afficheRef = useRef(0);
    const phaseRef = useRef('charge');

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
        phaseRef.current = phase;

        if (phase === 'eveil') {
            // Position du cristal à l'écran, pour centrer l'éclair dessus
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

    // Particules : des étincelles spiralent vers le cristal, puis explosent à l'éveil
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

        const ctx = canvas.getContext('2d');
        const styles = getComputedStyle(racineRef.current);
        const couleurs = [
            styles.getPropertyValue('--charg-or').trim() || '#d9b25f',
            styles.getPropertyValue('--charg-cristal').trim() || '#8fd3ff',
            styles.getPropertyValue('--charg-violet').trim() || '#9b7bff',
        ];

        let largeur = 0;
        let hauteur = 0;
        let id;
        let explosee = false;
        const particules = [];

        const redimensionner = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            largeur = window.innerWidth;
            hauteur = window.innerHeight;
            canvas.width = largeur * dpr;
            canvas.height = hauteur * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        redimensionner();
        window.addEventListener('resize', redimensionner);

        const centreCristal = () => {
            const r = cristalRef.current?.getBoundingClientRect();
            return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: largeur / 2, y: hauteur / 2 };
        };

        const couleurAuHasard = () => couleurs[Math.floor(Math.random() * couleurs.length)];

        const creerAspiree = () => ({
            type: 'aspiree',
            angle: Math.random() * Math.PI * 2,
            distance: Math.max(largeur, hauteur) * (0.4 + Math.random() * 0.45),
            vitesse: 0.008 + Math.random() * 0.012,
            rotation: (Math.random() < 0.5 ? -1 : 1) * (0.008 + Math.random() * 0.02),
            taille: 0.6 + Math.random() * 1.8,
            couleur: couleurAuHasard(),
        });

        const creerEclat = (c) => {
            const angle = Math.random() * Math.PI * 2;
            const v = 3 + Math.random() * 12;
            return {
                type: 'eclat',
                x: c.x,
                y: c.y,
                vx: Math.cos(angle) * v,
                vy: Math.sin(angle) * v,
                vie: 1,
                taille: 0.8 + Math.random() * 2.4,
                couleur: couleurAuHasard(),
            };
        };

        const boucle = () => {
            const c = centreCristal();
            const p = afficheRef.current / 100;
            const phaseActuelle = phaseRef.current;

            // Traînées : on efface partiellement l'image précédente
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
            ctx.fillRect(0, 0, largeur, hauteur);
            ctx.globalCompositeOperation = 'lighter';

            // De plus en plus d'étincelles à mesure que le chargement avance
            if (phaseActuelle === 'charge') {
                const nombre = 1 + Math.floor(p * 4);
                for (let i = 0; i < nombre; i += 1) particules.push(creerAspiree());
            }
            if (phaseActuelle === 'eveil' && !explosee) {
                explosee = true;
                for (let i = 0; i < 220; i += 1) particules.push(creerEclat(c));
            }

            for (let i = particules.length - 1; i >= 0; i -= 1) {
                const part = particules[i];
                let x;
                let y;
                let alpha;

                if (part.type === 'aspiree') {
                    // À l'éveil, les étincelles restantes sont absorbées d'un coup
                    const acceleration = phaseActuelle === 'charge' ? 1 + p * 1.5 : 6;
                    part.distance *= 1 - part.vitesse * acceleration;
                    part.angle += part.rotation * (1 + p);
                    x = c.x + Math.cos(part.angle) * part.distance;
                    y = c.y + Math.sin(part.angle) * part.distance * 0.85;
                    alpha = Math.min(1, 40 / part.distance + 0.15);
                    if (part.distance < 5) {
                        particules.splice(i, 1);
                        continue;
                    }
                } else {
                    part.x += part.vx;
                    part.y += part.vy;
                    part.vx *= 0.955;
                    part.vy *= 0.955;
                    part.vie -= 0.014;
                    x = part.x;
                    y = part.y;
                    alpha = Math.max(0, part.vie);
                    if (part.vie <= 0) {
                        particules.splice(i, 1);
                        continue;
                    }
                }

                ctx.globalAlpha = alpha;
                ctx.fillStyle = part.couleur;
                ctx.beginPath();
                ctx.arc(x, y, part.taille, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            id = requestAnimationFrame(boucle);
        };
        id = requestAnimationFrame(boucle);

        return () => {
            cancelAnimationFrame(id);
            window.removeEventListener('resize', redimensionner);
        };
    }, []);

    if (termine) return null;

    const traceBois = avancement(affiche, ETAPES[0].debut, ETAPES[0].fin);
    const traceMetal = avancement(affiche, ETAPES[1].debut, ETAPES[1].fin);
    const tracePierre = avancement(affiche, ETAPES[2].debut, ETAPES[2].fin);

    const etapeEnCours = [...ETAPES].reverse().find((e) => affiche >= e.debut) ?? ETAPES[0];
    const message = phase === 'charge' ? etapeEnCours.message : 'Votre sceptre est prêt.';

    return (
        <div
            ref={racineRef}
            className={`chargement chargement--${phase}`}
            style={{ '--avance': affiche / 100 }}
            role="status"
            aria-live="polite"
            aria-label={`Chargement de Magistick : ${Math.floor(affiche)} %`}
        >
            <canvas ref={canvasRef} className="chargement-particules" aria-hidden="true" />

            <div className="chargement-scene">
                <p className="chargement-surtitre">Maison Magistick</p>

                <div className="chargement-sceptre" aria-hidden="true">
                    <div className="chargement-halo" />

                    <svg className="chargement-runes" viewBox="0 0 300 300">
                        <defs>
                            <path
                                id="chargement-cercle-runes"
                                d="M150,150 m-125,0 a125,125 0 1,1 250,0 a125,125 0 1,1 -250,0"
                            />
                        </defs>
                        <circle className="chargement-runes-cercle" cx="150" cy="150" r="108" />
                        <text>
                            <textPath href="#chargement-cercle-runes">{RUNES + RUNES}</textPath>
                        </text>
                    </svg>

                    <svg className="chargement-dessin" viewBox="0 0 120 400">
                        {/* 01 — Le bois : le manche */}
                        <g className="chargement-bois" style={{ '--trace': traceBois }}>
                            <path pathLength="1" d="M50 146 C47 220, 54 290, 52 352" />
                            <path pathLength="1" d="M70 146 C73 220, 66 290, 68 352" />
                            <path pathLength="1" d="M52 190 C57 185, 63 195, 69 189" />
                            <path pathLength="1" d="M51 250 C56 245, 62 255, 68 249" />
                            <path pathLength="1" d="M52 305 C56 300, 62 310, 67 304" />
                        </g>

                        {/* 02 — Le métal : bagues, griffes et embout */}
                        <g className="chargement-metal" style={{ '--trace': traceMetal }}>
                            <path pathLength="1" d="M47 126 H73 Q76 126 76 129 V133 Q76 136 73 136 H47 Q44 136 44 133 V129 Q44 126 47 126 Z" />
                            <path pathLength="1" d="M50 140 H70 Q72 140 72 142 V144 Q72 146 70 146 H50 Q48 146 48 144 V142 Q48 140 50 140 Z" />
                            <path pathLength="1" d="M60 126 C36 120, 30 90, 42 64" />
                            <path pathLength="1" d="M60 126 C84 120, 90 90, 78 64" />
                            <path pathLength="1" d="M60 126 L60 112" />
                            <path pathLength="1" d="M52 352 H68 Q70 352 70 354 V358 Q70 360 68 360 H52 Q50 360 50 358 V354 Q50 352 52 352 Z" />
                            <path pathLength="1" d="M54 360 L60 386 L66 360" />
                        </g>

                        {/* 03 — La pierre : le cristal */}
                        <g className="chargement-pierre" style={{ '--trace': tracePierre }}>
                            <path
                                ref={cristalRef}
                                className="chargement-cristal"
                                pathLength="1"
                                d="M60 18 L80 58 L60 112 L40 58 Z"
                            />
                            <path pathLength="1" d="M40 58 L80 58" />
                            <path pathLength="1" d="M60 18 L60 112" />
                            <path pathLength="1" d="M60 18 L50 58 L60 112 M60 18 L70 58 L60 112" />
                        </g>
                    </svg>
                </div>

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

            <div className="chargement-eclair" aria-hidden="true" />
        </div>
    );
}