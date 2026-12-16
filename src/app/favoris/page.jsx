import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";

// bdd
import { getUtilisateurConnecte } from "@/bdd/auth/session";
import { getFavorisDetailed } from "@/bdd/favoris/favoris";

// Composants
import BoutonToutPanier from "@/components/catalogue/BoutonToutPanier";
import ProduitCard from "@/components/catalogue/ProduitCard";
import Hero from "@/components/global/Hero";

// Style
import '@/css/catalogue/catalogue.css';
import '@/css/favoris/favoris.css';

export default async function favoris() {
    const favorisDetailed = await getFavorisDetailed();
    const favoris = favorisDetailed.favoris;
    const utilisateur = await getUtilisateurConnecte();

    const nbFavoris = favorisDetailed.favoris_count;

    return (
        <div className="favoris-page">
            <Hero
                surtitre="Favoris"
                titrePlein="Mes"
                titreContour="Favoris"
                description="Les produits qui vous ont fait de l’œil. Ils vous attendent ici, même après déconnexion."
            />
            <main className="favoris-corps">
                {/* Barre d'action : affichée uniquement s'il y a au moins un favori */}
                {nbFavoris > 0 && (
                    <div className="favoris-entete">
                        <div className="favoris-resume">
                            <p className="favoris-compte">
                                Vous avez <span>{nbFavoris}</span> produit{nbFavoris > 1 ? "s" : ""} en favoris
                            </p>
                            <p className="favoris-total">
                                Coût total : <span>{favorisDetailed.prix_total}</span>
                            </p>
                        </div>

                        <div className="favoris-action-globale">
                            <BoutonToutPanier ids={favorisDetailed.ids} />
                        </div>
                    </div>
                )}

                {/* Grille de 4 cartes ou état vide */}
                {nbFavoris > 0 ? (
                    <div className="listeFavoris">
                        {favoris.map((fav) => (
                            <ProduitCard
                                key={fav.id}
                                produit={fav}
                                connecte={Boolean(utilisateur)}
                                isFavoris={true}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="favoris-vide aura-bordure">
                        <div className="favoris-vide-icone">
                            <Heart size={32} />
                        </div>
                        <h2>Aucun favori pour le moment</h2>
                        <p>
                            Cliquez sur le cœur d&apos;un sceptre ou d&apos;un grimoire pour le garder précieusement ici.
                        </p>
                        <Link href="/catalogue" className="favoris-lien-catalogue">
                            <span>Explorer la collection</span>
                            <ArrowRight size={18} />
                        </Link>
                    </div>
                )}

                {/* Section Recommandations */}
                <section className="favoris-recommandations">
                    <h2 className="favoris-sous-titre">VOUS POURRIEZ AUSSI AIMER</h2>
                    {/* Recommendations */}
                </section>
            </main>
        </div>
    );
}