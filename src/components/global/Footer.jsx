// React
import Link from "next/link";

// Composants
import FooterLinks from "./FooterLinks";
import Logo from "../svg/Logo";

// Style
import "@/css/global/footer.css";

// Liens de navigation
const LIENS_NAV = [
    { href: "/", libelle: "Accueil" },
    { href: "/catalogue", libelle: "Catalogue" },
    { href: "/propos", libelle: "À propos" },
    { href: "/contact", libelle: "Contact" },
    { href: "/panier", libelle: "Panier" },
    { href: "/favoris", libelle: "Favoris" },
];
const LIENS_LEGAL = [
    { href: "/faq", libelle: "FAQ" },
    { href: "/mentions-legales", libelle: "Mentions légales" },
    { href: "/conditions-generales", libelle: "Conditions générales de vente" },
    { href: "/politique-confidentialite", libelle: "Politique de confidentialité" },
];
// Réseaux sociaux (href "#" : comptes pas encore créés)
const LIENS_SOCIAL = [
    { href: "#", libelle: "YouTube", icone: "/svg/youtube.svg" },
    { href: "#", libelle: "X", icone: "/svg/twitter.svg" },
    { href: "#", libelle: "Instagram", icone: "/svg/instagram.svg" },
    { href: "#", libelle: "TikTok", icone: "/svg/tiktok.svg" },
    { href: "#", libelle: "Discord", icone: "/svg/discord.svg" },
];

export default function Footer() {
    return (
        <footer className="pied-page">
            <div className="pied-page-interieur">
                <Link href="/" className="logo pied-page-logo" aria-label="MagiStick, retour à l'accueil">
                    <Logo width={64} />
                </Link>

                <FooterLinks liens={LIENS_NAV} titre="Navigation du pied de page" />

                <ul className="pied-page-social" aria-label="Réseaux sociaux">
                    {LIENS_SOCIAL.map((reseau) => (
                        <li key={reseau.libelle}>
                            <a href={reseau.href} aria-label={`MagiStick sur ${reseau.libelle}`}>
                                <img src={reseau.icone} alt="" width={22} height={22} />
                            </a>
                        </li>
                    ))}
                </ul>

                <FooterLinks liens={LIENS_LEGAL} titre="Informations légales" className="pied-page-legal" />

                <p className="pied-page-copyright">
                    © {new Date().getFullYear()} MagiStick · Tous droits réservés
                </p>
            </div>
        </footer>
    );
}
