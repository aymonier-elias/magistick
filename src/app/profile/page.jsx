// Page Profil : navigation à gauche, contenu de l'onglet choisi à droite.
// L'onglet est dans l'URL (/profile?onglet=commandes) : ça marche sans
// JavaScript, le lien se partage et le bouton « Retour » fonctionne.
// Les composants sont dans src/components/profile/.

// Next
import { redirect } from "next/navigation";

// bdd
import { getUtilisateurConnecte } from "@/bdd/auth/session";
import { getClientById } from "@/bdd/auth/clients";
import { getFavorisDetailed } from "@/bdd/favoris/favoris";
import { getUserCommande } from "@/bdd/commandes/commandes";
import { getAccessibilite } from "@/bdd/accessibilite/accessibilite";

// Composants
import Hero from "@/components/global/Hero";
import NavProfil, { ONGLETS } from "@/components/profile/NavProfil";
import TableauDeBord from "@/components/profile/TableauDeBord";
import Commandes from "@/components/profile/commandes/Commandes";
import Parametres from "@/components/profile/parametres/Parametres";

// Style
import '@/css/profile/profile.css';


export const metadata = {
    title: "Mon profil | Magistick",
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
