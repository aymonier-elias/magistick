// Composants
import NavLinks from "./NavLinks"; // Utilisation temporaire

// Liens de navigation (href "#" : pages pas encore créées)
const LIENS = [
    { href: "/faq", libelle: "FAQ" },
    { href: "/mentions-legales", libelle: "Mentions Légales" },
    { href: "/conditions-generales", libelle: "Conditions générales de vente" },
    { href: "/politique-confidentialite", libelle: "Politique de confidentialité" },
];

export default function Footer() {
    return (
        <footer>
             <NavLinks liens={LIENS} /> {/* Utilisation temporaire de navlinks pour simplifier */}
        </footer>
    );
}