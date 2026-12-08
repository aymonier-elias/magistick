import Link from "next/link";

// React
import { Heart } from "lucide-react";

// bdd
import { getUtilisateurConnecte } from "@/bdd/auth/session";
import { deconnexion } from "@/bdd/auth/actions";

// Composants
import AnimationHeader from "./AnimationHeader";
import NavLinks from "./NavLinks";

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
            <Link href="/">MagiStick</Link>

            <NavLinks liens={LIENS} />

            <AnimationHeader />

            {utilisateur ? (
                <div>
                    <p>{utilisateur.first_name}</p>
                    <form action={deconnexion}>
                        <a href="/profile">Profile</a>
                        <button type="submit">Déconnexion</button>
                    </form>
                </div>
            ) : (
                <div>
                    <Link href="/connexion">Connexion</Link>
                    <Link href="/connexion?mode=register">Register</Link>
                </div>
            )}
        </header>
    );
}
