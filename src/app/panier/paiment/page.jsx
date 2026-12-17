// Page /panier/paiment : paiement du panier. La commande est créée seulement
// quand le paiement passe (Server Action payer) : jusque-là, le client peut
// revenir en arrière et modifier son panier ou ses coordonnées.
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

// bdd
import { getPanier } from "@/bdd/panier/panier";

// Composants
import Paiement from "@/components/paiment/Paiement";
import RecapPanier from "@/components/panier/RecapPanier";
import EtapesPanier from "@/components/panier/EtapesPanier";

// Style
import "@/css/panier/order.css";
import "@/css/panier/paiment.css";

export const metadata = {
    title: "Paiement | Magistick",
};

export default async function Paiment() {
    const panier = await getPanier();

    if (!panier?.items_count) {
        return (
            <div className="commande-conteneur">
                <div className="commande-vide aura-bordure">
                    <p>Votre panier est vide.</p>
                    <Link href="/catalogue" className="panier-bouton-principal">
                        Voir le catalogue
                    </Link>
                </div>
            </div>
        );
    }

    // Coordonnées pas encore remplies (enregistrées par l'étape Livraison)
    if (!panier.billing_address?.email) redirect("/panier/order");

    return (
        <div className="commande-page paiment-page">
            <EtapesPanier etapeActive={3} />

            <div className="commande-conteneur">
                <h1 className="paiment-titre">Choisissez votre mode de paiement !</h1>

                <div className="formulairesShipping">
                    <div className="commande-colonne-gauche">
                        <Paiement total={panier.montants.total} />

                        <div className="commande-actions-bas">
                            <Link href="/panier/order" className="commande-bouton-retour">
                                <ArrowLeft size={16} aria-hidden="true" />
                                Retour à la livraison
                            </Link>
                        </div>
                    </div>

                    <RecapPanier panier={panier} afficherTaxes />
                </div>
            </div>
        </div>
    );
}
