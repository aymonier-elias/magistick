// Onglet « Tableau de bord » du profil : commande en cours, historique,
// favoris et infos du compte.

// Next
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

// bdd
import { getProduitsParIds } from "@/bdd/produits/produits";

// Composants
import Apercu3D from "@/components/catalogue/Apercu3D";
import { EnteteCarte, Statut, STATUTS_EN_COURS, dateCourte } from "@/components/profile/commun";

// Utils
import { formatPrix } from "@/utils/format";

// Étapes du suivi, et étape atteinte selon le statut WooCommerce
const ETAPES = ["Payée", "Façonnage", "Expédiée", "Livrée"];
const ETAPE_ATTEINTE = { pending: 0, "on-hold": 0, processing: 1, completed: 3 };


export default function TableauDeBord({ client, commandes, favoris, nbFavoris }) {
    const enCours = commandes.find((c) => STATUTS_EN_COURS.includes(c.status));

    return (
        <>
            <CommandeEnCours commande={enCours} />
            <Historique commandes={commandes} />
            <Favoris favoris={favoris} nbFavoris={nbFavoris} />
            <MesInfos client={client} />
        </>
    );
}

// Aperçu 3D d'un produit, ou carré vide
function Apercu({ produit }) {
    return (
        <div className="profil-apercu">
            {produit.modele3d ? (
                <Apercu3D url={produit.modele3d} nom={produit.name} />
            ) : (
                <div className="apercu3d apercu3d-vide">
                    <span>Aperçu 3D bientôt disponible</span>
                </div>
            )}
        </div>
    );
}

// ---------------------------------------------------------------------------
// 01 — Commande en cours
// ---------------------------------------------------------------------------

async function CommandeEnCours({ commande }) {
    if (!commande) {
        return (
            <article className="profil-carte profil-carte-large aura-bordure">
                <EnteteCarte numero="01" titre="Commande en cours" />
                <p className="profil-vide">
                    Aucune commande en cours. <Link href="/catalogue">Explorer la collection</Link>
                </p>
            </article>
        );
    }

    // Aperçu 3D des deux premiers produits de la commande
    const lignes = commande.line_items;
    const produits = await getProduitsParIds(lignes.slice(0, 2).map((l) => l.product_id));

    const noms = lignes.slice(0, 2).map((l) => l.name).join(", ");
    const autres = lignes.length - 2;
    const livraison = commande.shipping_lines[0]?.method_title;
    const etapeAtteinte = ETAPE_ATTEINTE[commande.status] ?? 0;

    return (
        <article className="profil-carte profil-carte-large aura-bordure">
            <EnteteCarte numero="01" titre="Commande en cours">
                <Statut statut={commande.status} />
            </EnteteCarte>

            <div className="profil-encours">
                <div className="profil-encours-apercus">
                    {produits.map((p) => <Apercu key={p.id} produit={p} />)}
                </div>

                <div className="profil-encours-infos">
                    <p className="profil-encours-ref">n° {commande.number} · le {dateCourte(commande.date_created)}</p>
                    <h3>{noms}{autres > 0 ? `, ...` : ""}</h3>
                    <p className="profil-encours-details">
                        montant payé : {formatPrix(commande.total)}{livraison ? ` · ${livraison}` : ""}
                    </p>
                </div>

                <Link href="/profile?onglet=commandes" className="profil-bouton">
                    Gérer ma commande <ArrowRight aria-hidden="true" />
                </Link>
            </div>

            {/* Suivi : étapes passées (✓), étape en cours (point plein), à venir (cercle vide) */}
            <ol className="profil-suivi">
                {ETAPES.map((etape, i) => {
                    const etat = i < etapeAtteinte || commande.status === "completed"
                        ? "passee"
                        : i === etapeAtteinte ? "active" : "";
                    return (
                        <li key={etape} className={`profil-suivi-etape ${etat}`}>
                            <span className="profil-suivi-point" aria-hidden="true">
                                {etat === "passee" ? <Check /> : null}
                            </span>
                            {etape}
                        </li>
                    );
                })}
            </ol>
        </article>
    );
}

// ---------------------------------------------------------------------------
// 02 — Historique (3 dernières)
// ---------------------------------------------------------------------------

function Historique({ commandes }) {
    return (
        <article className="profil-carte aura-bordure">
            <EnteteCarte numero="02" titre="Historique">
                {commandes.length > 0 ? (
                    <Link href="/profile?onglet=commandes" className="profil-lien">
                        Tout voir <ArrowRight aria-hidden="true" />
                    </Link>
                ) : null}
            </EnteteCarte>

            {commandes.length > 0 ? (
                <table className="profil-tableau">
                    <thead>
                        <tr>
                            <th scope="col">N°</th>
                            <th scope="col">Date</th>
                            <th scope="col">Total</th>
                            <th scope="col">Statut</th>
                        </tr>
                    </thead>
                    <tbody>
                        {commandes.slice(0, 3).map((commande) => (
                            <tr key={commande.id}>
                                <td className="profil-tableau-numero">{commande.number}</td>
                                <td className="profil-tableau-date">{new Date(commande.date_created).toLocaleDateString("fr-FR")}</td>
                                <td className="profil-tableau-total">{formatPrix(commande.total)}</td>
                                <td><Statut statut={commande.status} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p className="profil-vide">Aucune commande pour le moment.</p>
            )}
        </article>
    );
}

// ---------------------------------------------------------------------------
// 04 — Favoris (3 premiers)
// ---------------------------------------------------------------------------

function Favoris({ favoris, nbFavoris }) {
    return (
        <article className="profil-carte aura-bordure">
            <EnteteCarte numero="04" titre="Mes favoris">
                <Link href="/favoris" className="profil-lien">
                    Voir tout mes favoris ({nbFavoris}) <ArrowRight aria-hidden="true" />
                    <span className="sr-only">Voir tout mes favoris</span>
                </Link>
            </EnteteCarte>

            {favoris.length > 0 ? (
                <ul className="profil-favoris">
                    {favoris.slice(0, 3).map((fav) => (
                        <li key={fav.id} className="profil-favori">
                            <Link href={`/catalogue/${fav.id}`} className="profil-favori-lien">
                                <Apercu produit={fav} />
                                <h3>{fav.name}</h3>
                                <p className="profil-favori-prix">{formatPrix(fav.price)}</p>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="profil-vide">Aucun favori pour le moment.</p>
            )}
        </article>
    );
}

// ---------------------------------------------------------------------------
// 03 — Mes infos
// ---------------------------------------------------------------------------

function MesInfos({ client }) {
    const { billing } = client;
    const adresse = [billing.address_1, billing.address_2, [billing.postcode, billing.city].filter(Boolean).join(" ")]
        .filter(Boolean)
        .join(", ");

    const infos = [
        ["E-mail", client.email],
        ["Téléphone", billing.phone],
        ["Adresse", adresse],
    ];

    return (
        <article className="profil-carte aura-bordure">
            <EnteteCarte numero="03" titre="Mes infos">
                <Link href="/profile?onglet=parametres" className="profil-lien">Modifier</Link>
            </EnteteCarte>

            <dl className="profil-infos">
                {infos.map(([libelle, valeur]) => (
                    <div key={libelle}>
                        <dt>{libelle}</dt>
                        <dd>{valeur || <span className="profil-vide">Non renseigné</span>}</dd>
                    </div>
                ))}
            </dl>
        </article>
    );
}
