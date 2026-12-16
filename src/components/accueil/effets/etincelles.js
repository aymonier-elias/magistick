import { mouvementReduit } from './mouvement.js';
// Étincelles du quiz : poussière qui flotte, traînée entre la réponse et le sceau, éclat final.
// Ne calcule rien quand le quiz n'est pas à l'écran.
export function creerEtincelles(toile, scene) {
  const calme = mouvementReduit();
  const x = toile.getContext('2d'), TAU = Math.PI * 2, h = (a, b) => a + Math.random() * (b - a);
  let L = 0, H = 0, vue = false, boucle = 0, avant = 0, vives = [];
  const halos = new Map();
  const halo = (c) => {
    if (!halos.has(c)) {
      const s = document.createElement('canvas'); s.width = s.height = 48; const k = s.getContext('2d'), g = k.createRadialGradient(24, 24, 0, 24, 24, 24);
      g.addColorStop(0, '#fff'); g.addColorStop(.18, c); g.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = g; k.fillRect(0, 0, 48, 48); halos.set(c, s);
    }
    return halos.get(c);
  };
  const poussiere = Array.from({ length: 48 }, () => ({ x: Math.random(), y: Math.random(), v: h(.006, .02), t: h(1.5, 4), p: h(0, TAU), c: Math.random() < .5 ? '#e7c98a' : '#c58cff' }));
  const mesurer = () => { const d = Math.min(1.5, devicePixelRatio || 1); L = toile.offsetWidth; H = toile.offsetHeight; toile.width = L * d; toile.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
  const centre = (el) => { const r = el.getBoundingClientRect(), o = toile.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, r.width]; };
  function image(t) {
    const s = t / 1000, dt = Math.min(.05, s - avant); avant = s;
    x.clearRect(0, 0, L, H); x.globalCompositeOperation = 'lighter';
    for (const p of poussiere) {
      p.y -= p.v * dt; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
      x.globalAlpha = .12 + .4 * (.5 + .5 * Math.sin(s * 1.3 + p.p)); x.drawImage(halo(p.c), p.x * L + Math.sin(s * .4 + p.p) * 14 - p.t, p.y * H - p.t, p.t * 2, p.t * 2);
    }
    vives = vives.filter(p => (p.vie += dt / p.d) < 1);
    for (const p of vives) {
      if (p.vie < 0) continue;
      let px, py, o = 1 - p.vie;
      if (p.b) { // trajet courbe vers le sceau
        const u = p.vie * p.vie * (3 - 2 * p.vie), w = 1 - u; px = w * w * p.a[0] + 2 * w * u * p.m[0] + u * u * p.b[0]; py = w * w * p.a[1] + 2 * w * u * p.m[1] + u * u * p.b[1]; o = Math.min(1, p.vie * 8, (1 - p.vie) * 6);
      } else { const u = 1 - (1 - p.vie) ** 3; px = p.a[0] + p.vx * u; py = p.a[1] + p.vy * u + 60 * p.vie * p.vie; }
      x.globalAlpha = o; x.drawImage(halo(p.c), px - p.t, py - p.t, p.t * 2, p.t * 2);
    }
    boucle = requestAnimationFrame(image);
  }
  const eclat = ([cx, cy, l], c, n, force, retard = 0) => { for (let i = 0; i < n; i++) { const a = h(0, TAU), r = l * h(.3, force); vives.push({ a: [cx, cy], vx: Math.cos(a) * r, vy: Math.sin(a) * r, c, t: h(2, 8), d: h(.6, 1.3), vie: -retard }); } };
  const io = new IntersectionObserver(([e]) => {
    vue = e.isIntersecting; scene.classList.toggle('vu', vue);
    if (calme) return;
    if (vue && !boucle) { mesurer(); avant = performance.now() / 1000; boucle = requestAnimationFrame(image); } else if (!vue && boucle) { cancelAnimationFrame(boucle); boucle = 0; }
  }, { rootMargin: '80px' });
  io.observe(scene);
  const ro = new ResizeObserver(() => { if (boucle) mesurer(); }); ro.observe(toile);
  return {
    envoyer(de, vers, c) {
      if (calme || !boucle) return;
      const a = centre(de), b = centre(vers), n = Math.hypot(b[0] - a[0], b[1] - a[1]);
      eclat([a[0], a[1], 70], c, 14, 1);
      for (let i = 0; i < 46; i++) { const k = h(-.35, .35) * n; vives.push({ a: [a[0] + h(-8, 8), a[1] + h(-8, 8)], b: [b[0] + h(-30, 30), b[1] + h(-30, 30)], m: [(a[0] + b[0]) / 2 + h(-40, 40), (a[1] + b[1]) / 2 - Math.abs(k) - 30], c, t: h(2, 9), d: h(.55, .8), vie: -i * .008 }); }
      eclat([b[0], b[1], b[2]], c, 34, 1, .9);
    },
    eclater(el, c) { if (calme || !boucle) return; const r = centre(el); for (const k of [c, '#ffe2a6', '#ffffff']) eclat(r, k, 50, 1.2); },
    arreter() { cancelAnimationFrame(boucle); io.disconnect(); ro.disconnect(); },
  };
}
