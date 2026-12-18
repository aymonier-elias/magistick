"use client";

// Sur tablette et téléphone (≤ 900px), les filtres sont repliés derrière un bouton « Filtres »
// pour que les produits arrivent tout de suite. Sur ordinateur le bouton est caché et
// les filtres restent toujours visibles (css/catalogue/catalogue.css).

// React
import { useState } from "react";
import { SlidersHorizontal, ChevronDown } from "lucide-react";


export default function FiltresRepliables({ children, actifs = 0 }) {
    const [ouvert, setOuvert] = useState(false);

    return (
        <div className={`filtres-repliables${ouvert ? " filtres-ouverts" : ""}`}>
            <button
                type="button"
                className="filtres-bouton aura-bordure"
                aria-expanded={ouvert}
                aria-controls="catalogue-filtres-contenu"
                onClick={() => setOuvert((o) => !o)}
            >
                <SlidersHorizontal size={18} aria-hidden="true" />
                Filtres
                {actifs > 0 && <span className="filtres-compte">{actifs}</span>}
                <ChevronDown size={18} aria-hidden="true" className="filtres-chevron" />
            </button>

            <div id="catalogue-filtres-contenu" className="filtres-contenu">
                {children}
            </div>
        </div>
    );
}
