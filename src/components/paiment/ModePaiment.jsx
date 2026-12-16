'use client';

// Boutons de choix du mode de paiement. Le choix est gardé par le parent (Paiement.jsx).
export default function ModePaiment({ mode, setMode }) {
    // Bouton d'un mode, actif s'il est choisi
    const bouton = (cle, contenu) => (
        <button
            type="button"
            className={mode === cle ? "actif" : undefined}
            aria-pressed={mode === cle}
            onClick={() => setMode(cle)}
        >
            {contenu}
            <span></span>
        </button>
    );

    return (
        <div className="modes-paiment">
            {bouton("carte", <>
                <p>Carte</p>
                <ul>
                    <li className="badge-visa">
                        <img src="/svg/visa.svg" alt="Visa" />
                    </li>
                    <li className="badge-mc">
                        <img src="/svg/mastercard.svg" alt="Mastercard" />
                    </li>
                </ul>
            </>)}
            {bouton("virement", <>
                <p>Virement</p>
                <p>Sous 2 à 3 jours</p>
            </>)}
            {bouton("cheque", <>
                <p>Chèque</p>
                <p>À l'atelier</p>
            </>)}
        </div>
    );
}
