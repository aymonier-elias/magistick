// Next / React
import Link from "next/link";
import { Mail, MapPin, MessageCircleQuestionMark } from "lucide-react";

// bdd
import { getUtilisateurConnecte } from "@/bdd/auth/session";

// Composants
import FormulaireContact from "@/components/contact/FormulaireContact";
import IllustrationAtelier from "@/components/contact/IllustrationAtelier";
import Feuilles from "@/components/global/Feuilles";
import Hero from "@/components/global/Hero";

// Style
import '@/css/contact/contact.css';


export const metadata = {
    title: "Contact | Magistick",
};

export default async function Contact() {
    // Client connecté : son nom et son e-mail pré-remplissent le formulaire
    const utilisateur = await getUtilisateurConnecte();

    return (
        <div>
            <Hero
                surtitre="Contact"
                titrePlein="Nous"
                titreContour="Contacter"
                description="Une question, une idée, une commande ? Nous sommes là pour vous."
            />

            <Feuilles contact />

            {/* Enveloppe à gauche, atelier à droite (css/contact/enveloppe.css) */}
            <div className="contact-corps">
                <FormulaireContact utilisateur={utilisateur} />

                <aside className="atelier aura-bordure">
                    <div className="atelier-image">
                        <img src="/contact/illustration_page_contact.jpeg" alt="Visuel de la construction d'un sceptre à l'atelier" />
                    </div>
                    <h2>L'atelier MagiStick</h2>

                    <ul>
                        <li>
                            <Mail aria-hidden="true" />
                            <p><span>Email</span> <a href="mailto:magistick@contact.fr">magistick@contact.fr</a></p>
                        </li>
                        <li>
                            <MapPin aria-hidden="true" />
                            <p><span>Adresse</span> 42 rue de la Vérité, 76430 Tancarville</p>
                        </li>
                        <li>
                            <MessageCircleQuestionMark aria-hidden="true" />
                            <p><span>Une question rapide ?</span> <Link href="/faq">La réponse est peut-être dans la FAQ →</Link></p>
                        </li>
                    </ul>
                </aside>
            </div>
        </div>
    );
}