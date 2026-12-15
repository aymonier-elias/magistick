// Page /commande/confirmation?id=...&cle=... : affichée après le paiement (Server Action payer).
// La clé de commande (order_key) empêche de voir la commande de quelqu'un d'autre.
import Link from "next/link";

// bdd
import { getCommande } from "@/bdd/commandes/commandes";

// Composants
import RecapCommande from "@/components/paiment/RecapCommande";
import EtapesPanier from "@/components/panier/EtapesPanier";
import { STATUTS } from "@/components/profile/commun";

// Style
import "@/css/panier/order.css";
import "@/css/panier/paiment.css";

export const metadata = {
    title: "Confirmation | Magistick",
};

// Statuts d'une commande payée (carte) : les autres attendent le virement ou le chèque
const PAYEES = ["processing", "completed"];

export default async function Confirmation({ searchParams }) {
    const { id, cle } = await searchParams;
    const commande = await getCommande(id, cle);

    if (!commande) {
        return (
            <div className="commande-conteneur">
                <div className="commande-vide aura-bordure">
                    <p>Commande introuvable.</p>
                    <Link href="/catalogue" className="panier-bouton-principal">
                        Voir le catalogue
                    </Link>
                </div>
            </div>
        );
    }

    const payee = PAYEES.includes(commande.statut);

    return (
        <div className="commande-page paiment-page">
            <EtapesPanier etapeActive={4} />

            <div className="commande-conteneur">
                <div className="formulairesShipping">
                    <section className="commande-carte aura-bordure confirmation">
                        <h1 className="paiment-titre">
                            {payee ? "Merci, votre commande est payée !" : "Merci, votre commande est enregistrée !"}
                        </h1>
                        <p className="paiment-info">
                            {payee
                                ? `Votre paiement de ${commande.montants.total} a bien été accepté. Nous préparons vos sceptres.`
                                : `Votre commande sera préparée dès réception de votre paiement de ${commande.montants.total}.`}
                        </p>
                        <dl className="confirmation-infos">
                            <div>
                                <dt>Statut</dt>
                                <dd>{STATUTS[commande.statut] ?? commande.statut}</dd>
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
                        <div className="commande-actions-bas">
                            <Link href="/profile" className="commande-bouton-retour">Mes commandes</Link>
                            <Link href="/catalogue" className="panier-bouton-principal">Continuer mes achats</Link>
                        </div>
                    </section>

                    <RecapCommande commande={commande} />
                </div>
            </div>
        </div>
    );
}
