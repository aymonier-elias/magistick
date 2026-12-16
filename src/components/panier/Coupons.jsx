'use client';

// Codes promo du panier :
// - Coupons (par défaut) : un code appliqué, avec son bouton pour le retirer ;
// - AjoutCoupon : le formulaire pour appliquer un nouveau code.
// Les Server Actions revalident la page, qui se réaffiche avec les nouveaux totaux.

// React
import { useActionState } from "react";

// bdd
import { appliquerCoupon, retirerCoupon } from "@/bdd/panier/actions";

// Utils (partagé serveur/client)
import { formatPrix } from "@/utils/format";

// Composants
import { Champ } from "@/components/form/Champ";

// icon
import { X } from "lucide-react";

// Pastille d'un code appliqué : la croix pour le retirer apparaît au survol
// et au focus clavier (voir .coupon dans panier.css).
export default function Coupons({ coupon }) {
    const [etat, action, enCours] = useActionState(() => retirerCoupon(coupon.code), null);

    return (
        <form action={action} className={`coupon${enCours ? " retrait" : ""}`}>
            <span className="coupon-code">{coupon.code}</span>
            <button
                type="submit"
                className="coupon-retirer"
                disabled={enCours}
                aria-label={`Retirer le code ${coupon.code}`}
            >
                <X size={14} aria-hidden="true" />
            </button>

            {etat?.erreur ? <p role="alert">{etat.erreur}</p> : null}
        </form>
    );
}

export function AjoutCoupon() {
    // useActionState appelle (etatPrecedent, formData) : on transmet le formulaire
    const [etat, action, enCours] = useActionState(
        (_etatPrecedent, formData) => appliquerCoupon(formData),
        null
    );

    return (
        <form action={action}>
            <Champ name="code" autoComplete="off" placeholder="Veuillez entrer le code de promotion" maxLength="32" />
            <button type="submit" disabled={enCours}>
                {enCours ? "Application..." : "Appliquer"}
            </button>

            {etat?.erreur ? <p role="alert">{etat.erreur}</p> : null}
            {etat?.panier ? <p role="status">Code promo appliqué !</p> : null}
        </form>
    );
}