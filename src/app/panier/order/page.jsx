// Page /panier/order : formulaire pour passer commande.
import Link from 'next/link';
import { formatPrix } from '@/utils/format';

// bdd
import { enEuros, getPanier } from '@/bdd/panier/panier';
import { getUtilisateurConnecte } from '@/bdd/auth/session';
import { getClientById } from '@/bdd/auth/clients';

// Composants
import FormulaireCommande from '@/components/panier/order/FormulaireCommande';
import ShippingZoneRadio from '@/components/panier/order/ShippingZoneRadio';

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

    // Client connecté : son adresse de facturation pré-remplit le formulaire
    const user = await getUtilisateurConnecte();
    const client = user ? (await getClientById(user.id).catch(() => null))?.billing ?? {} : {};

    // Montants de la Store API en centimes : convertis avec enEuros(montant, unite)
    const unite = panier.totals.currency_minor_unit;
    const coupons = panier.coupons ?? [];

    return (
        <div className='formulairesShipping'>
            {/* Formulaire d'informations client (envoie l'adresse au panier) */}
            <FormulaireCommande client={client} aLivraison={panier.livraison.options.length > 0} />

            {/* Options de livraison calculées par WooCommerce pour l'adresse */}
            <ShippingZoneRadio livraison={panier.livraison} />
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

                <div className="recapTexte">
                    <p>Livraison</p>
                    <p>{panier.montants.livraison}</p>
                </div>

                {/* total_price : ce que le client paie, réductions et livraison comprises */}
                <p>Total TTC : {panier.montants.total}</p>
                <Link href="/panier">Modifier mon panier</Link>
            </div>
        </div>
    );
}
