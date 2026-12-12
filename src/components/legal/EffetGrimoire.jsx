"use client";

import { useEffect, useRef, useState } from "react";

const VARIANTES = {
    mentions: {
        surtitreRepos: "Fin du parchemin officiel",
        surtitreActif: "Serment enregistré dans les archives",
        titreRepos: "Apposer votre sceau arcanique",
        titreActif: "Pacte scellé • Lecture approuvée",
        descRepos:
            "Touchez le sceau runique pour attester avoir pris connaissance des mentions légales du grimoire.",
        descActif:
            "Les arcanes de MagiStick ont validé votre passage. Vous pouvez explorer la boutique en toute sérénité.",
    },
    cgv: {
        surtitreRepos: "Clôture du parchemin marchand",
        surtitreActif: "Serment commercial enregistré",
        titreRepos: "Sceller les conditions de vente",
        titreActif: "Conditions approuvées • Pacte marchand scellé",
        descRepos:
            "Touchez l'astrolabe arcanique pour confirmer avoir pris connaissance des conditions générales de vente.",
        descActif:
            "Votre accord astral a été gravé. Vous pouvez commander vos artefacts en toute confiance.",
    },
    confidentialite: {
        surtitreRepos: "Sanctuaire des secrets arcaniques",
        surtitreActif: "Protection des données activée",
        titreRepos: "Activer le bouclier de confidentialité",
        titreActif: "Sanctuaire scellé • Secrets protégés",
        descRepos:
            "Touchez l'œil d'améthyste pour attester avoir pris connaissance de la politique de confidentialité.",
        descActif:
            "Vos données personnelles sont placées sous la garde des arcanes de MagiStick.",
    },
};

export default function EffetGrimoire({ variante = "mentions" }) {
    const [pacteScelle, setPacteScelle] = useState(false);
    const textes = VARIANTES[variante] || VARIANTES.mentions;

    const anneauRef = useRef(null);
    const etoileRef = useRef(null);
    const survolRef = useRef(false);
    const scelleRef = useRef(false);

    useEffect(() => {
        scelleRef.current = pacteScelle;
    }, [pacteScelle]);

    // 1. Halo lumineux qui suit le curseur sur toutes les cartes légales
    useEffect(() => {
        const cartes = document.querySelectorAll(
            ".mentions-carte, .mentions-avertissement, .cgv-carte, .cgv-avertissement, .confidentialite-carte, .confidentialite-avertissement, .sceau-carte"
        );

        const gererMouvement = (e) => {
            const carte = e.currentTarget;
            const rect = carte.getBoundingClientRect();
            carte.style.setProperty("--souris-x", `${e.clientX - rect.left}px`);
            carte.style.setProperty("--souris-y", `${e.clientY - rect.top}px`);
        };

        cartes.forEach((carte) => carte.addEventListener("mousemove", gererMouvement));
        return () => {
            cartes.forEach((carte) => carte.removeEventListener("mousemove", gererMouvement));
        };
    }, []);

    // 2. Rotation continue des anneaux sans saut au survol
    useEffect(() => {
        let angleAnneau = 0;
        let angleEtoile = 0;
        let vitesseActuelle = 0.25;
        let frameId;

        const animer = () => {
            const vitesseCible = survolRef.current || scelleRef.current ? 1.1 : 0.25;
            vitesseActuelle += (vitesseCible - vitesseActuelle) * 0.06;

            angleAnneau = (angleAnneau + vitesseActuelle) % 360;
            angleEtoile = (angleEtoile - vitesseActuelle * 0.75) % 360;

            if (anneauRef.current) {
                anneauRef.current.setAttribute("transform", `rotate(${angleAnneau} 80 80)`);
            }
            if (etoileRef.current) {
                etoileRef.current.setAttribute("transform", `rotate(${angleEtoile} 80 80)`);
            }

            frameId = requestAnimationFrame(animer);
        };

        frameId = requestAnimationFrame(animer);
        return () => cancelAnimationFrame(frameId);
    }, []);

    const motifSceau = () => {
        if (variante === "cgv") {
            return (
                <>
                    <g ref={etoileRef}>
                        <rect
                            x="42"
                            y="42"
                            width="76"
                            height="76"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            fill="none"
                        />
                        <rect
                            x="42"
                            y="42"
                            width="76"
                            height="76"
                            transform="rotate(45 80 80)"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            fill="none"
                        />
                    </g>
                    <polygon
                        points="80,58 86,74 102,80 86,86 80,102 74,86 58,80 74,74"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        className="sceau-cristal"
                    />
                </>
            );
        }

        if (variante === "confidentialite") {
            return (
                <>
                    {/* Pentagone / sanctuaire rotatif + Œil de protection central */}
                    <g ref={etoileRef}>
                        <polygon
                            points="80,25 132,63 112,124 48,124 28,63"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            fill="none"
                        />
                        <circle
                            cx="80"
                            cy="80"
                            r="42"
                            stroke="currentColor"
                            strokeWidth="1"
                            strokeDasharray="3 5"
                        />
                    </g>
                    {/* Contour de l'œil protecteur */}
                    <path
                        d="M52 80 Q80 56 108 80 Q80 104 52 80 Z"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        fill="none"
                    />
                    {/* Pupille / cristal central */}
                    <circle
                        cx="80"
                        cy="80"
                        r="8"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="sceau-cristal"
                    />
                </>
            );
        }

        return (
            <>
                <g ref={etoileRef}>
                    <polygon
                        points="80,26 126,106 34,106"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        fill="none"
                    />
                    <polygon
                        points="80,134 126,54 34,54"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        fill="none"
                    />
                </g>
                <polygon
                    points="80,62 94,80 80,98 66,80"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="sceau-cristal"
                />
            </>
        );
    };

    return (
        <section className="sceau-zone" aria-label="Validation du grimoire">
            <div className={`sceau-carte sceau-variante-${variante}`}>
                <p className="sceau-surtitre">
                    {pacteScelle ? textes.surtitreActif : textes.surtitreRepos}
                </p>

                <button
                    type="button"
                    onClick={() => setPacteScelle((prev) => !prev)}
                    onMouseEnter={() => { survolRef.current = true; }}
                    onMouseLeave={() => { survolRef.current = false; }}
                    className={`sceau-bouton ${pacteScelle ? "scelle" : ""}`}
                    aria-pressed={pacteScelle}
                >
                    <span className="sceau-onde" aria-hidden="true" />

                    <svg
                        className="sceau-svg"
                        viewBox="0 0 160 160"
                        fill="none"
                        aria-hidden="true"
                    >
                        <circle
                            ref={anneauRef}
                            cx="80"
                            cy="80"
                            r="72"
                            stroke="currentColor"
                            strokeWidth="1.2"
                            strokeDasharray={variante === "confidentialite" ? "6 4" : variante === "cgv" ? "2 7" : "4 6"}
                        />
                        <circle
                            cx="80"
                            cy="80"
                            r="58"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeOpacity="0.6"
                        />
                        {motifSceau()}
                    </svg>
                </button>

                <h3 className="sceau-titre">
                    {pacteScelle ? textes.titreActif : textes.titreRepos}
                </h3>
                <p className="sceau-description">
                    {pacteScelle ? textes.descActif : textes.descRepos}
                </p>
            </div>
        </section>
    );
}