// Règles d'adresse partagées entre le navigateur (formulaire de commande) et
// le serveur (passerCommande) : une seule règle, vérifiée des deux côtés.

// L'adresse doit commencer par un numéro de rue : « 12 », « 12 bis », « 3B »…
// (Les lieux-dits sans numéro ne sont donc pas acceptés.)
export const NUMERO_RUE = /^\s*\d+/;

// Même règle pour l'attribut HTML pattern (il doit couvrir toute la valeur)
export const PATTERN_NUMERO_RUE = `${NUMERO_RUE.source}.*`;

export const MESSAGE_NUMERO_RUE = 'Indiquez le numéro de rue, par exemple : 12 rue des Lilas.';

// true si l'adresse commence par un numéro
export const aUnNumeroDeRue = (adresse) => NUMERO_RUE.test(String(adresse ?? ''));
