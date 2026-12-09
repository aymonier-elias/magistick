"use client";

import { useEffect } from "react";

export default function AuraSouris() {
    useEffect(() => {
        const handleMouseMove = (e) => {
            document.documentElement.style.setProperty("--curseur-x", `${e.clientX}px`);
            document.documentElement.style.setProperty("--curseur-y", `${e.clientY}px`);
        };

        window.addEventListener("mousemove", handleMouseMove, { passive: true });
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    return null;
}