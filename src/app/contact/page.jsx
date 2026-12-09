// Composants
import FormulaireContact from "@/components/contact/FormulaireContact";
import Hero from "@/components/global/Hero";

// Style
import '@/css/contact/contact.css';


export default function Contact() {
    return (
        <div>
            <Hero
                surtitre="Contact"
                titrePlein="Nous"
                titreContour="Contacter"
                description="Une question, une idée, une commande ? Nous sommes là pour vous."
            />

            <FormulaireContact />

            <div>
                <p>Email : magi@vosIdeesOnt.duGenie</p>
                <p>Adresse : 42 rue de la vérité</p>
            </div>
        </div>
    );
}