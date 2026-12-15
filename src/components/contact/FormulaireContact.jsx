// React
import { Send } from "lucide-react";

export default function FormulaireContact() {
    return (
        <form className="formulaireContact aura-bordure">
            <div className="nomPrenom">
                <label>Votre prénom
                    <input type="text" name="prenom" placeholder="Votre prénom" />
                </label>

                <label>Votre nom
                    <input type="text" name="nom" placeholder="Votre nom" />
                </label>
            </div>

            <label>Votre Email
                <input type="email" name="email" placeholder="Votre email" />
            </label>

            <label>Sujet
                <input type="text" name="sujet" placeholder="Sujet de votre demande" />
            </label>

            <label>Description
                <textarea name="description" placeholder="Décrivez votre demande" maxLength="500" />
            </label>

            <button type="submit">
                Envoyer le message
                <Send size={22} strokeWidth={2} aria-hidden="true" />
            </button>
        </form>
    );
}