import { Audiowide, Fira_Sans } from "next/font/google";

// Composants
import BackToTopBtn from "@/components/global/BackToTopBtn";
import Header from "@/components/global/Header";
import AuraSouris from "@/components/global/EffetSouris";
import Hide from "@/components/global/Hide";
import Footer from "@/components/global/Footer";
import EcranChargement from "@/components/chargement/EcranChargement";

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

export default function RootLayout({ children }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth" className={`${audiowide.variable} ${fira_sans.variable}`}>
      <body>
        {/* <EcranChargement /> */}

        <Hide chemins={["/connexion"]}>
          <Header />
        </Hide>

        <BackToTopBtn />
        <AuraSouris />

        {children}

        <Hide chemins={["/connexion"]}>
          <Footer />
        </Hide>
      </body>
    </html>
  );
}