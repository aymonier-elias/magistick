"use client";

// Modèle 3D sur la page produit. Sert aussi de point d'arrivée à l'animation
// venant du catalogue : masqué tant que l'animation est en cours, il signale
// quand son modèle est affiché pour que l'animation vienne s'y poser.

import { useCallback, useRef } from "react";
import { preload } from "react-dom";

// Composants
import Vue3D from "./Vue3D";
import { useTransitionProduit } from "@/components/transition/TransitionProduit";


export default function Modele3DProduit({ idProduit, url, nom }) {
    preload(url, { as: "fetch", crossOrigin: "anonymous" });

    const transition = useTransitionProduit();
    const conteneur = useRef(null);
    const enAttente = transition?.idEnCours === String(idProduit);

    const signalerCible = transition?.signalerCible;
    const pret = useCallback(() => {
        signalerCible?.(idProduit, conteneur.current);
    }, [signalerCible, idProduit]);

    return (
        <div
            ref={conteneur}
            className="produit-modele3d"
            role="img"
            aria-label={`Modèle 3D : ${nom}`}
            style={enAttente ? { visibility: "hidden" } : undefined}
        >
            <Vue3D url={url} cadrageInstantane onPret={pret} />
        </div>
    );
}
