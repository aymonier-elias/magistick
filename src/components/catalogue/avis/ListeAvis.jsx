"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import Etoiles from "@/components/catalogue/Etoiles";

export default function ListeAvis({ avis = [], parPage = 4 }) {
    const [visibles, setVisibles] = useState(parPage);

    const avisVisibles = avis.slice(0, visibles);
    const restants = avis.length - visibles;

    return (
        <>
            <ul className="produit-avis-liste">
                {avisVisibles.map((item) => (
                    <li key={item.id} className="produit-avis-carte">
                        <div className="produit-avis-carte-haut">
                            <strong>{item.auteur}</strong>
                            <Etoiles note={item.note} />
                        </div>
                        <div
                            className="produit-avis-texte"
                            dangerouslySetInnerHTML={{ __html: item.html }}
                        />
                    </li>
                ))}
            </ul>

            {restants > 0 ? (
                <button
                    type="button"
                    className="produit-avis-voir-plus"
                    onClick={() => setVisibles((n) => n + parPage)}
                >
                    Voir plus d&apos;avis ({restants} restant{restants > 1 ? "s" : ""})
                    <ChevronDown size={16} aria-hidden="true" />
                </button>
            ) : avis.length > parPage ? (
                <button
                    type="button"
                    className="produit-avis-voir-plus"
                    onClick={() => setVisibles(parPage)}
                >
                    Réduire les avis
                    <ChevronUp size={16} aria-hidden="true" />
                </button>
            ) : null}
        </>
    );
}