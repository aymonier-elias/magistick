"use client";

// Transition animée catalogue -> page produit.
//
// Déroulement :
// 1. Clic sur une carte (LienProduit) : un calque fixe reprend la carte à sa
//    place exacte, avec son propre canvas 3D (modèle déjà en cache).
// 2. Une fois ce canvas affiché, la carte s'agrandit jusqu'à couvrir l'écran,
//    ne laissant que le modèle 3D, et la navigation démarre en arrière-plan.
// 3. Quand la page produit a affiché son propre modèle (Modele3DProduit), le
//    modèle du calque rejoint sa place sur la page pendant que le fond
//    s'efface, puis le calque disparaît et le canvas de la page prend le relais.
//
// Pas d'animation (navigation normale) : mouvements réduits (préférence du
// système ou option d'accessibilité du site), Ctrl/Cmd/Maj + clic, produit sans
// modèle 3D. Si la page ne répond pas, le calque s'efface après DELAI_PAGE.
//
// Le calque est rendu dans <html>, hors de <body> : il échappe ainsi au zoom
// de l'option « Agrandir le texte », et les positions mesurées dans la page
// (getBoundingClientRect) s'y appliquent telles quelles.

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";

// Composants
import Vue3D from "@/components/catalogue/Vue3D";

// Style
import "@/css/global/transitionProduit.css";


const DUREE_OUVERTURE = 0.6;     // secondes : carte -> plein écran
const DUREE_FERMETURE = 0.8;     // secondes : plein écran -> place sur la page
const DELAI_CALQUE = 1000;       // ms : canvas du calque pas prêt -> navigation sans animation
const DELAI_PAGE = 10000;        // ms : page produit pas prête -> on efface le calque
const TAILLE_PLEIN_ECRAN = 0.8;  // côté du modèle en plein écran (fraction du plus petit côté)
const RAYON_CARTE = 18;          // px, comme .carte-produit

const Contexte = createContext(null);

export function useTransitionProduit() {
    return useContext(Contexte);
}

const rectDe = (element) => {
    const r = element.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
};

const interpoler = (a, b, p) => ({
    left: a.left + (b.left - a.left) * p,
    top: a.top + (b.top - a.top) * p,
    width: a.width + (b.width - a.width) * p,
    height: a.height + (b.height - a.height) * p,
});

const placer = (element, r) => {
    element.style.left = `${r.left}px`;
    element.style.top = `${r.top}px`;
    element.style.width = `${r.width}px`;
    element.style.height = `${r.height}px`;
};

const mouvementsReduits = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("a11y-mouvement");


export default function TransitionProduit({ children }) {
    const router = useRouter();
    const pathname = usePathname();

    // Transition affichée : { id, url, carte, apercu } (positions de départ)
    const [anim, setAnim] = useState(null);

    const fond = useRef(null);
    const modele = useRef(null);
    // État courant, hors React (lu par les rappels GSAP et les minuteries)
    const etat = useRef(null);

    // Fin : on retire le calque. Le canvas de la page produit réapparaît dans
    // le même rendu (voir idEnCours).
    const terminer = useCallback(() => {
        const e = etat.current;
        if (e) {
            e.minuteries.forEach(clearTimeout);
            e.tween?.kill();
        }
        etat.current = null;
        setAnim(null);
    }, []);

    // Abandon (page trop lente, erreur, retour arrière) : fondu puis fin
    const annuler = useCallback(() => {
        const e = etat.current;
        if (!e || e.annule) return;
        e.annule = true;
        e.tween?.kill();
        e.tween = gsap.to([fond.current, modele.current], { opacity: 0, duration: 0.3, onComplete: terminer });
    }, [terminer]);

    // Étape 3 : dès que le plein écran est atteint ET que la page est prête
    const fermer = useCallback(() => {
        const e = etat.current;
        if (!e || !e.ouvert || !e.cible || e.fermeture || e.annule) return;
        if (!e.cible.isConnected) return annuler();
        e.fermeture = true;

        // Cible hors de l'écran : on fait défiler la page (invisible, sous le
        // calque) pour que le modèle se pose là où on le voit
        const r = e.cible.getBoundingClientRect();
        const hauteur = window.innerHeight;
        if (r.top < 0 || r.bottom > hauteur) {
            window.scrollTo({
                top: window.scrollY + r.top - Math.max(0, (hauteur - r.height) / 2),
                behavior: "instant",
            });
        }

        // La cible est remesurée à chaque image : l'animation suit la page
        // même si sa mise en page bouge encore (images, polices...)
        const depart = rectDe(modele.current);
        const progression = { v: 0 };
        e.tween = gsap
            .timeline({ onComplete: terminer })
            .to(progression, {
                v: 1,
                duration: DUREE_FERMETURE,
                ease: "power3.inOut",
                onUpdate: () => placer(modele.current, interpoler(depart, rectDe(e.cible), progression.v)),
            }, 0)
            .to(fond.current, { opacity: 0, duration: DUREE_FERMETURE * 0.7, ease: "power1.inOut" }, DUREE_FERMETURE * 0.2);
    }, [annuler, terminer]);

    // Étape 2 : le canvas du calque affiche le modèle -> plein écran + navigation
    const ouvrir = useCallback(() => {
        const e = etat.current;
        if (!e || e.navigue) return;
        e.navigue = true;

        fond.current.style.visibility = "visible";
        modele.current.style.visibility = "visible";

        router.push(e.lien);
        e.minuteries.push(setTimeout(annuler, DELAI_PAGE));

        const largeur = window.innerWidth;
        const hauteur = window.innerHeight;
        const cote = Math.min(largeur, hauteur) * TAILLE_PLEIN_ECRAN;
        const pleinEcran = { left: 0, top: 0, width: largeur, height: hauteur };
        const centre = { left: (largeur - cote) / 2, top: (hauteur - cote) / 2, width: cote, height: cote };

        const progression = { v: 0 };
        e.tween = gsap.to(progression, {
            v: 1,
            duration: DUREE_OUVERTURE,
            ease: "power3.inOut",
            onUpdate: () => {
                placer(fond.current, interpoler(e.carte, pleinEcran, progression.v));
                fond.current.style.borderRadius = `${RAYON_CARTE * (1 - progression.v)}px`;
                placer(modele.current, interpoler(e.apercu, centre, progression.v));
            },
            onComplete: () => {
                e.ouvert = true;
                fermer();
            },
        });
    }, [router, annuler, fermer]);

    // Étape 1, appelée au clic sur une carte. Renvoie false si l'animation
    // n'a pas lieu : le lien navigue alors normalement.
    const lancer = useCallback(({ id, url, lien, carte, apercu }) => {
        if (etat.current || mouvementsReduits()) return false;

        const e = {
            id: String(id),
            lien,
            origine: window.location.pathname,
            carte: rectDe(carte),
            apercu: rectDe(apercu),
            minuteries: [],
        };
        etat.current = e;

        // Canvas du calque qui ne démarre pas (WebGL indisponible...) : on navigue sans animation
        e.minuteries.push(setTimeout(() => {
            if (etat.current === e && !e.navigue) {
                router.push(lien);
                terminer();
            }
        }, DELAI_CALQUE));

        setAnim({ id: e.id, url, carte: e.carte, apercu: e.apercu });
        return true;
    }, [router, terminer]);

    // Appelée par la page produit quand son modèle 3D est affiché
    const signalerCible = useCallback((id, element) => {
        const e = etat.current;
        if (!e || e.id !== String(id)) return;
        e.cible = element;
        fermer();
    }, [fermer]);

    // Position de départ du calque, avant le premier affichage
    useLayoutEffect(() => {
        if (!anim) return;
        placer(fond.current, anim.carte);
        fond.current.style.borderRadius = `${RAYON_CARTE}px`;
        placer(modele.current, anim.apercu);
    }, [anim]);

    // Navigation ailleurs pendant l'animation (ex. bouton Précédent) : on abandonne
    useEffect(() => {
        const e = etat.current;
        if (e?.navigue && pathname !== e.lien && pathname !== e.origine) annuler();
    }, [pathname, annuler]);

    useEffect(() => {
        window.addEventListener("popstate", annuler);
        return () => window.removeEventListener("popstate", annuler);
    }, [annuler]);

    const valeur = useMemo(
        () => ({ lancer, signalerCible, idEnCours: anim?.id ?? null }),
        [lancer, signalerCible, anim]
    );

    return (
        <Contexte.Provider value={valeur}>
            {children}

            {anim &&
                createPortal(
                    <div className="transition-produit" aria-hidden="true">
                        <div ref={fond} className="transition-produit-fond" />
                        <div ref={modele} className="transition-produit-modele">
                            <Vue3D url={anim.url} cadrageInstantane onPret={ouvrir} />
                        </div>
                    </div>,
                    document.documentElement
                )}
        </Contexte.Provider>
    );
}
