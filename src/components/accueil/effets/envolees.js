import { mouvementReduit } from './mouvement.js';
// Feuilles roses de l'arbre et poussière dorée qui s'envolent autour du portail (bannière d'accueil).
// Tout est dessiné dans un canvas, et seulement quand la bannière est visible à l'écran.
export function animerFeuilles(toile) {
  if (mouvementReduit()) return () => {};
  const x = toile.getContext('2d'), TAU = Math.PI * 2, h = (a, b) => a + Math.random() * (b - a);
  let L = 0, H = 0, vue = false, boucle = 0, avant = 0;
  // une feuille peinte une fois par couleur
  const feuille = ([clair, fonce]) => {
    const c = document.createElement('canvas'); c.width = 48; c.height = 80; const f = c.getContext('2d');
    const g = f.createLinearGradient(0, 0, 48, 80); g.addColorStop(0, clair); g.addColorStop(1, fonce);
    f.fillStyle = g; f.beginPath(); f.moveTo(24, 2); f.bezierCurveTo(50, 22, 46, 56, 24, 70); f.bezierCurveTo(2, 56, -2, 22, 24, 2); f.fill();
    f.strokeStyle = 'rgba(80,5,50,.45)'; f.lineWidth = 2; f.beginPath(); f.moveTo(24, 8); f.quadraticCurveTo(26, 50, 24, 79); f.stroke();
    f.lineWidth = 1; f.beginPath(); for (let k = 0; k < 4; k++) { const y = 24 + k * 11; f.moveTo(24, y + 8); f.lineTo(38, y); f.moveTo(24, y + 8); f.lineTo(10, y); } f.stroke();
    return c;
  };
  const sprites = [['#ffb0d8', '#d94f9b'], ['#f47fc0', '#b02f80'], ['#ffd0e8', '#e06aae']].map(feuille);
  const naitre = (debut) => ({ a: h(0, TAU), r: h(.36, .5), v: h(.1, .24), z: h(.5, 1.25), p: h(0, TAU), s: Math.floor(h(0, 3)), vie: debut ? h(0, 1) : 0, d: h(7, 13), y: h(.1, .42) });
  const feuilles = Array.from({ length: 22 }, () => naitre(true));
  const points = Array.from({ length: 46 }, () => ({ a: h(0, TAU), r: h(.3, .56), v: h(-.05, .09), t: h(.6, 1.9), p: h(0, TAU), f: h(.8, 2.4) }));
  const mesurer = () => { const d = Math.min(1.5, devicePixelRatio || 1); L = toile.offsetWidth; H = toile.offsetHeight; toile.width = L * d; toile.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
  function image(t) {
    const s = t / 1000, dt = Math.min(.05, s - avant); avant = s;
    x.clearRect(0, 0, L, H);
    x.fillStyle = '#ffe2a6';
    for (const p of points) {
      const a = p.a + s * p.v, r = p.r * L + Math.sin(s * .5 + p.p) * 8, o = .5 + .5 * Math.sin(s * p.f + p.p);
      const px = L / 2 + Math.cos(a) * r, py = H / 2 + Math.sin(a) * r, q = p.t * (.6 + o * .7);
      x.globalAlpha = .15 + .75 * o * o; x.beginPath(); x.moveTo(px, py - q * 2.2); x.lineTo(px + q * .6, py); x.lineTo(px, py + q * 2.2); x.lineTo(px - q * .6, py); x.fill();
    }
    for (let i = 0; i < feuilles.length; i++) {
      const f = feuilles[i]; f.vie += dt / f.d; if (f.vie >= 1) { feuilles[i] = naitre(false); continue; }
      const a = f.a + s * f.v, px = L / 2 + Math.cos(a) * f.r * L * .98 + Math.sin(s + f.p) * 10, py = H / 2 + Math.sin(a) * f.r * H * .62 + (f.y - f.vie) * H * .5;
      const tour = Math.cos(s * 1.4 + f.p), T = 20 * f.z;
      x.save(); x.globalAlpha = Math.min(1, f.vie * 6, (1 - f.vie) * 4) * .95; x.translate(px, py); x.rotate(f.p + Math.sin(s * 1.1 + f.p) * .9); x.scale(.25 + .75 * Math.abs(tour), 1);
      x.drawImage(sprites[f.s], -T * .3, -T * .5, T * .6, T); x.restore();
    }
    boucle = requestAnimationFrame(image);
  }
  // visible : la bannière existe dès le début mais reste cachée pendant le parcours de l'arbre
  const lancer = () => { if (vue && !boucle) { mesurer(); avant = performance.now() / 1000; boucle = requestAnimationFrame(image); } else if (!vue && boucle) { cancelAnimationFrame(boucle); boucle = 0; } };
  const bloc = toile.closest('.final'); let ecran = false;
  const juger = () => { const v = ecran && bloc.style.visibility === 'visible'; if (v !== vue) { vue = v; lancer(); } };
  const io = new IntersectionObserver(([e]) => { ecran = e.isIntersecting; juger(); }); io.observe(toile);
  const mo = new MutationObserver(juger); mo.observe(bloc, { attributes: true, attributeFilter: ['style'] });
  const ro = new ResizeObserver(() => { if (vue) mesurer(); }); ro.observe(toile);
  return () => { cancelAnimationFrame(boucle); io.disconnect(); mo.disconnect(); ro.disconnect(); };
}
