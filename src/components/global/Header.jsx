import Link from "next/link";
import Logo from "@/components/svg/Logo";
import '@/css/global/logo.css';


// React
import { Heart, ShoppingCart } from "lucide-react";

// bdd
import { getUtilisateurConnecte } from "@/bdd/auth/session";

// Composants
import AnimationHeader from "./AnimationHeader";
import NavLinks from "./NavLinks";
import UserCard from "./UserCard";

// Style
import styles from "@/css/global/header.module.css";

// Liens de navigation (href "#" : pages pas encore créées)
const LIENS = [
    { href: "/", libelle: "Accueil" },
    { href: "/catalogue", libelle: "Catalogue" },
    { href: "/propos", libelle: "À Propos" },
    { href: "/contact", libelle: "Contact" },
];

// Raccourcis en icônes, regroupés avec le compte à droite du Header
const RACCOURCIS = [
    { href: "/panier", libelle: "Panier", icone: <ShoppingCart size={20} /> },
    { href: "/favoris", libelle: "Favoris", icone: <Heart size={20} /> },
];

export default async function Header() {
    const utilisateur = await getUtilisateurConnecte();

    return (
        <>
            <header className={styles.header}>
                <Link href="/" className="logo">
                    <Logo width={46} />
                </Link>

                <NavLinks liens={LIENS} />

                <div className={styles.actions}>
                    <NavLinks liens={RACCOURCIS} label="Raccourcis" />

                    {utilisateur ? (
                        <UserCard user={utilisateur} />
                    ) : (
                        <div className={styles.connexion}>
                            <Link href="/connexion">Connexion</Link>
                            <Link href="/connexion?mode=register">Inscription</Link>
                        </div>
                    )}
                </div>
            </header>

            <AnimationHeader />
        </>
    );
}