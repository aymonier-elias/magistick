"use client";

// React
import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";


export default function BackToTopBtn() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const gererScroll = () => {
            setVisible(window.scrollY > 300);
        };

        window.addEventListener("scroll", gererScroll);
        return () => window.removeEventListener("scroll", gererScroll);
    }, []);

    const remonterEnHaut = () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    return (
        <button
            type="button"
            onClick={remonterEnHaut}
            aria-label="Retourner en haut"
            className={`back-to-top ${visible ? "show" : ""}`}
        >
            <ArrowUp className="back-to-top_arrow" />
        </button>
    );
}