"use client";

// Fait apparaître son contenu (fondu + montée) quand il entre dans l'écran.

// React
import { useEffect, useRef, useState } from "react";


export default function Apparition({ children, className = "", delai = 0 }) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const observateur = new IntersectionObserver(
            ([entree]) => {
                if (entree.isIntersecting) {
                    setVisible(true);
                    observateur.disconnect();
                }
            },
            { threshold: 0.2 }
        );
        observateur.observe(ref.current);
        return () => observateur.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className={`apparition ${visible ? "apparition-visible" : ""} ${className}`}
            style={{ transitionDelay: `${delai}ms` }}
        >
            {children}
        </div>
    );
}
