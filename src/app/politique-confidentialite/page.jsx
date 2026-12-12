import Hero from "@/components/global/Hero";
import EffetGrimoire from "@/components/legal/EffetGrimoire";
import "@/css/legal/politiqueConfidentialite.css";

export const metadata = {
    title: "Politique de confidentialité | Magistick",
};

export default function PolitiqueConfidentialite() {
    return (
        <div>
            <Hero
                surtitre="Sanctuaire des données"
                titrePlein="Politique de"
                titreContour="Confidentialité"
                description="Comment les arcanes de MagiStick protègent et utilisent vos informations personnelles."
            />

            <main className="confidentialite-conteneur">
                <div className="confidentialite-avertissement">
                    <span className="confidentialite-badge">Projet étudiant :</span>
                    <p>
                        Site fictif réalisé dans le cadre d&apos;un projet scolaire. Aucune commande
                        n&apos;est réellement traitée.
                    </p>
                </div>

                <div className="confidentialite-grille">
                    <section className="confidentialite-carte">
                        <h2>
                            <span className="confidentialite-numero">01</span>
                            RESPONSABLE DU TRAITEMENT
                        </h2>
                        <p className="confidentialite-texte">
                            Magistick, 42 rue de la Vérité, 76430 Tancarville,{" "}
                            <a href="mailto:contact@magistick.fr" className="confidentialite-lien">
                                contact@magistick.fr
                            </a>
                        </p>
                    </section>

                    <section className="confidentialite-carte">
                        <h2>
                            <span className="confidentialite-numero">02</span>
                            DONNÉES COLLECTÉES
                        </h2>
                        <ul className="confidentialite-liste">
                            <li>- Identité : nom, prénom</li>
                            <li>- Coordonnées : email, téléphone, adresse de livraison et de facturation</li>
                            <li>- Commande : produits achetés, historique</li>
                            <li>- Navigation : cookies, adresse IP</li>
                        </ul>
                    </section>

                    <section className="confidentialite-carte">
                        <h2>
                            <span className="confidentialite-numero">03</span>
                            FINALITÉS ET BASES LÉGALES
                        </h2>
                        <ul className="confidentialite-liste">
                            <li>- Traiter et livrer les commandes (exécution du contrat)</li>
                            <li>- Gérer la relation client et le service après-vente (exécution du contrat)</li>
                            <li>- Envoyer la newsletter (consentement)</li>
                            <li>- Mesurer l&apos;audience du site (consentement)</li>
                            <li>- Respecter nos obligations comptables et légales (obligation légale)</li>
                        </ul>
                    </section>

                    <section className="confidentialite-carte">
                        <h2>
                            <span className="confidentialite-numero">04</span>
                            DURÉE DE CONSERVATION
                        </h2>
                        <ul className="confidentialite-liste">
                            <li>- Données clients : 3 ans après le dernier achat</li>
                            <li>- Factures : 10 ans (obligation comptable)</li>
                            <li>- Cookies : 13 mois maximum</li>
                        </ul>
                    </section>

                    <section className="confidentialite-carte">
                        <h2>
                            <span className="confidentialite-numero">05</span>
                            DESTINATAIRES
                        </h2>
                        <p className="confidentialite-texte">
                            Les données sont accessibles uniquement à Magistick et à ses
                            prestataires (paiement, livraison, hébergement), dans la limite nécessaire
                            à leur mission. Elles ne sont jamais vendues.
                        </p>
                    </section>

                    <section className="confidentialite-carte">
                        <h2>
                            <span className="confidentialite-numero">06</span>
                            VOS DROITS
                        </h2>
                        <p className="confidentialite-texte">
                            Conformément au RGPD, vous pouvez accéder à vos données, les rectifier,
                            les supprimer, limiter ou vous opposer à leur traitement, et demander leur
                            portabilité. Pour cela, écrivez à{" "}
                            <a href="mailto:contact@magistick.fr" className="confidentialite-lien">
                                contact@magistick.fr
                            </a>
                            . Vous pouvez aussi introduire une réclamation auprès de la CNIL (
                            <a
                                href="https://www.cnil.fr"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="confidentialite-lien"
                            >
                                www.cnil.fr
                            </a>
                            ).
                        </p>
                    </section>

                    <section className="confidentialite-carte confidentialite-carte-large">
                        <h2>
                            <span className="confidentialite-numero">07</span>
                            COOKIES
                        </h2>
                        <p className="confidentialite-texte">
                            Ce site utilise des cookies essentiels (panier, session) et, avec votre
                            accord, des cookies de mesure d&apos;audience.
                        </p>
                    </section>
                </div>

                <EffetGrimoire variante="confidentialite" />
            </main>
        </div>
    );
}