import { REDUCTION } from '../config/reglages.js';

// Dernière étape du scroll (inspirée de nk.studio) :
// la scène plein écran rétrécit en un portail rond et vient se loger dans l'anneau doré
// de la bannière (components/Portail.jsx), pendant que le titre apparaît à côté.
// La scène garde ses proportions : elle est recadrée (comme object-fit: cover), jamais déformée.

const clamp01 = x => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;

export function creerReduction({ bloc, cadre, scene, vignette, final, fond, emplacement, surArrivee }) {
  let previous = -1, arrive = null;

  function update(progress) {
    const p = clamp01(progress);
    if (Math.abs(p - previous) < 1e-4) return;
    previous = p;
    // Le header du site apparaît quand l'arbre est (presque) dans son cercle.
    if ((p > 0.8) !== arrive) { arrive = p > 0.8; surArrivee?.(arrive); }

    // Titre : apparaît pendant que la scène rétrécit.
    const show = smooth(REDUCTION.titleStart, 1, p);
    final.style.opacity = show.toFixed(3);
    final.style.setProperty('--decalage', ((1 - show) * 40).toFixed(1) + 'px');
    final.style.visibility = p > 0 ? 'visible' : 'hidden';
    fond.style.visibility = p > 0 ? 'visible' : 'hidden'; // caché par la scène tant qu'elle est plein écran
    final.style.setProperty('--ouvert', show.toFixed(3));
    fond.style.setProperty('--ouvert', smooth(0.55, 1, p).toFixed(3)); // les sceptres se déploient à l'arrivée
    if (vignette) vignette.style.opacity = (1 - smooth(0, 0.4, p)).toFixed(3);

    // Position et taille : tout est en CSS (.cadre dans global.css). L'arbre et l'anneau doré utilisent
    // les mêmes variables --portail-* : ils ne peuvent pas se décaler, quel que soit le défilement.
    const e = easeInOut(p), d = emplacement.offsetWidth;
    cadre.style.setProperty('--e', e.toFixed(5));
    // La scène garde sa taille réelle et est réduite par transform (recadrage « cover »).
    const k = Math.max(lerp(bloc.clientWidth, d, e) / scene.offsetWidth, lerp(bloc.clientHeight, d, e) / scene.offsetHeight);
    scene.style.transform = p === 0 ? '' : `translate(-50%, -50%) scale(${k})`;
  }

  // Si la fenêtre change de taille, on recale la scène dans son cercle.
  function recaler() { if (previous > 0) { const p = previous; previous = -1; update(p); } }
  window.addEventListener('resize', recaler);

  return {
    update,
    dispose() {
      window.removeEventListener('resize', recaler);
      cadre.style.cssText = ''; scene.style.transform = '';
    }
  };
}
