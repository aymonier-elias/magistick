import Link from "next/link";
import Logo from "@/components/svg/Logo";
import '@/css/global/logo.css';


// React
import { Heart } from "lucide-react";

// bdd
import { getUtilisateurConnecte } from "@/bdd/auth/session";

// Composants
import AnimationHeader from "./AnimationHeader";
import NavLinks from "./NavLinks";
import User from "./User";

// Style
import styles from "@/css/global/header.module.css";

// Liens de navigation (href "#" : pages pas encore créées)
const LIENS = [
    { href: "/", libelle: "Accueil" },
    { href: "/catalogue", libelle: "Catalogue" },
    { href: "/panier", libelle: "Panier" },
    { href: "#", libelle: "A Propos" },
    { href: "/contact", libelle: "Contact" },
    { href: "/favoris", libelle: "Favoris", icone: <Heart size={20} /> },
];

export default async function Header() {
    const utilisateur = await getUtilisateurConnecte();

    return (
        <header className={styles.header}>
            <Link href="/" className="logo">
                <Logo width={46} />
            </Link>

            <NavLinks liens={LIENS} />

            <AnimationHeader />

            {utilisateur ? (
                <User user={utilisateur} />
            ) : (
                <div>
                    <Link href="/connexion">Connexion</Link>
                    <Link href="/connexion?mode=register">Register</Link>
                </div>
            )}
        </header>
    );
}
