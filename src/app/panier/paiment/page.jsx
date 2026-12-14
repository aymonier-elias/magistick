import ModePaiment from "@/components/paiment/ModePaiment";
import FormCarte from "@/components/paiment/FormCarte";
import EtapesPanier from "@/components/panier/EtapesPanier";

// Style
import "@/css/panier/panier.css";
import "@/css/panier/paiment.css";

export default function paiment() {
    return (
        <>
            <EtapesPanier etapeActive={3} />

            <h1 className="paiment-titre">Choisissez votre mod de paiment !</h1>
            <ModePaiment />
            <FormCarte />
        </>
    );
}


