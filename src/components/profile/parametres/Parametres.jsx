// Onglet « Paramètres » du profil : informations du compte, mot de passe,
// accessibilité et zone sensible (déconnexion, suppression du compte).

// bdd
import { deconnexion } from "@/bdd/auth/actions";
import { OPTIONS_ACCESSIBILITE } from "@/bdd/accessibilite/accessibilite";

// Composants
import FormulaireProfile from "@/components/profile/parametres/FormulaireProfile";
import FormulaireMotDePasse from "@/components/profile/parametres/FormulaireMotDePasse";
import FormulaireAccessibilite from "@/components/profile/parametres/FormulaireAccessibilite";
import FormulaireSuppression from "@/components/profile/parametres/FormulaireSuppression";
import { EnteteCarte } from "@/components/profile/commun";


export default function Parametres({ client, accessibilite }) {
    // Options d'accessibilité passées au formulaire (composant client)
    const options = Object.entries(OPTIONS_ACCESSIBILITE).map(([cle, option]) => ({
        cle,
        ...option,
        active: accessibilite.includes(cle),
    }));

    return (
        <>
            <article className="profil-carte aura-bordure">
                <EnteteCarte numero="01" titre="Informations personnelles" />
                <FormulaireProfile client={client} />
            </article>

            <article className="profil-carte aura-bordure">
                <EnteteCarte numero="02" titre="Mot de passe" />
                <FormulaireMotDePasse />
            </article>

            <article className="profil-carte profil-carte-large aura-bordure">
                <EnteteCarte numero="03" titre="Accessibilité" />
                <p className="profil-vide">
                    Ces réglages sont enregistrés sur cet appareil et s’appliquent à tout le site.
                </p>
                <FormulaireAccessibilite options={options} />
            </article>

            <article className="profil-carte profil-carte-large profil-carte-danger aura-bordure">
                <EnteteCarte numero="04" titre="Compte" />

                <div className="profil-compte-action">
                    <div>
                        <h3>Se déconnecter</h3>
                        <p>Vous pourrez vous reconnecter à tout moment.</p>
                    </div>
                    <form action={deconnexion}>
                        <button type="submit" className="profil-bouton profil-bouton-secondaire">
                            Se déconnecter
                        </button>
                    </form>
                </div>

                <div className="profil-compte-action">
                    <div>
                        <h3>Supprimer mon compte</h3>
                        <p>
                            Définitif : vos favoris et informations seront effacés. Vos commandes passées
                            restent enregistrées pour la facturation.
                        </p>
                    </div>
                    <FormulaireSuppression />
                </div>
            </article>
        </>
    );
}
