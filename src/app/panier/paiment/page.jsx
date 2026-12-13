import EtapesPanier from "@/components/panier/EtapesPanier";

export default function paiment() {
    return (
        <>
            <EtapesPanier etapeActive={3} />

            <h1>Choisissez votre mod de paiment !</h1>
            <ModePaiment />
        </>
    );
}

function ModePaiment() {
    return (
        <div>
            <div className="actif">
                <p>Carte</p>
                <ul>
                    <li>Visa</li>
                    <li>MC</li>
                    <li>AMEX</li>
                </ul>
                <span></span>
            </div>
            <div>
                <p>Virement</p>
                <p>Sous 2 à 3 jours</p>
                <span></span>
            </div>
            <div>
                <p>Chèque</p>
                <p>À l'atelier</p>
                <span></span>
            </div>
        </div>
    );
}

function Carte() {
    return (
        <>
            <p>Je suis fatiguer je vais le faire plus at'd ej epense déso je suis trop nul OMG</p>
        </>
    );
}