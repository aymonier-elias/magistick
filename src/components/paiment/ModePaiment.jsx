'use client';

import { useState } from "react";

export default function ModePaiment() {
    const [mode, setMode] = useState("cart")

    return (
        <div className="modes-paiment">
            <button className={mode === "cart" ? "actif" : undefined} onClick={() => setMode("cart")}>
                <p>Carte</p>
                <ul>
                    <li>Visa</li>
                    <li>MC</li>
                    <li>AMEX</li>
                </ul>
                <span></span>
            </button>
            <button className={mode === "virement" ? "actif" : undefined} onClick={() => setMode("virement")}>
                <p>Virement</p>
                <p>Sous 2 à 3 jours</p>
                <span></span>
            </button>
            <button className={mode === "cheque" ? "actif" : undefined} onClick={() => setMode("cheque")}>
                <p>Chèque</p>
                <p>À l&apos;atelier</p>
                <span></span>
            </button>
        </div>
    );
}
