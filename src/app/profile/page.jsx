// bdd
import { getUserCommande, getUserCommandeByStatus } from "@/bdd/commandes/commandes";
import { getUtilisateurConnecte } from "@/bdd/auth/session";
import { getClientById } from "@/bdd/auth/clients";

// Composants
import FormProfile from './FormulaireProfile';
import Hero from "@/components/global/Hero";



export default async function profile() {
    const user = await getUtilisateurConnecte();
    const userDetailed = await getClientById(user.id);
    const commandes = await getUserCommande(user.id);
    const commandesStatus = await getUserCommandeByStatus(user.id, "completed");
    console.log(userDetailed);


    return (
        <>
            <Hero
                surtitre="Profil"
                titrePlein="Mon"
                titreContour="Grimoire"
                description={`Ravi de te revoir, ${user.first_name} ! Retrouve tes informations personnelles, tes sceptres favoris et l'historique de tes commandes.`}
            />
            <h1>Bonjour {user.first_name}</h1>

            <FormProfile user={user} />
        </>
    );
}