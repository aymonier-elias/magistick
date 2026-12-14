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