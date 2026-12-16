// Numéros de téléphone par pays — partagé navigateur / serveur.
//
// Pour chaque pays : indicatif international, nombre de chiffres du numéro
// national (tel qu'on le tape dans le pays, avec le 0 initial s'il y en a un),
// découpage pour l'affichage, et exemple pour le placeholder.
// zero : le numéro national commence par un 0 qu'on retire à l'international
//        (06 12 34 56 78 -> +33 6 12 34 56 78).

export const PAYS_TELEPHONE = [
    { code: 'FR', nom: 'France', indicatif: '+33', chiffres: [10], groupes: [2, 2, 2, 2, 2], zero: true, exemple: '06 12 34 56 78' },
    { code: 'BE', nom: 'Belgique', indicatif: '+32', chiffres: [9, 10], groupes: [4, 2, 2, 2], zero: true, exemple: '0470 12 34 56' },
    { code: 'CH', nom: 'Suisse', indicatif: '+41', chiffres: [10], groupes: [3, 3, 2, 2], zero: true, exemple: '079 123 45 67' },
    { code: 'LU', nom: 'Luxembourg', indicatif: '+352', chiffres: [9], groupes: [3, 3, 3], zero: false, exemple: '621 123 456' },
    { code: 'DE', nom: 'Allemagne', indicatif: '+49', chiffres: [10, 11], groupes: [4, 3, 4], zero: true, exemple: '0151 234 5678' },
    { code: 'ES', nom: 'Espagne', indicatif: '+34', chiffres: [9], groupes: [3, 2, 2, 2], zero: false, exemple: '612 34 56 78' },
    { code: 'IT', nom: 'Italie', indicatif: '+39', chiffres: [9, 10], groupes: [3, 3, 4], zero: false, exemple: '312 345 6789' },
    { code: 'GB', nom: 'Royaume-Uni', indicatif: '+44', chiffres: [11], groupes: [5, 6], zero: true, exemple: '07400 123456' },
    { code: 'US', nom: 'États-Unis / Canada', indicatif: '+1', chiffres: [10], groupes: [3, 3, 4], zero: false, exemple: '555 123 4567' },
    { code: 'MA', nom: 'Maroc', indicatif: '+212', chiffres: [10], groupes: [2, 2, 2, 2, 2], zero: true, exemple: '06 12 34 56 78' },
];

export const PAYS_PAR_DEFAUT = PAYS_TELEPHONE[0];

export const paysParCode = (code) => PAYS_TELEPHONE.find((p) => p.code === code) ?? PAYS_PAR_DEFAUT;

// Nombre maximum de chiffres pour un pays
export const chiffresMax = (pays) => Math.max(...pays.chiffres);

// "0612345678" -> "06 12 34 56 78" selon le découpage du pays.
// Les chiffres en trop (au-delà du découpage) restent dans le dernier groupe.
export function formaterNational(chiffres, pays) {
    const morceaux = [];
    let reste = chiffres;
    for (const [i, taille] of pays.groupes.entries()) {
        if (!reste) break;
        const dernier = i === pays.groupes.length - 1;
        morceaux.push(dernier ? reste : reste.slice(0, taille));
        reste = dernier ? '' : reste.slice(taille);
    }
    return morceaux.join(' ');
}

// Numéro complet : nombre de chiffres attendu pour le pays
export const estComplet = (chiffres, pays) => pays.chiffres.includes(chiffres.length);

// Format enregistré : "+33 6 12 34 56 78" (lisible, et appelable depuis l'étranger)
export function formaterInternational(chiffres, pays) {
    const national = formaterNational(chiffres, pays);
    // Le 0 national disparaît derrière l'indicatif
    return `${pays.indicatif} ${pays.zero ? national.replace(/^0/, '') : national}`;
}

// Lit un numéro enregistré ("+33 6 12…" ou "06 12…") -> { pays, chiffres nationaux }
export function lireNumero(valeur) {
    const brut = String(valeur ?? '').trim();
    if (!brut.startsWith('+')) {
        return { pays: PAYS_PAR_DEFAUT, chiffres: brut.replace(/\D/g, '') };
    }

    const chiffresIntl = brut.replace(/\D/g, '');
    // Indicatif le plus long qui correspond (+352 avant +3…)
    const pays = [...PAYS_TELEPHONE]
        .sort((a, b) => b.indicatif.length - a.indicatif.length)
        .find((p) => chiffresIntl.startsWith(p.indicatif.slice(1)));

    if (!pays) return { pays: PAYS_PAR_DEFAUT, chiffres: chiffresIntl };
    const national = chiffresIntl.slice(pays.indicatif.length - 1);
    return { pays, chiffres: pays.zero ? `0${national}` : national };
}
