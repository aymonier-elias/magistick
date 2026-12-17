// React
import { Suspense } from "react";

// Composants
import PageAccueil from "@/components/accueil/PageAccueil";
import Incontournables, { IncontournablesAttente } from "@/components/accueil/Incontournables";

// Style (tout est limité à .page-accueil : aucun effet sur les autres pages)
import "@/css/accueil/accueil.css";
import "@/css/accueil/sections.css";
import "@/css/accueil/ecoles.css";
import "@/css/accueil/magie.css";
// Cartes produit des incontournables (mêmes styles que le catalogue)
import "@/css/catalogue/catalogue.css";


export default function Accueil() {
  // Les produits viennent de la boutique : la page s'affiche tout de suite, eux arrivent dès qu'ils sont prêts
  return (
    <PageAccueil
      incontournables={<Suspense fallback={<IncontournablesAttente />}><Incontournables /></Suspense>}
    />
  );
}
