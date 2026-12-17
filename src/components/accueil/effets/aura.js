// Bordure rose qui s'allume quand la souris s'approche d'une carte (classe « aura-bordure »).
// La position est calculée pour chaque carte, dans son propre repère : l'effet reste juste même si
// la carte est penchée, se soulève au survol ou si la page défile sous la souris.
const PORTEE = 170; // distance (px) à partir de laquelle la bordure commence à s'allumer

export function activerAura(racine) {
  const trouvees = racine.getElementsByClassName('aura-bordure'); // liste toujours à jour : les produits arrivent après la page
  let x = -1e4, y = -1e4, image = 0, suivi = 0;

  function placer() {
    image = 0;
    const cartes = [...trouvees];
    const mesures = cartes.map(el => el.getBoundingClientRect()); // lire d'abord, écrire ensuite
    let proche = false;
    cartes.forEach((el, i) => {
      const r = mesures[i];
      const loin = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      const force = Math.max(0, 1 - loin / PORTEE);
      if (!force) { if (el.dataset.aura) { delete el.dataset.aura; el.style.setProperty('--aura', 0); } return; }
      proche = true; el.dataset.aura = '1';
      // souris dans le repère de la carte : on part du centre et on annule sa rotation
      const m = new DOMMatrix(getComputedStyle(el).transform), a = Math.atan2(m.b, m.a);
      const dx = x - (r.left + r.right) / 2, dy = y - (r.top + r.bottom) / 2;
      el.style.setProperty('--aura-x', `${(dx * Math.cos(a) + dy * Math.sin(a) + el.offsetWidth / 2).toFixed(1)}px`);
      el.style.setProperty('--aura-y', `${(dy * Math.cos(a) - dx * Math.sin(a) + el.offsetHeight / 2).toFixed(1)}px`);
      el.style.setProperty('--aura', Math.sqrt(force).toFixed(3));
    });
    // suivre encore un peu la carte pendant qu'elle se soulève
    if (proche && suivi-- > 0) demander();
  }
  const demander = () => { if (!image) image = requestAnimationFrame(placer); };
  const bouge = e => { if (e.pointerType === 'touch') return; x = e.clientX; y = e.clientY; suivi = 18; demander(); };
  const defile = () => { if (x > -1e4) demander(); };
  const sort = () => { x = y = -1e4; demander(); };
  window.addEventListener('pointermove', bouge, { passive: true });
  window.addEventListener('scroll', defile, { passive: true });
  document.documentElement.addEventListener('pointerleave', sort);
  return () => {
    cancelAnimationFrame(image);
    window.removeEventListener('pointermove', bouge); window.removeEventListener('scroll', defile);
    document.documentElement.removeEventListener('pointerleave', sort);
  };
}
