// Next
import Link from "next/link";
import { redirect } from "next/navigation";

// bdd
import { getUtilisateurConnecte } from "@/bdd/auth/session";
import { getFavorisDetailed } from "@/bdd/favoris/favoris";
import { getUserCommande } from "@/bdd/commandes/commandes";

// Composants
import Hero from "@/components/global/Hero";
import Apercu3D from "@/components/catalogue/Apercu3D";

// Utils
import { formatPrix } from "@/utils/format";

// Style
import '@/css/profile/profile.css';


export const metadata = {
    title: "Mon profil | Magistick",
};

// Statuts WooCommerce -> libellés affichés
const STATUTS = {
    pending: "En attente",
    processing: "En cours",
    "on-hold": "En attente de paiement",
    completed: "Terminée",
    cancelled: "Annulée",
    refunded: "Remboursée",
    failed: "Échouée",
};

export default async function Profile() {
    const user = await getUtilisateurConnecte();
    if (!user) redirect("/connexion");

    return (
        <>
            <Hero
                surtitre="Profil"
                titrePlein="Mon"
                titreContour="Grimoire"
                description={`Ravi de te revoir, ${user.first_name} ! Retrouve tes informations personnelles, tes sceptres favoris et l'historique de tes commandes.`}
            />

            <main className="profil">
                <nav className="profil-nav"></nav>
                <div className="profil-contenu">
                    <Historique idUser={user.id} />
                    <Favoris />
                </div>
            </main>
        </>
    );
}

async function Historique({ idUser }) {
    const commandes = await getUserCommande(idUser);

    return (
        <article className="profil-carte aura-bordure">
            <header className="profil-entete">
                <div>
                    <span className="profil-numero">02</span>
                    <h2>Historique</h2>
                </div>
            </header>

            {commandes.length > 0 ? (
                <ul className="profil-commandes">
                    <li className="profil-commande label" aria-hidden="true">
                        <p>N°</p>
                        <p>Date</p>
                        <p>Total</p>
                        <p>Statut</p>
                    </li>
                    {commandes.slice(0, 3).map((commande) => (
                        <li key={commande.id} className="profil-commande">
                            <p className="profil-commande-numero">#{commande.number}</p>
                            <p>{new Date(commande.date_created).toLocaleDateString("fr-FR")}</p>
                            <p className="profil-commande-total">{formatPrix(commande.total)}</p>
                            <p className={`profil-statut ${commande.status}`}>
                                {STATUTS[commande.status] ?? commande.status}
                            </p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="profil-vide">Aucune commande pour le moment.</p>
            )}
        </article>
    );
}

async function Favoris() {
    const { favoris, favoris_count } = await getFavorisDetailed();

    return (
        <article className="profil-carte aura-bordure">
            <header className="profil-entete">
                <div>
                    <span className="profil-numero">03</span>
                    <h2>Mes favoris</h2>
                </div>
                <Link href="/favoris" className="profil-voir-tout">
                    Voir tout <span>{favoris_count}</span>
                </Link>
            </header>

            {favoris.length > 0 ? (
                <ul className="profil-favoris">
                    {favoris.slice(0, 3).map((fav) => (
                        <li key={fav.id} className="profil-favori">
                            <div className="profil-favori-apercu">
                                {fav.modele3d ? (
                                    <Apercu3D url={fav.modele3d} nom={fav.name} />
                                ) : (
                                    <div className="apercu3d apercu3d-vide">
                                        <span>Aperçu 3D bientôt disponible</span>
                                    </div>
                                )}
                            </div>
                            <Link href={`/catalogue/${fav.id}`}>
                                <h3>{fav.name}</h3>
                            </Link>
                            <p className="profil-favori-prix">{formatPrix(fav.price)}</p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="profil-vide">Aucun favori pour le moment.</p>
            )}
        </article>
    );
}
