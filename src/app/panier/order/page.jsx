// Page /panier/order : formulaire pour passer commande.
import Link from 'next/link';
import { getPanier } from '@/bdd/panier/panier';
import { getShippingZones, getZoneMethods } from '@/bdd/shipping/shipping';
import FormulaireCommande from '../FormulaireCommande';

export const metadata = {
    title: 'Commande | Magistick',
};

export default async function Commande() {
    const panier = await getPanier();

    // Rien à commander : WooCommerce refuserait de toute façon un panier vide
    if (!panier || panier.items_count === 0) {
        return (
            <p>
                Votre panier est vide. <Link href="/catalogue">Voir le catalogue</Link>
            </p>
        );
    }

    return (
        <div>
            <FormulaireCommande />
        </div>
    );
}
