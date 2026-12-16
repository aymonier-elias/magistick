import { mouvementReduit } from '../effets/mouvement.js';
import { SCROLL, CARDS, CARD_LIST } from '../config/reglages.js';

// Petit ralentissement sur les cartes, puis jusqu'à ce que l'arbre soit dans son cercle. Avant et après, le défilement est
// celui du navigateur, sans aucune modification. Entre les deux, la molette garde son effet normal mais
// la vitesse est plafonnée : plus basse quand une carte est de face, libre entre deux cartes.
// On voit donc chaque carte, sans arrêt forcé. Réglages : CARDS.ralenti, CARDS.elan et CARDS.versCercle (config/reglages.js).
// Sur téléphone, le navigateur marque chaque carte grâce aux repères .etape (global.css).
export function activerEtapes(page) {
  const total = CARD_LIST.length;
  const part = i => SCROLL.rotationShare + SCROLL.cardsShare * (CARDS.debut + (CARDS.fin - CARDS.debut) * i / (total - 1));

  const reperes = CARD_LIST.map((_, i) => {
    const el = document.createElement('i'); el.className = 'etape'; el.setAttribute('aria-hidden', 'true');
    el.style.top = `calc((100% - 100svh) * ${part(i)})`;
    page.appendChild(el); return el;
  });
  const retirer = () => reperes.forEach(el => el.remove());
  if (mouvementReduit()) return retirer;

  // Position dans le parcours, comptée en cartes : 0 = 1re carte de face, 1 = 2e, etc.
  const y = i => page.offsetTop + (page.offsetHeight - window.innerHeight) * part(i);
  const DEBUT = -0.4; // début de la zone ralentie
  const FIN = total - 1 + (1 - part(total - 1)) / (part(1) - part(0)); // fin : l'arbre est dans son cercle
  let boucle = 0, avant = 0, pos = 0, but = 0, derniere = -1e4, precedent = window.scrollY;

  const lacher = () => { cancelAnimationFrame(boucle); boucle = 0; precedent = window.scrollY; };
  function avancer(t) {
    const dt = Math.min(0.05, (t - avant) / 1000); avant = t;
    if (Math.abs(window.scrollY - pos) > 4) return lacher(); // clavier, barre de défilement, lien : on laisse faire
    const pas = y(1) - y(0), c = (pos - y(0)) / pas;
    const proche = c > DEBUT && c < FIN ? Math.exp(-(((c - Math.round(c)) / 0.24) ** 2)) : 0;
    let vitesse = CARDS.elan + (CARDS.ralenti - CARDS.elan) * proche;
    if (c > total - 1 && c < FIN) { // de la dernière carte au cercle : allure douce et régulière
      const k = Math.min(1, (c - total + 1) / 0.4);
      vitesse = CARDS.ralenti + (CARDS.versCercle - CARDS.ralenti) * k;
    }
    const max = pas * vitesse * dt;
    pos += Math.max(-max, Math.min(max, (but - pos) * (1 - Math.exp(-dt * 11))));
    window.scrollTo({ top: pos, behavior: 'instant' });
    if (Math.abs(but - pos) < 0.6) return lacher();
    boucle = requestAnimationFrame(avancer);
  }
  function viser(depart, cible) {
    const pas = y(1) - y(0);
    if (!boucle) { pos = depart; avant = performance.now(); boucle = requestAnimationFrame(avancer); }
    // pas plus d'une carte d'avance : le défilement s'arrête vite quand on lâche la molette
    but = Math.max(pos - pas, Math.min(pos + pas, cible));
  }

  function molette(e) {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    derniere = performance.now();
    const d = e.deltaMode ? e.deltaY * 33 : e.deltaY, s = window.scrollY, haut = y(DEBUT), bas = y(FIN);
    const dedans = s > haut && s < bas;
    if (!dedans && !(s <= haut && s + d > haut) && !(s >= bas && s + d < bas)) { if (boucle) lacher(); return; }
    if (dedans && ((d > 0 && s >= bas - 2) || (d < 0 && s <= haut + 2))) { if (boucle) lacher(); return; }
    e.preventDefault();
    viser(s, (boucle ? but : s) + d);
  }
  // Élan du navigateur lancé avant d'arriver sur les cartes : on le reprend en douceur à l'entrée.
  function defile() {
    const s = window.scrollY, p = precedent; precedent = s;
    if (boucle || performance.now() - derniere > 500) return;
    const haut = y(DEBUT), bas = y(FIN), reste = (y(1) - y(0)) * 0.4;
    if (p <= haut && s > haut) { const d = Math.min(s, haut + 40); window.scrollTo({ top: d, behavior: 'instant' }); viser(d, haut + reste); }
    else if (p >= bas && s < bas) { const d = Math.max(s, bas - 40); window.scrollTo({ top: d, behavior: 'instant' }); viser(d, bas - reste); }
  }
  const libere = () => { if (boucle) lacher(); };
  window.addEventListener('wheel', molette, { passive: false });
  window.addEventListener('scroll', defile, { passive: true });
  window.addEventListener('keydown', libere); window.addEventListener('pointerdown', libere);
  return () => {
    libere(); retirer();
    window.removeEventListener('wheel', molette); window.removeEventListener('scroll', defile);
    window.removeEventListener('keydown', libere); window.removeEventListener('pointerdown', libere);
  };
}
