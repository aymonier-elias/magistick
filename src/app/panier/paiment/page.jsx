// Page /panier/paiment?id=...&cle=... : paiement d'une commande déjà créée (passerCommande).
import Link from "next/link";

// bdd
import { getCommande } from "@/bdd/commandes/commandes";

// Composants
import ModePaiment from "@/components/paiment/ModePaiment";
import FormCarte from "@/components/paiment/FormCarte";
import RecapCommande from "@/components/paiment/RecapCommande";
import EtapesPanier from "@/components/panier/EtapesPanier";

// Style
import "@/css/panier/order.css";
import "@/css/panier/paiment.css";

export const metadata = {
    title: "Paiement | Magistick",
};

export default async function Paiment({ searchParams }) {
    const { id, cle } = await searchParams;
    const commande = await getCommande(id, cle);

    if (!commande) {
        return (
            <div className="commande-conteneur">
                <div className="commande-vide aura-bordure">
                    <p>Commande introuvable.</p>
                    <Link href="/panier" className="panier-bouton-principal">
                        Retour au panier
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="commande-page paiment-page">
            <EtapesPanier etapeActive={3} />

            <div className="commande-conteneur">
                <h1 className="paiment-titre">Choisissez votre mode de paiement !</h1>

                <div className="formulairesShipping">
                    <div className="commande-colonne-gauche">
                        <section className="commande-carte aura-bordure">
                            <h2 className="commande-carte-titre">
                                <span className="commande-numero">01</span>
                                Mode de paiement
                            </h2>
                            <ModePaiment />
                        </section>

                        <FormCarte />
                    </div>

                    <RecapCommande commande={commande} />
                </div>
            </div>
        </div>
    );
}
