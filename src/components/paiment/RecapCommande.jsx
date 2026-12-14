// Récapitulatif de la commande à payer (même présentation que sur /panier/order,
// styles dans css/panier/order.css). commande : résultat de getCommande.
export default function RecapCommande({ commande }) {
    const { lignes, montants, coupons } = commande;
    const nbArticles = lignes.reduce((somme, ligne) => somme + ligne.quantite, 0);

    return (
        <aside className="recapPanier aura-bordure">
            <h2>Commande n° {commande.numero}</h2>

            <ul className="recap-articles">
                {lignes.map((ligne) => (
                    <li key={ligne.idLigne} className="recap-article">
                        <div className="recap-article-visuel">
                            {ligne.image ? (
                                <img src={ligne.image} alt="" />
                            ) : (
                                <span className="recap-article-placeholder" />
                            )}
                        </div>
                        <div className="recap-article-infos">
                            <p className="recap-article-nom">{ligne.nom}</p>
                            <span className="recap-article-qte">Quantité : {ligne.quantite}</span>
                        </div>
                        <p className="recap-article-prix">{ligne.montant}</p>
                    </li>
                ))}
            </ul>

            <div className="recap-lignes">
                <div className="recapTexte">
                    <p>Sous-total ({nbArticles} {nbArticles > 1 ? "articles" : "article"})</p>
                    <p className="recap-valeur">{montants.sousTotal}</p>
                </div>

                {coupons.length > 0 && (
                    <div className="recapTexte">
                        <p>Code promo ({coupons.join(", ")})</p>
                        <p className="recap-reduction-valeur">- {montants.reduction}</p>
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
        </aside>
    );
}
