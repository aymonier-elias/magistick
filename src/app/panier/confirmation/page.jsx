// Page /commande/confirmation?id=...&cle=... : affichée après le paiement (Server Action payer).
import Link from "next/link";
import { StarCheck, SearchX, ArrowRight, Package } from "lucide-react";
// bdd
import { getCommande } from "@/bdd/commandes/commandes";

// Composants
import Hero from "@/components/global/Hero";
import RecapCommande from "@/components/paiment/RecapCommande";
import EtapesPanier from "@/components/panier/EtapesPanier";
import { STATUTS } from "@/components/profile/commun";

// Style
import "@/css/panier/order.css";
import "@/css/panier/paiment.css";

export const metadata = {
    title: "Confirmation | Magistick",
};

const PAYEES = ["processing", "completed"];

export default async function Confirmation({ searchParams }) {
    const { id, cle } = await searchParams;
    const commande = await getCommande(id, cle);

    if (!commande) {
        return (
            <div className="commande-page paiment-page">
                <Hero
                    surtitre="Confirmation"
                    titrePlein="Commande"
                    titreContour="Introuvable"
                    description="Impossible de retrouver la trace de ce parchemin dans nos archives."
                />
                <div className="commande-conteneur">
                    <div className="commande-vide aura-bordure">
                        <div className="commande-vide-icone">
                            <SearchX size={32} />
                        </div>
                        <h2>Commande introuvable</h2>
                        <p>
                            Ce lien de commande a expiré ou ne correspond à aucun grimoire enregistré.
                        </p>
                        <Link href="/catalogue" className="panier-bouton-principal">
                            <span>Explorer le catalogue</span>
                            <ArrowRight size={18} />
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const payee = PAYEES.includes(commande.statut);

    return (
        <div className="commande-page paiment-page">
            <Hero
                surtitre="page de confirmation"
                titrePlein="Merci pour"
                titreContour="votre achat"
                titre={payee ? "Commande confirmée" : "Commande enregistrée"}
                sousTitre={`Référence #${commande.id}`}
            />

            <EtapesPanier etapeActive={4} />

            <div className="commande-conteneur">
                <div className="formulairesShipping">
                    <section className="commande-carte aura-bordure confirmation">
                        <div className="confirmation-entete">
                            <StarCheck className="confirmation-icone" aria-hidden="true" />

                            <div>
                                <span className="confirmation-badge">
                                    Commande n° {commande.id}
                                </span>
                                <h2 className="paiment-titre">
                                    {payee
                                        ? "Merci, votre commande est payée !"
                                        : "Merci, votre commande est enregistrée !"}
                                </h2>
                            </div>
                        </div>

                        <p className="paiment-info">
                            {payee
                                ? `Votre paiement de ${commande.montants.total} a bien été accepté. Nous préparons vos sceptres.`
                                : `Votre commande sera préparée dès réception de votre paiement de ${commande.montants.total}.`}
                        </p>

                        <dl className="confirmation-infos">
                            <div>
                                <dt>Statut</dt>
                                <dd>
                                    <span className={`confirmation-statut ${commande.statut}`}>
                                        {STATUTS[commande.statut] ?? commande.statut}
                                    </span>
                                </dd>
                            </div>
                            <div>
                                <dt>Paiement</dt>
                                <dd>{commande.paiement}</dd>
                            </div>
                            <div>
                                <dt>Confirmation envoyée à</dt>
                                <dd>{commande.facturation.email}</dd>
                            </div>
                        </dl>

                        <div className="confirmation-actions">
                            <Link href="/profile?onglet=commandes" className="confirmation-bouton-secondaire">
                                <Package size={18} />
                                <span>Mes commandes</span>
                            </Link>
                            <Link href="/catalogue" className="panier-bouton-principal confirmation-bouton-principal">
                                <span>Continuer mes achats</span>
                                <ArrowRight size={18} />
                            </Link>
                        </div>
                    </section>

                    <RecapCommande commande={commande} />
                </div>
            </div>
        </div>
    );
}