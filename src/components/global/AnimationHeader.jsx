"use client";

import { useEffect, useRef } from "react";
import styles from "@/css/global/header.module.css";

export default function AnimationHeader() {
    const barreRef = useRef(null);

    useEffect(() => {
        const header = document.querySelector("header");
        let ticking = false;

        const mettreAJour = () => {
            const scrollActuel = window.scrollY;
            const hauteurTotale = document.documentElement.scrollHeight - window.innerHeight;

            if (barreRef.current && hauteurTotale > 0) {
                const ratio = Math.min(Math.max(scrollActuel / hauteurTotale, 0), 1);
                barreRef.current.style.transform = `scaleX(${ratio})`;
            }

            if (header) {
                header.classList.toggle(styles.scroll, scrollActuel > 20);
            }

            ticking = false;
        };

        const auScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(mettreAJour);
                ticking = true;
            }
        };

        window.addEventListener("scroll", auScroll, { passive: true });
        mettreAJour();

        return () => window.removeEventListener("scroll", auScroll);
    }, []);

    return (
        <div className={styles.jaugeConteneur} aria-hidden="true">
            <div ref={barreRef} className={styles.jaugeBarre} />
        </div>
    );
}