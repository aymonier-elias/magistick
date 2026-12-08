"use client";

// React
import { useEffect, useRef, useState } from "react";

// Style
import styles from "@/css/global/header.module.css";


export default function AnimationHeader() {
    const [progression, setProgression] = useState(0);
    const conteneurRef = useRef(null);

    useEffect(() => {
        const header = document.querySelector("header");

        const calculerScroll = () => {
            const scrollActuel = window.scrollY || document.documentElement.scrollTop;
            const hauteurPage = Math.max(
                document.body.scrollHeight,
                document.documentElement.scrollHeight
            );
            const hauteurMaxScroll = hauteurPage - window.innerHeight;

            if (hauteurMaxScroll > 0) {
                setProgression(Math.min(Math.max(scrollActuel / hauteurMaxScroll, 0), 1));
            }

            if (header) {
                if (scrollActuel > 50) header.classList.add(styles.scroll);
                if (scrollActuel < 10) header.classList.remove(styles.scroll);
            }
        };

        window.addEventListener("scroll", calculerScroll, { passive: true });
        window.addEventListener("resize", calculerScroll);
        calculerScroll();

        return () => {
            window.removeEventListener("scroll", calculerScroll);
            window.removeEventListener("resize", calculerScroll);
        };
    }, []);

    // Permet de cliquer et glisser la barre (ou cliquer sur le rail)
    const demarrerDrag = (e) => {
        e.preventDefault();
        if (!conteneurRef.current) return;

        document.body.style.userSelect = "none";
        const rectConteneur = conteneurRef.current.getBoundingClientRect();
        const barreEl = conteneurRef.current.firstElementChild;
        const rectBarre = barreEl.getBoundingClientRect();

        // Vérifie si on clique directement sur la barre rose ou à côté sur le rail
        const cliqueSurBarre =
            e.clientY >= rectBarre.top && e.clientY <= rectBarre.bottom;

        // Si on clique sur la barre, on garde l'endroit précis où on l'a attrapée ;
        // sinon (clic sur le rail), on centre la barre sous la souris
        const decalageY = cliqueSurBarre
            ? e.clientY - rectBarre.top
            : rectBarre.height / 2;

        const deplacer = (event) => {
            const hauteurDispo = rectConteneur.height - rectBarre.height;
            if (hauteurDispo <= 0) return;

            const topSouhaite = event.clientY - rectConteneur.top - decalageY;
            const ratio = Math.min(Math.max(topSouhaite / hauteurDispo, 0), 1);

            const hauteurMaxScroll =
                Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) -
                window.innerHeight;

            window.scrollTo({ top: ratio * hauteurMaxScroll, behavior: "instant" });
        };

        const arreterDrag = () => {
            document.body.style.userSelect = "";
            window.removeEventListener("mousemove", deplacer);
            window.removeEventListener("mouseup", arreterDrag);
        };

        // On ne déplace immédiatement que si on a cliqué sur le rail vide (pas sur la barre)
        if (!cliqueSurBarre) {
            deplacer(e);
        }

        window.addEventListener("mousemove", deplacer);
        window.addEventListener("mouseup", arreterDrag);
    };

    const taille = 12 + Math.sin(progression * Math.PI) * 16;
    const positionTop = progression * (100 - taille);

    return (
        <div
            ref={conteneurRef}
            onMouseDown={demarrerDrag}
            className="jauge-scroll-conteneur"
            aria-hidden="true"
        >
            <div
                className="jauge-scroll-barre"
                style={{
                    top: `${positionTop}%`,
                    height: `${taille}%`,
                }}
            />
        </div>
    );
}