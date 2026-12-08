// Composants
import FormulaireContact from "@/components/contact/FormulaireContact";

// Style
import '@/css/contact/contact.css';


export default function Contact() {
    return(
        <div>
            <h1>Contact</h1>

            <FormulaireContact />

            <div>
                <p>Email : magi@vosIdeesOnt.duGenie</p>
                <p>Adresse : 42 rue de la vérité</p>
            </div>
        </div>
    );
}