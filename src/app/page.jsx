// Composants
import PageAccueil from "@/components/accueil/PageAccueil";

// Style (tout est limité à .page-accueil : aucun effet sur les autres pages)
import "@/css/accueil/accueil.css";
import "@/css/accueil/sections.css";
import "@/css/accueil/ecoles.css";
import "@/css/accueil/magie.css";


export default function Accueil() {
  return <PageAccueil />;
}
