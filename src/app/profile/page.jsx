import { getUtilisateurConnecte } from "@/bdd/auth/session";
import { getUserCommande, getUserCommandeByStatus } from "@/bdd/commandes/commandes";

export default async function profile() {
    const user = await getUtilisateurConnecte();
    const commandes = await getUserCommande(user.id);
    const commandesStatus = await getUserCommandeByStatus(user.id, "completed");
    console.log(commandesStatus);

    return (
        <>
            <h1>Bonjour {user.first_name}</h1>
        </>
    );
}