export default function FormulaireContact() {
    return (
        <form className="formulaireContact">
            <label>Votre Email
                <input type="email" name="email" placeholder="Votre email" />
            </label>

            <label>Sujet
                <input type="text" name="sujet" placeholder="Sujet de votre demande" />
            </label>

            <label>Description
                <textarea name="description" placeholder="Décrivez votre demande"/>
            </label>

            <button type="submit">Envoyer</button>
        </form>
    );
}