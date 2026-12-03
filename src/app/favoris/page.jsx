import { getUtilisateurConnecte } from "@/bdd/auth/session";
import { getFavorisDetailed } from "@/bdd/favoris/favoris";
import ProduitCard from "@/components/catalogue/ProduitCard";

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
                <p>Vous avez { favorisDetailed.favoris_count } favoris</p>
                <button>Tout ajouter au panier : { favorisDetailed.prix_total }</button>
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