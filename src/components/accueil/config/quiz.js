import { FAMILLES } from './familles.js';

// Questions du quiz de l'accueil. Chaque réponse donne un point à une famille (config/familles.js) :
// e = Les Élémentaires, a = Les Astraux, g = Les Gardiens, o = Les Occultes.
const [e, a, g, o] = FAMILLES;

export const QUESTIONS = [
  { texte: 'Au cœur de la nuit, vers quoi ta main se tend-elle ?', choix: [['La flamme d’une bougie', e], ['La première étoile du ciel', a], ['Le tronc d’un vieil arbre', g], ['Une ombre qui bouge toute seule', o]] },
  { texte: 'Une porte s’ouvre devant toi. Que trouves-tu derrière ?', choix: [['Une forêt qui respire', g], ['Un escalier qui descend dans le noir', o], ['Une cascade au bord d’un volcan', e], ['Un observatoire sans toit', a]] },
  { texte: 'Ton ami est en danger. Que fais-tu ?', choix: [['Je lance une lumière pour le guider', a], ['Je fonce sans réfléchir', e], ['Je tends un piège dans l’ombre', o], ['Je dresse un bouclier autour de lui', g]] },
  { texte: 'Quel bruit t’apaise le plus ?', choix: [['L’orage, au loin', o], ['Le vent dans les feuilles', g], ['Le silence d’un ciel dégagé', a], ['Le crépitement du feu', e]] },
  { texte: 'On t’offre un pouvoir pour un seul jour. Lequel ?', choix: [['Commander au feu et à la mer', e], ['Lire les secrets des autres', o], ['Soigner ce qui est abîmé', g], ['Voler parmi les étoiles', a]] },
  { texte: 'Que veux-tu que l’on retienne de toi ?', choix: [['Ma sagesse', a], ['Ma loyauté', g], ['Mon audace', e], ['Mon mystère', o]] },
];
