// bdd
import { getUtilisateurConnecte } from "@/bdd/auth/session";
import { getFavorisDetailed } from "@/bdd/favoris/favoris";

// Composants
import BoutonToutPanier from "@/components/catalogue/BoutonToutPanier";
import ProduitCard from "@/components/catalogue/ProduitCard";

// Style
import '@/css/favoris/favoris.css';


export default async function favoris() {
    const favorisDetailed = await getFavorisDetailed();
    const favoris = favorisDetailed.favoris;
    console.log(favorisDetailed)

    const utilisateur = await getUtilisateurConnecte();
    return(
        <div>
            <h1>MES FAVORIS</h1>
            <div>
                <p>Vous avez { favorisDetailed.favoris_count } produit(s) en favoris</p>
                <BoutonToutPanier ids={favorisDetailed.ids} prixTotal={favorisDetailed.prix_total}/>
            </div>
            <div className="listeFavoris">
                { favorisDetailed.favoris_count > 0 ? (
                    favoris.map((fav) => (
                        <ProduitCard key={fav.id} produit={fav} connecte={Boolean(utilisateur)} />
                    ))
                ) : ("Aucun favoris") }
            </div>

            <h2>VOUS POURRIEZ AUSSI AIMER</h2>

            {/* Recommendations */}

        </div>
    );
} 