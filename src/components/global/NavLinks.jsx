"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

// Style
import styles from "@/css/global/header.module.css";


export default function NavLinks({ liens, label = "Navigation principale" }) {
    const pathname = usePathname();

    return (
        <nav className={styles.nav} aria-label={label}>
            {liens.map(({ href, libelle, icone }) => {
                // On ignore "#" pour éviter que plusieurs liens soient actifs en même temps
                const estActif = href !== "#" && pathname === href;

                return (
                    <Link
                        key={libelle}
                        href={href}
                        aria-label={libelle} // permet aux lecteurs d'écran de lire 'favoris'
                        className={`${estActif ? styles.actif : ""} ${icone ? styles.lienIcone : ""}`}
                    >
                        {icone ? icone : libelle}
                    </Link>
                );
            })}
        </nav>
    );
};