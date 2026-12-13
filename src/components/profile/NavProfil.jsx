// Navigation du profil (colonne de gauche) : identité du client, liens vers
// les onglets, déconnexion.

// Next
import Link from "next/link";
import { Diamond, Heart, List, Power, Settings } from "lucide-react";

// bdd
import { deconnexion } from "@/bdd/auth/actions";

// Onglets affichés dans la page /profile (« Mes favoris » mène à /favoris).
// La clé est la valeur de ?onglet= dans l'URL.
export const ONGLETS = {
    tableau: { libelle: "Tableau de bord", icone: Diamond },
    commandes: { libelle: "Mes commandes", icone: List },
    parametres: { libelle: "Paramètres", icone: Settings },
};

export default function NavProfil({ client, onglet, nbCommandes, nbFavoris }) {
    const initiales = `${client.first_name?.[0] ?? ""}${client.last_name?.[0] ?? ""}`.toUpperCase()
        || client.email[0].toUpperCase();
    const membreDepuis = new Date(client.date_created)
        .toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

    // Lien d'un onglet de la page
    const lienOnglet = (cle, compteur) => {
        const { libelle, icone: Icone } = ONGLETS[cle];
        const actif = onglet === cle;
        return (
            <Link
                href={cle === "tableau" ? "/profile" : `/profile?onglet=${cle}`}
                className={`profil-nav-lien${actif ? " actif" : ""}`}
                aria-current={actif ? "page" : undefined}
                scroll={false}
            >
                <Icone aria-hidden="true" /> {libelle}
                {compteur !== undefined ? <span className="profil-nav-compteur">{compteur}</span> : null}
            </Link>
        );
    };

    return (
        <aside className="profil-nav profil-carte aura-bordure">
            <div className="profil-nav-identite">
                <span className="profil-nav-avatar" aria-hidden="true">{initiales}</span>
                <h2 className="profil-nav-nom">{client.first_name} {client.last_name}</h2>
                <span className="profil-nav-statut">✦ Apprenti mage</span>
                <p className="profil-nav-membre">Membre depuis {membreDepuis}</p>
            </div>

            <nav className="profil-nav-liens" aria-label="Mon compte">
                {lienOnglet("tableau")}
                {lienOnglet("commandes", nbCommandes)}
                <Link href="/favoris" className="profil-nav-lien">
                    <Heart aria-hidden="true" /> Mes favoris
                    <span className="profil-nav-compteur">{nbFavoris}</span>
                </Link>
                {lienOnglet("parametres")}

                <form action={deconnexion} className="profil-nav-deconnexion">
                    <button type="submit" className="profil-nav-lien profil-nav-lien-deconnexion">
                        <Power aria-hidden="true" /> Se déconnecter
                    </button>
                </form>
            </nav>
        </aside>
    );
}
