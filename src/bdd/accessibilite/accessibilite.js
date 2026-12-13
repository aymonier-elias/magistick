// Préférences d'accessibilité — serveur uniquement.
//
// Gardées dans un cookie (pas besoin d'être connecté), lu par le layout qui
// ajoute une classe a11y-<option> sur <html>. Les styles sont dans global.css.
//
// Lecture : getAccessibilite() (layout, page Paramètres).
// Modification : enregistrerAccessibilite() dans accessibilite/actions.js.
import 'server-only';
import { cookies } from 'next/headers';

export const COOKIE_ACCESSIBILITE = 'accessibilite';

// Options proposées : clé (classe a11y-<cle>) -> libellé et explication
export const OPTIONS_ACCESSIBILITE = {
  mouvement: {
    libelle: 'Réduire les animations',
    aide: 'Coupe les transitions, animations et l’effet de lumière autour du curseur.',
  },
  texte: {
    libelle: 'Agrandir le texte',
    aide: 'Affiche tout le site un peu plus grand.',
  },
  contraste: {
    libelle: 'Contraste renforcé',
    aide: 'Textes secondaires et bordures plus visibles.',
  },
  scrollbar: {
    libelle: 'Afficher la barre de défilement',
    aide: 'Remplace la jauge décorative par la barre de défilement classique.',
  },
};

// Options activées, ex. ['mouvement', 'texte']
export async function getAccessibilite() {
  const valeur = (await cookies()).get(COOKIE_ACCESSIBILITE)?.value ?? '';
  return valeur.split(',').filter((cle) => Object.hasOwn(OPTIONS_ACCESSIBILITE, cle));
}
