// bdd
import { getUtilisateurConnecte } from "@/bdd/auth/session";

// Composants
import FormulaireContact from "@/components/contact/FormulaireContact";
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

            <FormulaireContact utilisateur={utilisateur} />

            <div className="infos aura-bordure">
                <h2>L'atelier MagiStick</h2>
                <p>Email : <span>magistick@contact.fr</span></p>
                <p>Adresse : <span>42 rue de la Vérité, 76430 Tancarville</span></p>
            </div>
        </div>
    );
}
