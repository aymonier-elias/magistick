// Page /panier/order : formulaire pour passer commande.
import Link from 'next/link';
import { formatPrix } from '@/utils/format';

// bdd
import { getShippingZones } from '@/bdd/shipping/shipping';
import { enEuros, getPanier } from '@/bdd/panier/panier';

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

    // Montants de la Store API en centimes : convertis avec enEuros(montant, unite)
    const unite = panier.totals.currency_minor_unit;
    const coupons = panier.coupons ?? [];

    return (
        <div className='formulairesShipping'>
            {/* Formulaire d'informations client */}
            <FormulaireCommande />

            {/* Choix de zone de livraison composant ShippingZones + ShippingZoneRadio à l'intérieur */}
            <ShippingZones zones={zones} />
            <div className="recapPanier">
                <h2>Récapitulatif</h2>
                <div className="recapTexte">
                    <p>Sous total ({panier.items_count} article{panier.items_count > 1 ? "s" : ""}) </p>
                    {/* total_items : prix des articles, avant réduction */}
                    <p>{formatPrix(enEuros(panier.totals.total_items, unite))}</p>
                </div>

                {coupons.length > 0 && (
                    <>
                        <p>Coupons actifs</p>
                        <ul className="coupons">
                            {coupons.map((coupon) => (
                                <li key={coupon.code} className="recapTexte">
                                    <p>{coupon.code}</p>
                                    <p>- {formatPrix(enEuros(coupon.totals.total_discount, coupon.totals.currency_minor_unit))}</p>
                                </li>
                            ))}
                        </ul>
                    </>
                )}

                {/* total_price : ce que le client paie, réductions comprises */}
                <p>Total TTC : {formatPrix(enEuros(panier.totals.total_price, unite))}</p>
                <Link href="/panier">Modifier mon panier</Link>
            </div>
        </div>
    );
}
