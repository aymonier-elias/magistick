import { getUtilisateurConnecte } from "@/bdd/auth/session";
import { getFavorisDetailed } from "@/bdd/favoris/favoris";
import ProduitCard from "@/components/catalogue/ProduitCard";

import '@/css/favoris/favoris.css';

export default async function favoris() {
    const favoris = await getFavorisDetailed();

    const utilisateur = await getUtilisateurConnecte();
    console.log(favoris);

    return(
        <div>
            <h1>MES FAVORIS</h1>
            <div>
                <p>Vous avez { favoris.length } favoris</p>
                <button>Tout ajouter au panier : prix a rajouter</button>
            </div>
            <div className="listeFavoris">
                { favoris.length > 0 ? (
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