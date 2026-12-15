"use client";

// Lien d'une carte produit vers sa page, avec l'animation de transition
// (voir TransitionProduit). Ctrl/Cmd/Maj + clic, clic molette, produit sans
// modèle 3D : comportement normal du lien.

import Link from "next/link";

import { useTransitionProduit } from "@/components/transition/TransitionProduit";


export default function LienProduit({ href, idProduit, modele3d, className, ...props }) {
    const transition = useTransitionProduit();

    function clic(evenement) {
        if (!modele3d || !transition) return;
        if (evenement.defaultPrevented || evenement.button !== 0) return;
        if (evenement.metaKey || evenement.ctrlKey || evenement.shiftKey || evenement.altKey) return;

        const carte = evenement.currentTarget.closest(".carte-produit");
        const apercu = carte?.querySelector(".apercu3d");
        if (!carte || !apercu) return;

        if (transition.lancer({ id: idProduit, url: modele3d, lien: href, carte, apercu })) {
            evenement.preventDefault();
        }
    }

    return <Link href={href} className={className} onClick={clic} {...props} />;
}
