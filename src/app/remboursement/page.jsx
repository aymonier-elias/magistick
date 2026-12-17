// bdd
import { getUtilisateurConnecte } from "@/bdd/auth/session";

// Composants
import FormulaireRemboursement from "@/components/remboursement/FormulaireRemboursement";
import Hero from "@/components/global/Hero";

// Style
import '@/css/remboursement/remboursement.css';


export const metadata = {
    title: "Remboursement | Magistick",
};

export default async function Remboursement() {
    // Client connecté : son nom et son e-mail pré-remplissent le formulaire
    const utilisateur = await getUtilisateurConnecte();

    return (
        <div>
            <Hero
                surtitre="Remboursement"
                titrePlein="Demander un"
                titreContour="Remboursement"
                description="Vous n'êtes pas satisfait de votre commande ? Contactez nous pour en discuter."
            />

            <FormulaireRemboursement utilisateur={utilisateur} />

            <div className="infos aura-bordure">
                <h2>L'atelier MagiStick</h2>
                <p>Email : <span>magistick@contact.fr</span></p>
                <p>Adresse : <span>42 rue de la Vérité, 76430 Tancarville</span></p>
            </div>
        </div>
    );
}