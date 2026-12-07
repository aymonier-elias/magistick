"use client";

import { useEffect, useState } from "react";
import styles from "@/css/global/header.module.css";

export default function AnimationHeader() {
    const [progression, setProgression] = useState(0);

    useEffect(() => {
        const header = document.querySelector("header");

        const calculerScroll = () => {
            const scrollActuel = window.scrollY;
            const hauteurTotale = document.documentElement.scrollHeight - window.innerHeight;

            if (hauteurTotale > 0) {
                setProgression((scrollActuel / hauteurTotale) * 100);
            }

            if (header) {
                if (scrollActuel > 50) header.classList.add(styles.scroll);
                if (scrollActuel < 10) header.classList.remove(styles.scroll);
            }
        };

        window.addEventListener("scroll", calculerScroll);
        calculerScroll();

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