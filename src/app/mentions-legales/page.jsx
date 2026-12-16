// Style
import Hero from "@/components/global/Hero";
import EffetGrimoire from "@/components/legal/EffetGrimoire";
import '@/css/legal/mentionsLegales.css';

// Titre de l'onglet
export const metadata = {
    title: "Mentions légales | Magistick",
};

export default function MentionsLegales() {
    return (
        <div>
            <Hero
                surtitre="Informations juridiques"
                titrePlein="Mentions"
                titreContour="Légales"
                description="Transparence, grimoires réglementaires et protection de vos données."
            />
            <main className="mentions-conteneur">
                <div className="mentions-avertissement">
                    <span className="mentions-badge">Projet étudiant :</span>
                    <p>
                        Site fictif réalisé dans le cadre d'un projet scolaire. Aucune commande n'est réellement traitée.
                    </p>
                </div>

                <div className="mentions-grille">
                    <section className="mentions-carte">
                        <h2>
                            <span className="mentions-numero">01</span>
                            Éditeur du site
                        </h2>
                        <ul className="mentions-liste">
                            <li>
                                <span className="mentions-cle">Nom de la boutique</span>
                                <span className="mentions-valeur">MagiStick</span>
                            </li>
                            <li>
                                <span className="mentions-cle">Adresse du siège</span>
                                <span className="mentions-valeur">42 rue de la Vérité, 76430 Tancarville</span>
                            </li>
                            <li>
                                <span className="mentions-cle">Email</span>
                                <a href="mailto:contact@magistick.fr" className="mentions-lien">
                                    contact@magistick.fr
                                </a>
                            </li>
                            <li>
                                <span className="mentions-cle">Téléphone</span>
                                <span className="mentions-valeur">01 23 45 67 89</span>
                            </li>
                            <li>
                                <span className="mentions-cle">SIRET</span>
                                <span className="mentions-valeur">012 345 678 94242</span>
                            </li>
                        </ul>
                    </section>

                    <section className="mentions-carte">
                        <h2>
                            <span className="mentions-numero">02</span>
                            Équipe du projet
                        </h2>
                        <ul className="mentions-liste">
                            <li>
                                <span className="mentions-cle">Créateurs</span>
                                <span className="mentions-valeur">
                                    Élias Aymonier, Inès Ledig, Lauryne Monseran, Enzo Gerard, Emilie Deiber
                                </span>
                            </li>
                            <li>
                                <span className="mentions-cle">Cadre académique</span>
                                <span className="mentions-valeur">
                                    Projet réalisé dans le cadre du BUT MMI de 3ème année, année 2026-2027.
                                </span>
                            </li>
                        </ul>
                    </section>

                    <section className="mentions-carte">
                        <h2>
                            <span className="mentions-numero">03</span>
                            Hébergement
                        </h2>
                        <ul className="mentions-liste">
                            <li>
                                <span className="mentions-cle">Hébergeur</span>
                                <span className="mentions-valeur">IONOS</span>
                            </li>
                            <li>
                                <span className="mentions-cle">Site web</span>
                                <a
                                    href="https://www.ionos.fr"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mentions-lien"
                                >
                                    https://www.ionos.fr
                                </a>
                            </li>
                        </ul>
                    </section>

                    <section className="mentions-carte">
                        <h2>
                            <span className="mentions-numero">04</span>
                            Cookies
                        </h2>
                        <p className="mentions-texte">
                            Ce site utilise des cookies essentiels au fonctionnement du panier et à la
                            session utilisateur. Vous pouvez les refuser ou gérer vos préférences via
                            le bandeau de consentement.
                        </p>
                    </section>

                    <section className="mentions-carte">
                        <h2>
                            <span className="mentions-numero">05</span>
                            Données personnelles (RGPD)
                        </h2>
                        <p className="mentions-texte">
                            Les données collectées (nom, email, adresse de livraison) servent uniquement au
                            traitement des commandes et à la relation client.
                        </p>
                        <p className="mentions-texte">
                            Elles ne sont jamais transmises à des tiers. Conformément au RGPD, vous pouvez
                            demander l&apos;accès, la modification ou la suppression de vos données en
                            écrivant à{" "}
                            <a href="mailto:contact@magistick.fr" className="mentions-lien">
                                contact@magistick.fr
                            </a>
                            .
                        </p>
                    </section>

                    <section className="mentions-carte">
                        <h2>
                            <span className="mentions-numero">06</span>
                            Crédits
                        </h2>
                        <ul className="mentions-liste">
                            <li>
                                <span className="mentions-cle">Modèle 3D de la page introuvable</span>
                                <span className="mentions-valeur">
                                    &laquo; PBR Stylized Statue - Mage / Wizard &raquo; par Ignas (Licence CC Attribution)
                                </span>
                            </li>
                            <li>
                                <span className="mentions-cle">Produits en 3D et univers</span>
                                <span className="mentions-valeur">
                                    Créations originales et visuels réalisés par l&apos;équipe MagiStick.
                                </span>
                            </li>
                        </ul>
                    </section>
                </div>
                <EffetGrimoire />
            </main>
        </div>
    );
}