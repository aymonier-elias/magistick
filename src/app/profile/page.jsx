// Page Profil : navigation à gauche, contenu de l'onglet choisi à droite.
// L'onglet est dans l'URL (/profile?onglet=commandes) : ça marche sans
// JavaScript, le lien se partage et le bouton « Retour » fonctionne.

// Next
import Link from "next/link";
import { redirect } from "next/navigation";
import { Diamond, Heart, List, Power, Settings } from "lucide-react";

// bdd
import { getUtilisateurConnecte } from "@/bdd/auth/session";
import { getClientById } from "@/bdd/auth/clients";
import { getFavorisDetailed } from "@/bdd/favoris/favoris";
import { getUserCommande } from "@/bdd/commandes/commandes";
import { getAccessibilite } from "@/bdd/accessibilite/accessibilite";
import { deconnexion } from "@/bdd/auth/actions";

// Composants
import Hero from "@/components/global/Hero";
import TableauDeBord from "./TableauDeBord";
import Commandes from "./Commandes";
import Parametres from "./Parametres";

// Style
import '@/css/profile/profile.css';


export const metadata = {
    title: "Mon profil | Magistick",
};

// Onglets affichés dans la page (« Mes favoris » mène à /favoris)
const ONGLETS = {
    tableau: { libelle: "Tableau de bord", icone: Diamond },
    commandes: { libelle: "Mes commandes", icone: List },
    parametres: { libelle: "Paramètres", icone: Settings },
};

export default async function Profile({ searchParams }) {
    const user = await getUtilisateurConnecte();
    if (!user) redirect("/connexion");

    const { onglet: demande, tri, statut } = await searchParams;
    const onglet = Object.hasOwn(ONGLETS, demande ?? "") ? demande : "tableau";

    // Appels indépendants : lancés en même temps
    const [client, commandes, { favoris, favoris_count }, accessibilite] = await Promise.all([
        getClientById(user.id),
        getUserCommande(user.id),
        getFavorisDetailed(),
        getAccessibilite(),
    ]);

    return (
        <>
            <Hero
                surtitre="Profil"
                titrePlein="Mon"
                titreContour="Grimoire"
                description={`Ravi de te revoir, ${user.first_name} ! Retrouve tes informations personnelles, tes sceptres favoris et l'historique de tes commandes.`}
            />

            <main className="profil">
                <NavProfil
                    client={client}
                    onglet={onglet}
                    nbCommandes={commandes.length}
                    nbFavoris={favoris_count}
                />

                <div className="profil-contenu">
                    {onglet === "commandes" ? (
                        <Commandes commandes={commandes} tri={tri} statut={statut} />
                    ) : onglet === "parametres" ? (
                        <Parametres client={client} accessibilite={accessibilite} />
                    ) : (
                        <TableauDeBord
                            client={client}
                            commandes={commandes}
                            favoris={favoris}
                            nbFavoris={favoris_count}
                        />
                    )}
                </div>
            </main>
        </>
    );
}

// ---------------------------------------------------------------------------
// Navigation (colonne de gauche)
// ---------------------------------------------------------------------------

function NavProfil({ client, onglet, nbCommandes, nbFavoris }) {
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
