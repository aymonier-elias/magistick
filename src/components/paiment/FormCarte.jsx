'use client';

// React
import { useState } from "react";


// Compoents
import { Champ } from "../form/Champ";
import PuceCarte from "@/components/paiment/PuceCarte";

// Utils
import { formaterNumero, formaterDate, chiffres, marqueCarte } from "@/utils/carte";

// Logos des marques (le dossier public est la racine du site : /svg/...)
const LOGOS = {
    visa: "/svg/visa.svg",
    mastercard: "/svg/mastercard.svg",
    amex: "/svg/american-express.svg",
};

export default function Carte() {
    const [titulaire, setTitulaire] = useState(null);
    const [numero, setNumero] = useState("");
    const [date, setDate] = useState("");
    const [cvc, setCvc] = useState("");

    const marque = marqueCarte(numero);
    const estAmex = marque === "amex";

    return (
        <form>

            <div className="carte-bancaire">
                <div className="face">
                    <p className="numero">{formaterNumero(numero.padEnd(estAmex ? 15 : 16, "•"), marque)}</p>
                    {marque ? <img className={`marque ${marque}`} src={LOGOS[marque]} alt={marque} /> : null}
                    <div className="titulaire">
                        <p>{titulaire ? titulaire : "Nom prénom"}</p>
                        <p>{date ? formaterDate(date) : "00/00"}</p>
                    </div>
                    <PuceCarte className="puce" />
                </div>

                {/* Visible quand le champ CVC a le focus (voir paiment.css) */}
                <div className="face verso">
                    <p className="code">{cvc.padEnd(estAmex ? 4 : 3, "•")}</p>
                </div>
            </div>


            <Champ label="Numéro de carte" inputMode="numeric" autoComplete="off"
                placeholder="4242 4242 4242 4242"
                value={formaterNumero(numero, marque)}
                onChange={(e) => {
                    const brut = chiffres(e.target.value, 16);
                    setNumero(marqueCarte(brut) === "amex" ? brut.slice(0, 15) : brut);
                }}
                required />
            <Champ label="Titulaire de la carte" placeholder="Nom Prénom" onChange={(e) => setTitulaire(e.target.value)} />

            <div style={{ display: "flex" }}>
                <Champ label="Date" inputMode="numeric" autoComplete="off" placeholder="MM/AA"
                    value={formaterDate(date)}
                    onChange={(e) => setDate(chiffres(e.target.value, 4))}
                    required />
                <Champ className="cvc" label="CVC" inputMode="numeric" autoComplete="off"
                    placeholder={estAmex ? "1234" : "123"}
                    value={cvc}
                    onChange={(e) => setCvc(chiffres(e.target.value, estAmex ? 4 : 3))}
                    required />
            </div>
        </form>
    );
}