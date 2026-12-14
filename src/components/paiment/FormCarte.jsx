'use client';

// React
import { useEffect, useRef, useState } from "react";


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

    // La souris sert de lampe, même hors de la carte : sa position est donnée à paiment.css.
    // 0 = centre de la carte, ±0.5 = ses bords, plus loin = hors de la carte.
    const carteRef = useRef(null);
    useEffect(() => {
        const eclairer = (e) => {
            const carte = carteRef.current;
            if (!carte) return;
            const zone = carte.getBoundingClientRect();
            // offsetWidth / offsetHeight : taille réelle, même pendant que la carte tourne
            const x = (e.clientX - zone.left - zone.width / 2) / carte.offsetWidth;
            const y = (e.clientY - zone.top - zone.height / 2) / carte.offsetHeight;
            carte.style.setProperty("--sourisX", x);
            carte.style.setProperty("--sourisY", y);
        };
        window.addEventListener("mousemove", eclairer);
        return () => window.removeEventListener("mousemove", eclairer);
    }, []);

    return (
        <form className="commande-carte aura-bordure">
            <h2 className="commande-carte-titre">
                <span className="commande-numero">02</span>
                Informations de la carte
            </h2>

            <div className="carte-bancaire" ref={carteRef}>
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

            <div className="commande-grille-2">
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