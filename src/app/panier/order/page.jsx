// Page /panier/order : formulaire pour passer commande.
import Link from 'next/link';

// bdd
import { getShippingZones, getZoneMethods } from '@/bdd/shipping/shipping';
import { getPanier } from '@/bdd/panier/panier';

// Composants
import FormulaireCommande from '@/components/panier/order/FormulaireCommande';
import ShippingZones from '@/components/panier/order/ShippingZones';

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
            <p>
                Votre panier est vide. <Link href="/catalogue">Voir le catalogue</Link>
            </p>
        );
    }

    const zones = await getShippingZones();

    // console.log(zones);

    return (
        <div className='formulairesShipping'>
            {/* Formulaire d'informations client */}
            <FormulaireCommande />

            {/* Choix de zone de livraison composant ShippingZones + ShippingZoneRadio à l'intérieur */}
            <ShippingZones zones={ zones } />
        </div>
    );
}
