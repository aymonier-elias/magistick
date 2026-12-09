"use client";

// React
import { useId } from 'react';

// Style
import '@/css/catalogue/catalogue.css';


function EtoileQuatreBranches({ tauxRemplissage }) {
    const idGradient = useId();
    const pourcentage = Math.round(tauxRemplissage * 100);
    const estPleine = tauxRemplissage >= 1;
    const estVide = tauxRemplissage <= 0;

    return (
        <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={`etoile-4branches ${estPleine ? "pleine" : estVide ? "vide" : "partielle"}`}
        >
            {/* Dégradé net pour couper l'étoile exactement au bon pourcentage */}
            {!estPleine && !estVide && (
                <defs>
                    <linearGradient id={idGradient} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset={`${pourcentage}%`} stopColor="var(--rose)" />
                        <stop offset={`${pourcentage}%`} stopColor="transparent" />
                    </linearGradient>
                </defs>
            )}

            <path
                d="M12 1.5 L14.4 9.6 L22.5 12 L14.4 14.4 L12 22.5 L9.6 14.4 L1.5 12 L9.6 9.6 Z"
                fill={
                    estPleine
                        ? "var(--rose)"
                        : estVide
                            ? "none"
                            : `url(#${idGradient})`
                }
                stroke="var(--rose)"
                strokeWidth="1.75"
                strokeLinejoin="round"
            />
        </svg>
    );
}

// Note sur 5 avec découpe précise (ex. 4,7 -> 4 pleines + 1 remplie à 70%)
export default function Etoiles({ note, nombreAvis }) {
    const noteValide = Math.min(Math.max(Number(note) || 0, 0), 5);

    return (
        <span
            className="carte-etoiles"
            title={nombreAvis ? `${note} / 5 (${nombreAvis} avis)` : "Pas encore d'avis"}
            aria-label={nombreAvis ? `Note de ${note} sur 5 basée sur ${nombreAvis} avis` : "Pas encore d'avis"}
        >
            {[0, 1, 2, 3, 4].map((index) => {
                // Calcule le remplissage entre 0 et 1 pour chaque étoile
                const taux = Math.min(Math.max(noteValide - index, 0), 1);
                return <EtoileQuatreBranches key={index} tauxRemplissage={taux} />;
            })}
        </span>
    );
}