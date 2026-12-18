import { Audiowide, Fira_Sans } from "next/font/google";

// Composants
import BackToTopBtn from "@/components/global/BackToTopBtn";
import Header from "@/components/global/Header";
import AuraSouris from "@/components/global/EffetSouris";
import Hide from "@/components/global/Hide";
import Footer from "@/components/global/Footer";
import { FeuillesSite } from "@/components/global/Feuilles";
// Désactivé (voir <EcranChargement /> plus bas) : même non affiché, son import chargeait la 3D sur toutes les pages.
// import EcranChargement from "@/components/chargement/EcranChargement";

// bdd
import { getAccessibilite } from "@/bdd/accessibilite/accessibilite";

// Style
import "@/css/global.css";


const audiowide = Audiowide({
  variable: "--audiowide",
  subsets: ["latin"],
  weight: "400",
});

const fira_sans = Fira_Sans({
  variable: "--fira-sans",
  subsets: ["latin"],
  weight: "400",
});

export const metadata = {
  title: "Magistick",
  description: "Magistick, boutique en ligne de sceptres magiques façonnés à la main.",
};

export default async function RootLayout({ children }) {
  // Préférences d'accessibilité (cookie) -> classes a11y-<option> sur <html>
  const accessibilite = (await getAccessibilite()).map((cle) => `a11y-${cle}`);

  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={[audiowide.variable, fira_sans.variable, ...accessibilite].join(" ")}
    >
      <body>
        {/* <EcranChargement /> */}

        <Hide chemins={["/connexion"]}>
          <Header />
        </Hide>

        <BackToTopBtn />
        <AuraSouris />
        <FeuillesSite />

        {children}

        <Hide chemins={["/connexion", "/personnalisation"]}>
          <Footer />
        </Hide>
      </body>
    </html>
  );
}