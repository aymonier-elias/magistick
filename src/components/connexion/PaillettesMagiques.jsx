"use client";

// Paillettes magiques de la colonne de gauche de /connexion (canvas posé par-dessus) :
// les comètes qui tournent autour de la roue sèment des paillettes en continu.
// Le composant retrouve les comètes dans sa colonne via les classes du SVG
// (.cm-orbite, .cm-tete) : rien à brancher dans CercleMagique.

// React
import { useEffect, useRef } from 'react';

// Style
import styles from '@/css/connexion/magie.module.css';


const COULEURS = ['#78EEFB', '#C084FC', '#E35C98', '#FFE1EE', '#F8F7F4', '#A5B4FC'];
const MAX_PAILLETTES = 450;

const hasard = (min, max) => min + Math.random() * (max - min);

export default function PaillettesMagiques() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const colonne = canvas?.parentElement;
        if (!canvas || !colonne) return;

        // Pas d'animation si l'utilisateur préfère réduire les mouvements
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const ctx = canvas.getContext('2d');
        const paillettes = [];
        let dpr = 1;
        let largeur = 0;
        let hauteur = 0;
        let idAnim = 0;
        let tempsPrec = performance.now();

        // ── Taille du canvas = taille de la colonne ──
        function redimensionner() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            largeur = colonne.clientWidth;
            hauteur = colonne.clientHeight;
            canvas.width = Math.round(largeur * dpr);
            canvas.height = Math.round(hauteur * dpr);
        }
        redimensionner();
        const observateur = new ResizeObserver(redimensionner);
        observateur.observe(colonne);

        // ── Création d'une paillette ──
        function semer(x, y, { vitesse = 1, vie = 1, etoile = 0.3 } = {}) {
            if (paillettes.length >= MAX_PAILLETTES) paillettes.shift();
            const angle = Math.random() * Math.PI * 2;
            const v = hasard(0.15, 1) * vitesse;
            const estEtoile = Math.random() < etoile;
            paillettes.push({
                x,
                y,
                vx: Math.cos(angle) * v,
                vy: Math.sin(angle) * v - 0.15,
                age: 0,
                vie: hasard(0.6, 1.4) * vie,
                taille: estEtoile ? hasard(2.5, 5.5) : hasard(0.7, 2),
                etoile: estEtoile,
                couleur: COULEURS[(Math.random() * COULEURS.length) | 0],
                phase: Math.random() * Math.PI * 2,
                rotation: Math.random() * Math.PI,
            });
        }

        // ── Comètes autour de la roue : elles sèment des paillettes ──
        const point = new DOMPoint();
        function semerDerriereLesCometes(origine) {
            const orbites = colonne.querySelectorAll('.cm-orbite');
            orbites.forEach((orbite) => {
                const tete = orbite.querySelector('.cm-tete');
                const ctm = orbite.getScreenCTM();
                if (!tete || !ctm) return;

                const r = tete.getBoundingClientRect();
                point.x = r.left + r.width / 2;
                point.y = r.top + r.height / 2;

                // Dans le repère de l'orbite, y > 0 = la comète passe devant la roue
                const local = point.matrixTransform(ctm.inverse());
                const devant = local.y > 0;
                if (Math.random() > (devant ? 0.75 : 0.25)) return;

                semer(point.x - origine.left, point.y - origine.top, { vitesse: 0.35, vie: 1.3, etoile: 0.2 });
            });
        }

        // ── Dessin ──
        function dessinerEtoile(x, y, s, rotation) {
            const k = s / 3.2;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rotation);
            ctx.beginPath();
            ctx.moveTo(0, -s);
            ctx.quadraticCurveTo(k * 0.3, -k * 0.3, s, 0);
            ctx.quadraticCurveTo(k * 0.3, k * 0.3, 0, s);
            ctx.quadraticCurveTo(-k * 0.3, k * 0.3, -s, 0);
            ctx.quadraticCurveTo(-k * 0.3, -k * 0.3, 0, -s);
            ctx.fill();
            ctx.restore();
        }

        function boucle(maintenant) {
            const dt = Math.min((maintenant - tempsPrec) / 1000, 0.05);
            tempsPrec = maintenant;
            const f = dt * 60; // facteur « images à 60 fps »

            const origine = canvas.getBoundingClientRect();
            // Canvas masqué (tablette / mobile : display: none) : rien à calculer ni dessiner
            if (origine.width === 0) {
                idAnim = requestAnimationFrame(boucle);
                return;
            }
            semerDerriereLesCometes(origine);

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, largeur, hauteur);
            ctx.globalCompositeOperation = 'lighter';

            for (let i = paillettes.length - 1; i >= 0; i--) {
                const p = paillettes[i];
                p.age += dt;
                if (p.age >= p.vie) {
                    paillettes.splice(i, 1);
                    continue;
                }

                // Légère retombée, freinage, et petit flottement
                p.vx *= 0.97 ** f;
                p.vy = p.vy * 0.97 ** f + 0.012 * f;
                p.x += p.vx * f + Math.sin(p.phase + p.age * 3) * 0.12 * f;
                p.y += p.vy * f;
                p.rotation += 0.02 * f;

                const vieRestante = 1 - p.age / p.vie;
                const scintille = 0.55 + 0.45 * Math.sin(p.phase + p.age * 14);
                const alpha = vieRestante * scintille;

                ctx.fillStyle = p.couleur;

                // Halo doux
                ctx.globalAlpha = alpha * 0.22;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.taille * 2.6, 0, Math.PI * 2);
                ctx.fill();

                // Cœur de la paillette
                ctx.globalAlpha = alpha;
                if (p.etoile) {
                    dessinerEtoile(p.x, p.y, p.taille * (0.6 + 0.4 * scintille), p.rotation);
                } else {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.taille, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            ctx.globalAlpha = 1;
            idAnim = requestAnimationFrame(boucle);
        }
        idAnim = requestAnimationFrame(boucle);

        return () => {
            cancelAnimationFrame(idAnim);
            observateur.disconnect();
        };
    }, []);

    return <canvas ref={canvasRef} className={styles.paillettes} aria-hidden="true" />;
}
