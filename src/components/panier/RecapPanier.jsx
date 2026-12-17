    // Récapitulatif du panier (pages Livraison et Paiement), styles dans css/panier/order.css.
// panier : résultat de getPanier ; children : bouton affiché sous le total.
// afficherTaxes : détaille les taxes comprises sous le total (page Paiement).
import Coupons from "@/components/panier/Coupons";

export default function RecapPanier({ panier, afficherTaxes = false, children }) {
    const { montants, items_count: nbArticles } = panier;
    const coupons = panier.coupons ?? [];
    const articles = panier.items ?? [];

    return (
        <aside className="recapPanier aura-bordure">
            <h2>Récapitulatif</h2>

            {articles.length > 0 && (
                <ul className="recap-articles">
                    {articles.map((item) => {
                        const image = item.images?.[0]?.src;
                        return (
                            <li key={item.key || item.id} className="recap-article">
                                <div className="recap-article-visuel">
                                    {image ? (
                                        <img src={image} alt={item.name} />
                                    ) : (
                                        <span className="recap-article-placeholder" />
                                    )}
                                </div>
                                <div className="recap-article-infos">
                                    <p className="recap-article-nom">{item.name}</p>
                                    <span className="recap-article-qte">Quantité : {item.quantity}</span>
                                </div>
                                {/* TTC, avant les codes promo (déjà formaté par getPanier) */}
                                <p className="recap-article-prix">{item.montant}</p>
                            </li>
                        );
                    })}
                </ul>
            )}

            <div className="recap-lignes">
                <div className="recapTexte">
                    <p>Sous-total ({nbArticles} {nbArticles > 1 ? "articles" : "article"})</p>
                    <p className="recap-valeur">{montants.sousTotal}</p>
                </div>

                {coupons.length > 0 && (
                    <div className="reduction">
                        <div className="recapTexte">
                            <p>Coupons actifs</p>
                            <p className="recap-reduction-valeur">- {montants.reduction}</p>
                        </div>
                        <ul className="coupons">
                            {coupons.map((coupon) => (
                                <li key={coupon.code}>
                                    <Coupons coupon={coupon} />
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="recapTexte">
                    <p>Livraison</p>
                    <p className="recap-livraison-valeur">{montants.livraison}</p>
                </div>
            </div>

            <div className="recap-total">
                <span>Total TTC : </span>
                <strong>{montants.total}</strong>
            </div>

            {afficherTaxes && montants.taxes.length > 0 && (
                <ul className="recap-taxes">
                    {montants.taxes.map((taxe) => (
                        <li key={taxe.nom}>
                            Dont {taxe.nom}{taxe.taux ? ` (${taxe.taux})` : ""} : {taxe.montant}
                        </li>
                    ))}
                </ul>
            )}

            {children}
        </aside>
    );
}
