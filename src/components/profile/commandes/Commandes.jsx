// Onglet « Mes commandes » du profil : toutes les commandes, avec leur détail
// et les actions possibles (recommander, annuler).

// Next
import Link from "next/link";

// bdd
import { annulerCommande, recommander } from "@/bdd/commandes/actions";

// Composants
import BoutonActionCommande from "@/components/profile/commandes/BoutonActionCommande";
import TriCommandes from "@/components/profile/commandes/TriCommandes";
import { EnteteCarte, Statut, STATUTS, STATUTS_ANNULABLES, TRIS_COMMANDES, dateCourte } from "@/components/profile/commun";

// Utils
import { formatPrix } from "@/utils/format";


// tri, statut : valeurs lues dans l'URL (vérifiées ici)
export default function Commandes({ commandes, tri: triDemande, statut: statutDemande }) {
    const tri = Object.hasOwn(TRIS_COMMANDES, triDemande ?? "") ? triDemande : "recentes";

    // Filtre : seulement les statuts présents dans les commandes du client
    const statutsPresents = [...new Set(commandes.map((c) => c.status))];
    const statut = statutsPresents.includes(statutDemande) ? statutDemande : "";

    const affichees = commandes
        .filter((c) => !statut || c.status === statut)
        .toSorted(TRIS_COMMANDES[tri].comparer);

    return (
        <article className="profil-carte profil-carte-large aura-bordure">
            <EnteteCarte titre="Mes commandes">
                <span className="profil-compteur-texte">
                    {affichees.length} commande{affichees.length > 1 ? "s" : ""}
                </span>
            </EnteteCarte>

            {commandes.length > 0 ? (
                <>
                    <TriCommandes
                        tris={Object.entries(TRIS_COMMANDES).map(([cle, t]) => ({ cle, libelle: t.libelle }))}
                        tri={tri}
                        statuts={statutsPresents.map((cle) => ({ cle, libelle: STATUTS[cle] ?? cle }))}
                        statut={statut}
                    />

                    {affichees.length > 0 ? (
                        <ul className="profil-liste-commandes">
                            {affichees.map((commande) => (
                                <li key={commande.id}>
                                    <Commande commande={commande} />
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="profil-vide">Aucune commande avec ce statut.</p>
                    )}
                </>
            ) : (
                <p className="profil-vide">
                    Aucune commande pour le moment. <Link href="/catalogue">Explorer la collection</Link>
                </p>
            )}
        </article>
    );
}

function Commande({ commande }) {
    const adresse = commande.shipping.address_1 ? commande.shipping : commande.billing;
    const livraison = commande.shipping_lines[0]?.method_title;
    const nbArticles = commande.line_items.reduce((somme, l) => somme + l.quantity, 0);

    const moisPrecedent = new Date();
    moisPrecedent.setMonth(moisPrecedent.getMonth() - 1);
    const plusUnMois = new Date(commande.date_created_gmt + "Z") < moisPrecedent;

    console.log(plusUnMois);

    return (
        <div className="profil-commande-carte">
            <div className="profil-commande-entete">
                <div>
                    <h3>Commande n° {commande.number}</h3>
                    <p>
                        {dateCourte(commande.date_created)} · {nbArticles} article{nbArticles > 1 ? "s" : ""}
                    </p>
                </div>
                <Statut statut={commande.status} />
            </div>

            {/* Détail repliable : articles, livraison, paiement */}
            <details className="profil-commande-detail">
                <summary>Voir le détail</summary>

                <ul className="profil-commande-articles">
                    {commande.line_items.map((ligne) => (
                        <li key={ligne.id}>
                            <Link href={`/catalogue/${ligne.product_id}`}>{ligne.name}</Link>
                            <span>× {ligne.quantity}</span>
                            {/* total : HT après réduction, on ajoute sa TVA */}
                            <span>{formatPrix(Number(ligne.total) + Number(ligne.total_tax))}</span>
                        </li>
                    ))}
                </ul>

                <dl className="profil-infos profil-commande-infos">
                    <div>
                        <dt>Livraison</dt>
                        <dd>
                            {[adresse.address_1, [adresse.postcode, adresse.city].filter(Boolean).join(" ")]
                                .filter(Boolean)
                                .join(", ") || "Non renseignée"}
                            {livraison ? ` · ${livraison}` : ""}
                        </dd>
                    </div>
                    <div>
                        <dt>Paiement</dt>
                        <dd>{commande.payment_method_title || "Non renseigné"}</dd>
                    </div>
                </dl>
            </details>

            <div className="profil-commande-pied">
                <p className="profil-commande-total">
                    Total : <span>{formatPrix(commande.total)}</span>
                </p>

                <div className="profil-commande-actions">
                    {STATUTS_ANNULABLES.includes(commande.status) ? (
                        <BoutonActionCommande
                            action={annulerCommande.bind(null, commande.id)}
                            confirmation={`Annuler la commande n° ${commande.number} ? Cette action est définitive.`}
                            danger
                        >
                            Annuler
                        </BoutonActionCommande>
                    ) : plusUnMois ? (
                        null
                    ) : (
                        <div className="profil-action">
                            <a 
                            href={`/remboursement?commande=${commande.number}`} 
                            className="profil-bouton profil-bouton-secondaire"
                            >Demander un remboursement</a>
                        </div>
                    )}

                    <BoutonActionCommande action={recommander.bind(null, commande.id)} enCoursTexte="Ajout au panier...">
                        Commander à nouveau
                    </BoutonActionCommande>
                </div>
            </div>
        </div>
    );
}
