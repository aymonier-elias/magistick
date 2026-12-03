import { getUtilisateurConnecte } from "@/bdd/auth/session";
import { getUserCommande } from "@/bdd/commandes/commandes";

export default async function profile() {
    const user = await getUtilisateurConnecte();
    const commandes = await getUserCommande(user.id);
    console.log(commandes);

    return (
        <>
            <h1>Bonjour {user.first_name}</h1>
        </>
    );
}