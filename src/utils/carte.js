// Garde seulement les chiffres, jusqu'à `max`
export const chiffres = (valeur, max) => valeur.replace(/\D/g, "").slice(0, max);

// Les premiers chiffres donnent la marque
export function marqueCarte(numero) {
    if (/^3[47]/.test(numero)) return "amex";
    if (/^4/.test(numero)) return "visa";
    if (/^(5[1-5]|2[2-7])/.test(numero)) return "mastercard";
    return null;
}

// Visa / Mastercard : 4-4-4-4, Amex : 4-6-5
export function formaterNumero(numero, marque) {
    const groupes = marque === "amex" ? [4, 6, 5] : [4, 4, 4, 4];
    let debut = 0;
    return groupes
        .map((taille) => numero.slice(debut, (debut += taille)))
        .filter(Boolean)
        .join(" ");
}

// "1228" -> "12/28"
export const formaterDate = (date) =>
    date.length > 2 ? `${date.slice(0, 2)}/${date.slice(2)}` : date;

// Cartes de test acceptées (true) ou refusées (false). Toute autre carte est refusée :
// paiement de démonstration, aucune vraie carte ne doit être saisie.
export const CARTES_TEST = {
    "4242424242424242": true,  // Visa
    "5555555555554444": true,  // Mastercard
    "378282246310005": true,   // Amex
    "4000000000000002": false, // Visa refusée
};

// Vérifie la carte saisie : renvoie un message d'erreur, ou null si le paiement peut partir.
// numero, date (MMAA) et cvc : chiffres seulement.
export function verifierCarte({ numero, date, cvc }) {
    const estAmex = marqueCarte(numero) === "amex";
    if (numero.length !== (estAmex ? 15 : 16)) return "Numéro de carte incomplet.";

    const mois = Number(date.slice(0, 2));
    const annee = 2000 + Number(date.slice(2));
    if (date.length !== 4 || mois < 1 || mois > 12) return "Date d'expiration invalide.";
    // Valable jusqu'à la fin du mois indiqué
    if (new Date(annee, mois, 1) <= new Date()) return "Cette carte est expirée.";

    if (cvc.length !== (estAmex ? 4 : 3)) return "Code de sécurité incomplet.";

    if (!Object.hasOwn(CARTES_TEST, numero)) return "Carte refusée : utilisez une carte de test.";
    if (!CARTES_TEST[numero]) return "Paiement refusé par la banque.";
    return null;
}
