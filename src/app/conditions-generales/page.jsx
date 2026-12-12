import Hero from "@/components/global/Hero";
import EffetGrimoire from "@/components/legal/EffetGrimoire";
import "@/css/legal/CGV.css";

export const metadata = {
    title: "Conditions Générales de Vente | Magistick",
};

export default function ConditionsGenerales() {
    return (
        <div>
            <Hero
                surtitre="Règles de la boutique"
                titrePlein="Conditions"
                titreContour="Générales"
                description="Les lois arcaniques régissant l'acquisition de vos sceptres et grimoires."
            />

            <main className="cgv-conteneur">
                <div className="cgv-avertissement">
                    <span className="cgv-badge">Projet étudiant :</span>
                    <p>
                        Site fictif réalisé dans le cadre d'un projet scolaire. Aucune commande n'est réellement traitée.
                    </p>
                </div>

                <div className="cgv-grille">
                    <section className="cgv-carte">
                        <h2>
                            <span className="cgv-numero">01</span>
                            OBJET
                        </h2>
                        <p className="cgv-texte">
                            Les présentes conditions régissent les ventes de produits par
                            Magistick aux clients consommateurs via ce site.
                        </p>
                    </section>

                    <section className="cgv-carte">
                        <h2>
                            <span className="cgv-numero">02</span>
                            PRODUITS ET PRIX
                        </h2>
                        <p className="cgv-texte">
                            Les produits sont décrits avec leurs caractéristiques essentielles.
                            Les prix sont indiqués en euros, toutes taxes comprises (TTC), hors
                            frais de livraison. Magistick peut modifier ses prix à tout
                            moment, mais le prix applicable est celui affiché au moment de la commande.
                        </p>
                    </section>

                    <section className="cgv-carte">
                        <h2>
                            <span className="cgv-numero">03</span>
                            COMMANDE
                        </h2>
                        <p className="cgv-texte">
                            Le client sélectionne ses produits, valide son panier, renseigne ses
                            informations puis confirme et paie sa commande. Un email de confirmation
                            lui est envoyé.
                        </p>
                    </section>

                    <section className="cgv-carte">
                        <h2>
                            <span className="cgv-numero">04</span>
                            PAIEMENT
                        </h2>
                        <p className="cgv-texte">
                            Le paiement s&apos;effectue en ligne par carte bancaire. La commande
                            est traitée après validation du paiement.
                        </p>
                    </section>

                    <section className="cgv-carte">
                        <h2>
                            <span className="cgv-numero">05</span>
                            LIVRAISON
                        </h2>
                        <p className="cgv-texte">
                            Les produits sont livrés à l&apos;adresse indiquée lors de la commande, en
                            France métropolitaine, sous 3 à 5 jours ouvrés. Frais de livraison
                            visibles lors du tunnel de commande.
                        </p>
                    </section>

                    <section className="cgv-carte">
                        <h2>
                            <span className="cgv-numero">06</span>
                            DROIT DE RÉTRACTATION
                        </h2>
                        <p className="cgv-texte">
                            Le client dispose de 14 jours à compter de la réception de sa commande
                            pour se rétracter, sans avoir à se justifier. Il informe la boutique par
                            email à{" "}
                            <a href="mailto:contact@magistick.fr" className="cgv-lien">
                                contact@magistick.fr
                            </a>
                            . Les produits doivent être retournés
                            dans les 14 jours suivant cette demande, en bon état. Le remboursement
                            intervient dans les 14 jours suivant la réception du retour.
                        </p>
                    </section>

                    <section className="cgv-carte">
                        <h2>
                            <span className="cgv-numero">07</span>
                            GARANTIES LÉGALES
                        </h2>
                        <p className="cgv-texte">
                            Les produits bénéficient de la garantie légale de conformité (2 ans) et de
                            la garantie contre les vices cachés, conformément au Code de la
                            consommation et au Code civil.
                        </p>
                    </section>

                    <section className="cgv-carte">
                        <h2>
                            <span className="cgv-numero">08</span>
                            RESPONSABILITÉ
                        </h2>
                        <p className="cgv-texte">
                            Magistick n&apos;est pas responsable des retards de livraison dus au
                            transporteur ni d&apos;une mauvaise utilisation des produits.
                        </p>
                    </section>

                    <section className="cgv-carte">
                        <h2>
                            <span className="cgv-numero">09</span>
                            RÉCLAMATIONS ET MÉDIATION
                        </h2>
                        <p className="cgv-texte">
                            Pour toute réclamation :{" "}
                            <a href="mailto:contact@magistick.fr" className="cgv-lien">
                                contact@magistick.fr
                            </a>
                            .
                        </p>
                    </section>

                    <section className="cgv-carte">
                        <h2>
                            <span className="cgv-numero">10</span>
                            DROIT APPLICABLE
                        </h2>
                        <p className="cgv-texte">
                            Les présentes CGV sont soumises au droit français. En cas de litige, les
                            tribunaux de Tancarville sont compétents.
                        </p>
                    </section>
                </div>
                <EffetGrimoire variante="cgv" />
            </main>
        </div>
    );
}