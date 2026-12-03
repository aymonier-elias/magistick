"use client";

import { useEffect, useState } from "react";
import styles from "@/css/global/header.module.css";

export default function AnimationHeader() {
    const [progression, setProgression] = useState(0);

    useEffect(() => {
        const calculerScroll = () => {
            const scrollActuel = window.scrollY;
            const hauteurTotale = document.documentElement.scrollHeight - window.innerHeight;

            if (hauteurTotale > 0) {
                setProgression((scrollActuel / hauteurTotale) * 100);
            }
        };

        window.addEventListener("scroll", calculerScroll);
        calculerScroll(); // Calcule dès le chargement de la page

        return () => window.removeEventListener("scroll", calculerScroll);
    }, []);

    return (
        <div className={styles.jaugeConteneur} aria-hidden="true">
            <div
                className={styles.jaugeBarre}
                style={{ width: `${progression}%` }}
            />
        </div>
    );
}