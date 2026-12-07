import { Audiowide, Fira_Sans } from "next/font/google";
import "../css/global.css";
import Header from "@/components/global/Header";
import BackToTopBtn from "@/components/global/BackToTopBtn";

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
  description: "Application de gestion de projets",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth" className={`${audiowide.variable} ${fira_sans.variable}`}>
      <body>
        <Header />
        <BackToTopBtn />
        {children}
      </body>
    </html>
  );
}
