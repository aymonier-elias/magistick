// React
import Link from "next/link";

// Composants
import FooterLinks from "./FooterLinks";
import Logo from "../svg/Logo";

// Style
import "@/css/global/footer.css";
import NavLinks from "./NavLinks";


// Liens de navigation (href "#" : pages pas encore créées)
const LIENS_LEGAL = [
    { href: "/faq", libelle: "FAQ" },
    { href: "/mentions-legales", libelle: "Mentions Légales" },
    { href: "/conditions-generales", libelle: "Conditions générales de vente" },
    { href: "/politique-confidentialite", libelle: "Politique de confidentialité" },
];
const LIENS_NAV = [
    { href: "/", libelle: "Accueil" },
    { href: "/catalogue", libelle: "Catalogue" },
    { href: "/propos", libelle: "A Propos" },
    { href: "/contact", libelle: "Contact" },
    { href: "/panier", libelle: "Panier" },
    { href: "/favoris", libelle: "Favoris" },
];

export default function Footer() {
    return (
        <footer>
            <Link href="/" className="logo">
                <Logo width={100} className="logo"/>
            </Link>

            <div className="lien">
                <FooterLinks liens={LIENS_NAV} titre="Naviguation"/>
                <FooterLinks liens={LIENS_LEGAL} titre="Légal"/>
            </div>
        </footer>
    );
}