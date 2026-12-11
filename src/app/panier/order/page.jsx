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
    const montants = panier.montants;
    const coupons = panier.coupons ?? [];

    return (
        <div className='formulairesShipping'>
            {/* Formulaire d'informations client (envoie l'adresse au panier) */}
            <FormulaireCommande client={client} aLivraison={panier.livraison.options.length > 0} />

            {/* Options de livraison calculées par WooCommerce pour l'adresse */}
            <ShippingZoneRadio livraison={panier.livraison} />
            <div className="recapPanier aura-bordure">
                <h2>Récapitulatif</h2>

                <div className="recapTexte">
                    <p>Sous-total</p>
                    <p>{montants.sousTotal}</p>
                </div>

                <div className="reductioon">
                    <div className="recapTexte">
                        <p>Coupons actif</p>
                        <p>- {montants.reduction}</p>
                    </div>
                    <ul className="coupons">
                        {coupons.map((coupon) => (
                            <li key={coupon.code}>
                                {/* Pastille du code, avec la croix pour le retirer au survol */}
                                <Coupons coupon={coupon} />
                            </li>
                        ))}
                    </ul>
                </div>

                <div className='livrason recapTexte'>
                    <p>Livraison</p>
                    <p>{montants.livraison}</p>
                </div>

                <p className="recap-total">
                    Total TTC: <span>{montants.total}</span>
                </p>
                {user ? (<Link href={"/panier/order"} className="panier-bouton-principal">Passer commande</Link>) :
                    (<Link href={"/connexion"} className="panier-bouton-principal">Se connecter</Link>)
                }
            </div>
        </div>
    );
}
