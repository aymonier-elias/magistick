// Page /panier/order : formulaire pour passer commande.
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';

// bdd
import { getPanier } from '@/bdd/panier/panier';
import { getUtilisateurConnecte } from '@/bdd/auth/session';
import { getClientById } from '@/bdd/auth/clients';

// Composants
import FormulaireCommande from '@/components/panier/order/FormulaireCommande';
import ShippingZoneRadio from '@/components/panier/order/ShippingZoneRadio';
import RecapPanier from "@/components/panier/RecapPanier";
import EtapesPanier from "@/components/panier/EtapesPanier";

// Style
import '@/css/panier/order.css';

export const metadata = {
    title: 'Commande | Magistick',
};

export default async function Commande() {
    const panier = await getPanier();

    // Rien à commander : WooCommerce refuserait de toute façon un panier vide
    if (!panier || panier.items_count === 0) {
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

    // Pré-remplissage : coordonnées déjà enregistrées dans le panier (retour depuis
    // la page Paiement), sinon adresse de facturation du client connecté
    const user = await getUtilisateurConnecte();
    const client = panier.billing_address?.email
        ? panier.billing_address
        : user ? (await getClientById(user.id).catch(() => null))?.billing ?? {} : {};

    return (
        <div className="commande-page">
            <EtapesPanier etapeActive={2} />

            <div className="commande-conteneur">
                <div className="formulairesShipping">
                    {/* Colonne de gauche : 01 Coordonnées, 02 Adresse, 03 Livraison + boutons */}
                    <div className="commande-colonne-gauche">
                        {/* Formulaire d'informations client (01 Coordonnées + 02 Adresse de livraison) */}
                        <FormulaireCommande
                            client={client}
                            aLivraison={panier.livraison.options.length > 0}
                        >
                            {/* Options de livraison calculées par WooCommerce (03 Mode de livraison) */}
                            <ShippingZoneRadio livraison={panier.livraison} />
                        </FormulaireCommande>
                    </div>

                    {/* Colonne de droite : Récapitulatif */}
                    <RecapPanier panier={panier}>
                        {user ? (
                            <button
                                type="submit"
                                form="form-commande"
                                className="commande-bouton-principal"
                            >
                                Continuer vers le paiement
                                <ArrowRight size={16} aria-hidden="true" />
                            </button>
                        ) : (
                            <Link href="/connexion" className="commande-bouton-principal">
                                Se connecter
                                <ArrowRight size={16} aria-hidden="true" />
                            </Link>
                        )}
                    </RecapPanier>
                </div>
            </div>
        </div>
    );
}