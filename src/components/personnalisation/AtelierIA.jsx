"use client";

// React
import { useEffect, useRef } from "react";

// bdd
import { ajouterSceptreSurMesure } from "@/bdd/panier/actionsSurMesure";

// Style
import "@/css/personnalisation/atelier.css";

// L'atelier (projet IA-sceptre) est un site à part, déjà construit dans public/atelier-ia.
// Ne pas modifier ces fichiers à la main : « npm run site » dans IA-sceptre/frontend les refait.
const ATELIER = "/atelier-ia/index.html";

export default function AtelierIA() {
    const pageRef = useRef(null);
    const cadreRef = useRef(null);

    // C'est la page du site qui défile (header + barre rose) ; l'atelier suit.
    useEffect(() => {
        const page = pageRef.current;
        const cadre = cadreRef.current;
        const entete = document.querySelector("header")?.offsetHeight || 0;
        let nettoyer = () => {};
        page.style.setProperty("--entete", `${entete}px`);

        const brancher = () => {
            nettoyer();
            const fenetre = cadre.contentWindow;
            const racine = cadre.contentDocument?.documentElement;
            if (!racine || !cadre.contentDocument.getElementById("root")) return;

            // Bouton « Ajouter au panier » de l'atelier : même panier que le reste du site
            fenetre.ajouterAuPanier = (json) => ajouterSceptreSurMesure(String(json));

            racine.style.setProperty("--entete", `${entete}px`);
            const defiler = fenetre.scrollTo.bind(fenetre);
            const maxAtelier = () => Math.max(0, racine.scrollHeight - fenetre.innerHeight);
            const maxPage = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            const versAtelier = (y) => (maxPage() ? (y / maxPage()) * maxAtelier() : 0);
            const versPage = (y) => (maxAtelier() ? (y / maxAtelier()) * maxPage() : 0);

            const suivrePage = () => defiler({ top: versAtelier(window.scrollY), behavior: "instant" });

            // Même longueur de défilement dans la page que dans l'atelier
            const mesurer = () => {
                page.style.height = `${window.innerHeight + maxAtelier() - entete}px`;
                suivrePage();
            };

            // Les boutons de l'atelier (étapes, recommencer…) font défiler la page du site
            fenetre.scrollTo = (x, y) => {
                const options = typeof x === "object" ? x : { top: y };
                window.scrollTo({ ...options, top: versPage(options.top ?? 0) });
            };

            // Défilement fait par le navigateur dans l'atelier (clavier, champ sélectionné)
            const suivreAtelier = () => {
                if (Math.abs(fenetre.scrollY - versAtelier(window.scrollY)) > 2) {
                    window.scrollTo({ top: versPage(fenetre.scrollY), behavior: "instant" });
                }
            };

            const taille = new ResizeObserver(mesurer);
            taille.observe(cadre.contentDocument.body);
            window.addEventListener("scroll", suivrePage, { passive: true });
            window.addEventListener("resize", mesurer);
            fenetre.addEventListener("scroll", suivreAtelier, { passive: true });
            mesurer();

            nettoyer = () => {
                taille.disconnect();
                window.removeEventListener("scroll", suivrePage);
                window.removeEventListener("resize", mesurer);
            };
        };

        cadre.addEventListener("load", brancher);
        if (cadre.contentDocument?.readyState === "complete") brancher();

        return () => {
            cadre.removeEventListener("load", brancher);
            nettoyer();
        };
    }, []);

    return (
        <main ref={pageRef} className="page-atelier">
            <iframe ref={cadreRef} src={ATELIER} title="Atelier de création de sceptre" />
        </main>
    );
}
