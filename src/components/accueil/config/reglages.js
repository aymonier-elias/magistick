// RÉGLAGES À MODIFIER EN PRIORITÉ
// distance : recul relatif ; plus petit = plus proche.
// rotation : angle parcouru avec le scroll, en degrés.
// height : hauteur de la caméra par rapport à sa distance.
export const SETTINGS = { distance: 0.89, rotation: 100, height: 0.16 };
// Pendant les cartes, la caméra s'approche (cardsDistance) et se met plus à niveau (cardsHeight).
export const CARDS_CAMERA = { distance: 0.72, height: 0.05 };

// angle : position autour de l'arbre ; radius : éloignement du centre.
// height : altitude ; scale : taille relative à la base originale.
export const ISLANDS = [
  { angle: 12, radius: 4.3, height: 1.65, scale: 0.28 },
  { angle: 72, radius: 4.6, height: 2.2, scale: 0.23 },
  { angle: 132, radius: 4.2, height: 2.65, scale: 0.30 },
  { angle: 192, radius: 4.5, height: 1.9, scale: 0.25 },
  { angle: 252, radius: 4.3, height: 2.4, scale: 0.32 },
  { angle: 312, radius: 4.6, height: 1.6, scale: 0.22 },
];

// Fond de la scène (nébuleuse) : profond = haut du ciel ; horizon = bande centrale ;
// fumee / voile = nuages violets et bleus ; lueur = lumière magique au sol ; brume = brouillard de la scène.
export const CIEL = {
  // couleurs du ciel du soir (comme l'image aux dragons)
  profond: '#141030', horizon: '#3a2a6e', fumee: '#a27fd6', voile: '#4b3a8c', lueur: '#8a5bbf',
  coucher: '#e79bc4', // rose de l'horizon et des reflets des traînées
  aurore: ['#8a4dff', '#3fd7ff'], auroreForce: 0, // (aurores désactivées)
  brume: '#1c1538', brumeDensite: 0.011, solRayon: 5.5, solIntensite: 0.55,
  solHauteur: -2.97, // la lueur magique est posée sur le sol du sanctuaire
  resolution: 1024, // netteté du fond calculé une fois
  intensite: 0.8, // luminosité du fond
};

// Sanctuaire autour de l'arbre (arcade de colonnes et d'arches gothiques, sol de pierre polie).
// rayon : éloignement de l'arcade ; travees : nombre d'arches ; sol : hauteur du sol ;
// hauteur : hauteur des colonnes ; ruine : quelques colonnes brisées ; rayons : force des rayons de lumière.
export const SANCTUAIRE = { rayon: 27, travees: 18, sol: -3, hauteur: 11, ruine: true, rayons: 0.04, remplage: true };

// Brouillard derrière l'arcade (fond de la scène) : couleurs du bas vers le haut, lueur des nappes, luminosité.
export const BROUILLARD = { bas: '#2a1d52', milieu: '#5b4694', haut: '#1b1440', lueur: '#8d62b8', intensite: 0.62 };

// budget : temps de calcul visé par image (ms), mesuré pendant l'écran de chargement pour choisir la résolution ;
// tropLent : au-delà (ms), l'ordinateur est trop faible : on affiche directement la bannière, sans 3D.
// Fluidité : résolution max (1 = plus léger) ; la résolution baisse seule si les images ralentissent.
// refraction : garder la vraie réfraction du cristal de l'arbre (beaucoup plus lourd : false conseillé).
export const PERFORMANCE = { pixelRatioMax: 1.1, pixelRatioMin: 0.6, imageCible: 1000 / 52, budget: 13, tropLent: 60, refraction: false };

// Flottement : amplitude en unités 3D, vitesse en radians par seconde.
export const FLOATING = { treeAmplitude: 0.12, islandAmplitude: 0.10, speed: 0.85 };

// Cristaux sur les petites îles, dans l'ordre des îles (modèles : public/accueil/models/cristaux.glb).
// size : taille générale ; taille : échelle de la pierre ; opacite : 0 = verre, 1 = opaque ; lueur : lumière intérieure ;
// couleurs : [bas, milieu, pointe], rouge-vert-bleu entre 0 et 1, d'après les dégradés de Blender.
export const STONES = { size: 1.35, pierres: [
  { nom: 'Pierre_Morganite', taille: 0.58, opacite: 0.45, lueur: 0.1, couleurs: [[1, 0.42, 0.32], [1, 0.24, 0.32], [1, 0.14, 0.34]] },
  { nom: 'Pierre_AmethysteCourte', taille: 0.74, opacite: 0.5, lueur: 0.12, couleurs: [[0.42, 0.2, 1], [0.26, 0.08, 1], [0.14, 0.03, 0.9]] },
  { nom: 'Pierre_KunzitePlate', taille: 0.6, opacite: 0.45, lueur: 0.1, couleurs: [[1, 0.35, 0.7], [0.9, 0.16, 0.65], [0.6, 0.08, 0.75]] },
  { nom: 'Pierre_Rubellite', taille: 0.66, opacite: 0.5, lueur: 0.12, couleurs: [[1, 0.1, 0.2], [0.9, 0.03, 0.1], [0.65, 0.01, 0.06]] },
  { nom: 'Pierre_AigueMarine', taille: 0.62, opacite: 0.45, lueur: 0.1, couleurs: [[0.3, 0.85, 1], [0.1, 0.6, 0.9], [0.03, 0.35, 0.8]] },
  { nom: 'Pierre_QuartzFantome', taille: 0.6, opacite: 0.3, lueur: 0.06, couleurs: [[0.95, 0.8, 1], [0.75, 0.6, 1], [0.7, 0.55, 1]] },
] };

// Partage du scroll : rotation de la caméra, puis cartes, puis (le reste) réduction de la scène dans le titre.
// (Longueur totale du scroll : .journey dans css/accueil/accueil.css.)

// Réduction finale : vueArbre = recul de la caméra dans le portail (0 = proche, 1 = vue du début) ; titleStart = moment où le titre commence à apparaître.
export const REDUCTION = { vueArbre: 0.25, titleStart: 0.45 };
export const SCROLL = { rotationShare: 0.31, cardsShare: 0.465 };

// Spirale de cartes autour de l'arbre (comme un escalier en colimaçon).
// radius : éloignement du tronc ; step : angle entre deux cartes (degrés) ;
// rise : écart de hauteur entre deux cartes ; width/height : taille d'une carte ;
// visible : nombre de cartes visibles de chaque côté de la carte de face ; fade : douceur du fondu ;
// pause : ralentissement quand une carte est de face (0 = vitesse constante, 1 = arrêt complet) ;
// debut / fin : moments (part de la phase des cartes) où la 1re et la dernière carte sont de face ;
// faceCamera : 0 = cartes plaquées sur la spirale, 1 = toujours tournées vers nous ;
// vitesseMax : nombre de cartes par seconde au maximum, même si on scrolle très vite ;
// ralenti / elan : vitesse maximale du scroll (cartes par seconde) devant une carte / entre deux cartes ;
// versCercle : la même vitesse maximale, entre la dernière carte et le cercle de la bannière ;
// balancement : léger va-et-vient de l'objet (il ne fait plus de tours complets) ;
// circle : rayon du cercle magique ; objectSize : hauteur de l'objet 3D (part de la carte) ;
// objectDepth : avancée de l'objet devant la carte ; reflets : brillance ;
// backgroundIntensity : force du fond magique (0 = fond noir, 1 = très lumineux) ; labelSize : hauteur du texte de l'élément ;
// centerY : hauteur de la carte de face (0 = sol, 1 = haut de l'arbre).
export const CARDS = { radius: 4.6, step: 30, rise: 1.3, width: 2.3, height: 2.5, visible: 1, fade: 0.6, pause: 0.6, centerY: 0.54,
  debut: 0.16, fin: 0.98, faceCamera: 0.7, vitesseMax: 5, ralenti: 2, elan: 5, versCercle: 2.4, balancement: 0.38,
  circle: 0.3, objectSize: 0.88, objectDepth: 0.35, reflets: 1.6, backgroundIntensity: 0.28, labelSize: 0.25,
  ombre: { x: 0.07, y: -0.06, opacite: 0.35 } }; // ombre de l'objet sur la carte (décalage, force)

// Les petites îles et leurs pierres disparaissent quand les cartes arrivent (part de la phase des cartes).
export const HIDE_ISLANDS = { start: 0, end: 0.07 };

// Cartes affichées, dans l'ordre. modele : fichier .glb dans public/accueil/models/batons
// (ou 'grimoire' pour le grimoire 3D) ; couleurs : [lumière, fond] du fond animé ;
// centre : hauteur du cercle magique sur la carte (0 bas, 1 haut) ; taille : échelle de l'objet (1 par défaut) ;
// element : nom et couleur écrits en bas à gauche de la carte (police Orbitron).
export const CARD_LIST = [
  { modele: 'baton_ambre_spirale.glb', nom: 'Ambre Spirale', element: { nom: 'Feu', couleur: '#ff8a2b' }, couleurs: ['#ffae42', '#b4400c'], centre: 0.72 },
  { modele: 'sceptre_heliodore_solaire.glb', nom: 'Héliodore Solaire', element: { nom: 'Céleste', couleur: '#ffd23f' }, couleurs: ['#ffd36b', '#ff7a00'], centre: 0.72 },
  { modele: 'baton_lunaire_amethyste.glb', nom: 'Lunaire Améthyste', element: { nom: 'Blanche', couleur: '#e6e9ff' }, couleurs: ['#a57bff', '#2f5bd8'], centre: 0.72 },
  { modele: 'sceptre_rose_argent.glb', nom: 'Couronne Rose', element: { nom: 'Prestige', couleur: '#ff6fb5' }, couleurs: ['#ff7cc0', '#9b4dff'], centre: 0.72 },
  { modele: 'grimoire', nom: 'Grimoire', element: { nom: 'Désolation', couleur: '#c77dff' }, couleurs: ['#c084fc', '#db2777'], centre: 0.5, taille: 0.6 },
  { modele: 'sceptre_solaire_emeraude.glb', nom: 'Solaire Émeraude', element: { nom: 'Sanctuaire', couleur: '#4ade80' }, couleurs: ['#4ade80', '#0f766e'], centre: 0.72 },
];
