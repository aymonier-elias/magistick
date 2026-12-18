"use client";

// Feuilles roses de l'arbre, emportées de temps en temps par un petit coup de vent, en fond des pages.
// Entre deux coups de vent, le canvas ne calcule rien du tout.
//
// <FeuillesSite /> : dans layout.jsx, derrière le contenu de toutes les pages.
// <Feuilles />     : dans une page qui a son propre fond opaque (accueil, À propos, Contact).
//                    Le parent doit être en position: relative.

// Next / React
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Style
import "@/css/global/feuilles.css";

// Pages qui placent elles-mêmes leurs feuilles
const PAGES_A_PART = ["/", "/propos", "/contact", "/personnalisation"];

// Réglages (secondes de calme entre deux coups de vent, feuilles par coup de vent)
const DISCRET = { pause: [8, 14], feuilles: [4, 7] };
const CONTACT = { pause: [6, 11], feuilles: [7, 11] };
const OPACITE = [0.3, 0.7]; // des feuilles les plus lointaines aux plus proches

const hasard = (a, b) => a + Math.random() * (b - a);

// Une feuille peinte une seule fois par couleur, puis recopiée
function peindreFeuille([clair, fonce]) {
    const image = document.createElement("canvas");
    image.width = 48;
    image.height = 80;
    const c = image.getContext("2d");
    const degrade = c.createLinearGradient(0, 0, 48, 80);
    degrade.addColorStop(0, clair);
    degrade.addColorStop(1, fonce);
    c.fillStyle = degrade;
    c.beginPath();
    c.moveTo(24, 2);
    c.bezierCurveTo(50, 22, 46, 56, 24, 70);
    c.bezierCurveTo(2, 56, -2, 22, 24, 2);
    c.fill();
    c.strokeStyle = "rgba(80, 5, 50, 0.45)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(24, 8);
    c.quadraticCurveTo(26, 50, 24, 79);
    c.stroke();
    return image;
}

function animer(toile, { pause, feuilles: quantite }, derriere) {
    const c = toile.getContext("2d");
    const images = [["#ffb0d8", "#d94f9b"], ["#f47fc0", "#b02f80"], ["#ffd0e8", "#e06aae"]].map(peindreFeuille);
    let largeur = 0, hauteur = 0, visible = false, feuilles = [], boucle = 0, minuteur = 0, avant = 0, defilement = 0;

    const mesurer = () => {
        const densite = Math.min(1.5, window.devicePixelRatio || 1);
        largeur = toile.offsetWidth;
        hauteur = toile.offsetHeight;
        toile.width = largeur * densite;
        toile.height = hauteur * densite;
        c.setTransform(densite, 0, 0, densite, 0, 0);
    };

    const dessiner = (temps) => {
        const t = temps / 1000, dt = Math.min(0.05, t - avant);
        const decalage = window.scrollY - defilement;
        avant = t;
        defilement = window.scrollY;
        c.clearRect(0, 0, largeur, hauteur);

        feuilles = feuilles.filter((f) => f.x < largeur + 40 && f.y < hauteur + 60 && f.age < f.duree);
        for (const f of feuilles) {
            f.age += dt;
            if (f.age < 0) continue; // pas encore partie
            // le vent pousse par bouffées, la feuille se balance en tombant
            const vent = 0.75 + 0.45 * Math.sin(f.age * 1.3 + f.phase);
            f.x += f.vitesse * vent * dt;
            f.y += (f.chute + 26 * Math.sin(f.age * 2.1 + f.phase)) * dt - decalage * f.pres;
            const taille = 11 + 13 * f.pres;
            c.save();
            c.globalAlpha = (OPACITE[0] + (OPACITE[1] - OPACITE[0]) * f.pres) * Math.min(1, f.age * 1.5, (f.duree - f.age) / 1.5);
            c.translate(f.x, f.y);
            c.rotate(f.phase + f.age * f.rotation + 0.6 * Math.sin(f.age * 1.7 + f.phase));
            c.scale(0.25 + 0.75 * Math.abs(Math.cos(f.age * 1.9 + f.phase)), 1); // elle se retourne
            c.drawImage(images[f.image], -taille * 0.3, -taille * 0.5, taille * 0.6, taille);
            c.restore();
        }

        if (feuilles.length) boucle = requestAnimationFrame(dessiner);
        else {
            c.clearRect(0, 0, largeur, hauteur);
            boucle = 0;
            programmer(hasard(...pause));
        }
    };

    const souffler = () => {
        if (!visible) return programmer(hasard(...pause)); // section hors de l'écran : on attend
        // Feuilles de l'arbre de la bannière (Hero) s'il est à l'écran, sinon elles arrivent par la gauche
        const banniere = document.querySelector('img[src$="/hero.webp"]')?.getBoundingClientRect();
        const arbre = banniere && banniere.bottom > 160;
        const nombre = Math.max(2, Math.round(hasard(...quantite) * (largeur < 700 ? 0.5 : 1)));
        for (let i = 0; i < nombre; i++) {
            const depuisArbre = arbre && i % 3 !== 0;
            feuilles.push({
                x: depuisArbre ? banniere.width * hasard(0.36, 0.52) : -30,
                // derrière la bannière on ne les verrait pas : elles partent de son bord
                y: depuisArbre ? (derriere ? banniere.bottom + hasard(-10, 60) : banniere.top + banniere.height * hasard(0.2, 0.5))
                    : hauteur * hasard(0.05, 0.75),
                pres: hasard(0.15, 1),
                vitesse: hasard(70, 150),
                chute: hasard(22, 55),
                rotation: hasard(-0.7, 0.7),
                phase: hasard(0, Math.PI * 2),
                image: Math.floor(hasard(0, 3)),
                age: -hasard(0, 2.2), // départs décalés
                duree: hasard(8, 13),
            });
        }
        if (!boucle) {
            avant = performance.now() / 1000;
            defilement = window.scrollY;
            boucle = requestAnimationFrame(dessiner);
        }
    };

    const programmer = (secondes) => {
        clearTimeout(minuteur);
        minuteur = setTimeout(souffler, secondes * 1000);
    };

    // Page Contact : un coup de vent de plus quand l'enveloppe s'envole
    const enveloppe = document.querySelector(".enveloppe");
    let partie = false;
    const observateur = new MutationObserver(() => {
        const envoyee = enveloppe.classList.contains("enveloppe-envoyee");
        if (envoyee && !partie) programmer(2.3);
        partie = envoyee;
    });
    if (enveloppe) observateur.observe(enveloppe, { attributes: true, attributeFilter: ["class"] });

    const taille = new ResizeObserver(mesurer);
    taille.observe(toile);
    mesurer();
    const ecran = new IntersectionObserver(([entree]) => { visible = entree.isIntersecting; });
    ecran.observe(toile);
    programmer(1.5);

    return () => {
        cancelAnimationFrame(boucle);
        clearTimeout(minuteur);
        observateur.disconnect();
        taille.disconnect();
        ecran.disconnect();
    };
}

function Toile({ reglages, derriere = false }) {
    const toile = useRef(null);

    useEffect(() => {
        // Pas de feuilles si les animations sont réduites (système ou paramètres du profil)
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches
            || document.documentElement.classList.contains("a11y-mouvement")) return;
        return animer(toile.current, reglages, derriere);
    }, [reglages, derriere]);

    return <canvas ref={toile} />;
}

export default function Feuilles({ contact = false }) {
    return (
        <div className="feuilles" aria-hidden="true">
            <Toile reglages={contact ? CONTACT : DISCRET} />
        </div>
    );
}

export function FeuillesSite() {
    const chemin = usePathname();
    if (PAGES_A_PART.includes(chemin)) return null;

    return (
        <div className="feuilles-site" aria-hidden="true">
            <Toile key={chemin} reglages={DISCRET} derriere />
        </div>
    );
}
