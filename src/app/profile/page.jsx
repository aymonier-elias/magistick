// bdd
import { getUserCommande, getUserCommandeByStatus } from "@/bdd/commandes/commandes";
import { getUtilisateurConnecte } from "@/bdd/auth/session";
import { getClientById } from "@/bdd/auth/clients";

// Composants
import FormProfile from './FormulaireProfile';


export default async function profile() {
    const user = await getUtilisateurConnecte();
    const userDetailed = await getClientById(user.id);
    const commandes = await getUserCommande(user.id);
    const commandesStatus = await getUserCommandeByStatus(user.id, "completed");
    console.log(userDetailed);
    

    return (
        <>
            <h1>Bonjour {user.first_name}</h1>

            <FormProfile user={user}/>
        </>
    );
}