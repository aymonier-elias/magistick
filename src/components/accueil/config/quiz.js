import { FAMILLES } from './familles.js';

// Questions du quiz de l'accueil. Chaque réponse donne un point à une famille (config/familles.js) :
// e = Les Élémentaires, a = Les Astraux, g = Les Gardiens, o = Les Occultes.
const [e, a, g, o] = FAMILLES;

export const QUESTIONS = [
  { texte: 'Un samedi libre, sans obligation. Tu fais quoi ?', choix: [['Un repas avec tes proches, comme d’habitude', g], ['Tu pars sur un coup de tête, sans destination', e], ['Tu plonges dans un grimoire inconnu de tous', o], ['Tu réserves le restaurant dont tout le monde parle', a]] },
  { texte: 'Un ami te confie un secret important. Ta réaction ?', choix: [['Tu écoutes, et tu lis entre les lignes', o], ['Tu lui conseilles d’en faire une force qui brille', a], ['Tu le scelles d’un sort : il ne sortira jamais', g], ['Tu t’enflammes, sans cacher ce que tu ressens', e]] },
  { texte: 'Qu’est-ce qu’on dit le plus souvent de toi ?', choix: [['« Tu ne tiens pas en place »', e], ['« Tu es un vrai mystère »', o], ['« Tu vises toujours plus haut »', a], ['« Tu vois le bon chez tout le monde »', g]] },
  { texte: 'Un seul objet à emporter sur une île déserte ?', choix: [['Un sceptre étoilé, digne des plus grands mages', a], ['Une amulette protectrice héritée de ta famille', g], ['Une pierre de feu qui ne s’éteint jamais', e], ['Un manuscrit scellé au contenu inconnu', o]] },
  { texte: 'Quelle est ta plus grande peur ?', choix: [['Ne pas pouvoir protéger ceux que tu aimes', g], ['Mener une vie ordinaire', a], ['Être enfermé·e, sans pouvoir bouger', e], ['Que tes secrets soient révélés au grand jour', o]] },
  { texte: 'Tu reçois une grosse somme d’argent. Tu en fais quoi ?', choix: [['Tu la caches dans un coffre ensorcelé, sans rien dire', o], ['Tu pars dès demain au bout du monde', e], ['Tu t’offres le plus précieux sceptre de Magistick', a], ['Tu en donnes à ceux qui en ont besoin', g]] },
  { texte: 'Ton endroit préféré pour réfléchir ?', choix: [['Chez toi, dans ton cocon', g], ['Des ruines oubliées, loin de tout le monde', o], ['Le bord d’une cascade, à écouter l’eau', e], ['Le sommet d’une tour, face aux constellations', a]] },
  { texte: 'Dans un travail de groupe, tu es celui ou celle qui…', choix: [['fonce et lance des idées comme des étincelles', e], ['veille à ce que personne ne soit mis de côté', g], ['prend la parole devant tout le monde', a], ['observe depuis l’ombre et parle peu', o]] },
  { texte: 'Ta soirée idéale ?', choix: [['Une nuit à lire les étoiles dans un observatoire', a], ['Une baignade sous la lune dans un lac sauvage', e], ['Percer un mystère dans une bibliothèque interdite', o], ['Un dîner tranquille, entouré·e des tiens', g]] },
  { texte: 'Si tu pouvais avoir un seul pouvoir, ce serait…', choix: [['Que tout le monde se retourne sur ton passage', a], ['Lire dans les pensées', o], ['Guérir n’importe quelle blessure', g], ['Faire jaillir le feu ou l’eau d’un geste', e]] },
];
