'use client';

// Choix du mode de paiement et paiement du panier (page /panier/paiment).
// La commande est créée seulement au paiement (Server Action payer).

// React
import { useState, useTransition } from "react";

// bdd
import { payer } from "@/bdd/panier/actions";

// Composants
import ModePaiment from "@/components/paiment/ModePaiment";
import FormCarte from "@/components/paiment/FormCarte";
import { BoutonPrincipal } from "@/components/form/Champ";

// Explications des modes hors ligne : la commande attend le paiement
const HORS_LIGNE = {
    virement: {
        titre: "Virement bancaire",
        texte: "Nos coordonnées bancaires vous seront envoyées par e-mail. Votre commande sera préparée dès réception du virement, sous 2 à 3 jours.",
    },
    cheque: {
        titre: "Chèque",
        texte: "Déposez votre chèque à l'ordre de Magistick à l'atelier. Votre commande sera préparée dès son encaissement.",
    },
};

// total : montant à payer, déjà formaté (« 942,30 € »)
export default function Paiement({ total }) {
    const [mode, setMode] = useState("carte");
    const [erreur, setErreur] = useState(null);
    const [enCours, demarrer] = useTransition();

    // Si tout se passe bien, payer redirige vers la confirmation
    const lancer = (moyen) => {
        setErreur(null);
        demarrer(async () => {
            const resultat = await payer(moyen);
            if (resultat?.erreur) setErreur(resultat.erreur);
        });
    };

    const changerMode = (nouveau) => {
        setMode(nouveau);
        setErreur(null);
    };

    return (
        <>
            <section className="commande-carte aura-bordure">
                <h2 className="commande-carte-titre">
                    <span className="commande-numero">01</span>
                    Mode de paiement
                </h2>
                <ModePaiment mode={mode} setMode={changerMode} />
            </section>

            {mode === "carte" ? (
                <FormCarte total={total} payer={lancer} enCours={enCours} erreur={erreur} setErreur={setErreur} />
            ) : (
                <form
                    className="commande-carte aura-bordure"
                    onSubmit={(e) => {
                        e.preventDefault();
                        lancer(mode);
                    }}
                >
                    <h2 className="commande-carte-titre">
                        <span className="commande-numero">02</span>
                        {HORS_LIGNE[mode].titre}
                    </h2>
                    <p className="paiment-info">{HORS_LIGNE[mode].texte}</p>

                    {erreur ? <p role="alert">{erreur}</p> : null}
                    <BoutonPrincipal disabled={enCours}>
                        {enCours ? "Validation..." : `Valider la commande (${total})`}
                    </BoutonPrincipal>
                </form>
            )}
        </>
    );
}
