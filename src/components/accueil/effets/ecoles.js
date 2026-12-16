import { mouvementReduit } from './mouvement.js';
// Anime les bannières : relief à la souris, particules derrière et devant le bâton.
// animerMagie(element) renvoie une fonction qui arrête tout.
export function animerMagie(racine) {
  const calme = mouvementReduit();
  const hasard = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;
  // vy : vitesse verticale (négatif = monte), t : taille, n : nombre [derrière, devant]
  const MAGIES = {
    feu: { n: [20, 0], vy: [-30, -12], t: [1, 2.4], forme: 'braise', rvb: '255,140,50' },
    celeste: { n: [38, 17], vy: [-7, 3], t: [2, 6.2], forme: 'etoile', rvb: '255,220,140' },
    sanctuaire: { n: [18, 12], vy: [-9, 9], t: [1.4, 3], forme: 'luciole', rvb: '235,240,130' },
    eau: { n: [20, 12], vy: [-34, -12], t: [1.5, 5], forme: 'bulle', rvb: '170,230,255' },
    prestige: { n: [18, 12], vy: [-16, -4], t: [2, 5], forme: 'cristal', rvb: '200,130,255' },
    blanche: { n: [34, 14], vy: [10, 26], t: [1, 2.8], forme: 'flocon', rvb: '255,255,255' },
    noire: { n: [16, 12], vy: [-20, -7], t: [14, 34], forme: 'fumee', rvb: '95,50,150' },
  };
  const halo = (rvb) => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(${rvb},1)`); g.addColorStop(.25, `rgba(${rvb},.55)`); g.addColorStop(1, `rgba(${rvb},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c;
  };
  const naitre = (m, L, H, partout) => ({
    x: hasard(0, L), y: partout ? hasard(0, H) : m.vy[0] < 0 && m.vy[1] <= 3 ? H + 10 : m.vy[0] > 0 ? -10 : hasard(0, H),
    vy: hasard(...m.vy), vx: hasard(-6, 6), t: hasard(...m.t), p: hasard(0, TAU), f: hasard(.8, 2.4),
    vie: partout ? hasard(0, 7) : 0, duree: hasard(5, 10),
  });
  function dessiner(x, m, sprite, q, temps, force) {
    const age = q.vie / q.duree, a = Math.min(1, age * 5, (1 - age) * 3) * force;
    if (a <= 0) return;
    const px = q.x + Math.sin(temps * q.f + q.p) * 7, s = .5 + .5 * Math.sin(temps * q.f * 2 + q.p);
    const lumiere = (r, o) => { x.globalAlpha = a * o; x.drawImage(sprite, px - r, q.y - r, r * 2, r * 2); };
    if (m.forme === 'fumee') { lumiere(q.t * (1 + age), .42); return; }
    if (m.forme === 'braise') { lumiere(q.t * 3.6, .55 + .45 * s); x.globalAlpha = a; x.fillStyle = '#fff0c0'; x.fillRect(px - q.t * .35, q.y - q.t, q.t * .7, q.t * 1.8); return; }
    if (m.forme === 'luciole') { lumiere(q.t * 4.5, .2 + .8 * s); return; }
    if (m.forme === 'flocon') { lumiere(q.t * 2, .85); return; }
    x.globalAlpha = a;
    if (m.forme === 'bulle') {
      x.strokeStyle = `rgba(${m.rvb},.8)`; x.lineWidth = .9; x.beginPath(); x.arc(px, q.y, q.t, 0, TAU); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(px - q.t * .35, q.y - q.t * .35, q.t * .2, 0, TAU); x.fill(); return;
    }
    if (m.forme === 'etoile') {
      const r = q.t * (.35 + .65 * s), c = r * .16; lumiere(r * 1.9, .5); x.globalAlpha = a * (.3 + .7 * s); x.fillStyle = '#fff6d8'; x.beginPath();
      x.moveTo(px, q.y - r); x.lineTo(px + c, q.y - c); x.lineTo(px + r, q.y); x.lineTo(px + c, q.y + c); x.lineTo(px, q.y + r); x.lineTo(px - c, q.y + c); x.lineTo(px - r, q.y); x.lineTo(px - c, q.y - c); x.fill(); return;
    }
    const l = q.t * .55 * Math.abs(Math.cos(temps * q.f * .6 + q.p)) + .4; lumiere(q.t * 2.4, .45); // cristal qui tourne
    x.globalAlpha = a * .95; x.fillStyle = '#e2c2ff'; x.beginPath(); x.moveTo(px, q.y - q.t); x.lineTo(px + l, q.y); x.lineTo(px, q.y + q.t); x.lineTo(px - l, q.y); x.fill();
  }
  // Un éclair : ligne brisée par déplacement du milieu, avec quelques branches.
  function eclair(x1, y1, x2, y2, force) {
    let pts = [[x1, y1], [x2, y2]], e = Math.hypot(x2 - x1, y2 - y1) * .13;
    const nx = -(y2 - y1), ny = x2 - x1, n = Math.hypot(nx, ny) || 1;
    for (let k = 0; k < 6; k++, e *= .56) pts = pts.flatMap((p, i) => { if (!i) return [p]; const a = pts[i - 1], d = hasard(-e, e); return [[(a[0] + p[0]) / 2 + nx / n * d, (a[1] + p[1]) / 2 + ny / n * d], p]; });
    const traits = [{ pts, l: force }];
    if (force > .8) for (let b = 0; b < 3; b++) {
      const p = pts[Math.floor(hasard(.2, .85) * pts.length)], a = Math.atan2(y2 - y1, x2 - x1) + hasard(-.9, .9), r = n * hasard(.12, .28);
      traits.push({ pts: eclair(p[0], p[1], p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, .4)[0].pts, l: .4 });
    }
    return traits;
  }
  function tracer(x, traits, o) {
    x.globalCompositeOperation = 'lighter'; x.lineJoin = x.lineCap = 'round';
    for (const [w, c] of [[15, 'rgba(110,50,230,.20)'], [7, 'rgba(150,90,255,.45)'], [2.4, 'rgba(244,236,255,1)']]) for (const t of traits) {
      x.globalAlpha = o; x.lineWidth = w * t.l; x.strokeStyle = c; x.beginPath(); t.pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke();
    }
    x.globalAlpha = 1;
  }
  // Nuages d'orage : images calculées à l'avance (public/magies), chacune en version sombre
  // et en version éclairée de l'intérieur par la foudre.
  const image2 = (nom) => { const i = new Image(); i.src = `/accueil/magies/${nom}.webp`; return i; };
  // Magie noire : deux petits nuages passent au-dessus de la case et la foudre tombe de dessous.
  // NUAGES : [x dans la case, hauteur du ventre, largeur] ; TIRS : [instant, n° du nuage, décalage de l'impact]
  const NUAGES = [[.3, .2, .33], [.86, .15, .27]], DUREE = 6.4, TIRS = [[.6, 0, -.05], [1.9, 1, .03], [3.5, 0, .06], [3.8, 1, -.05]];
  function orage(o, s, dt) {
    const f = o.foudre, p = o.plans[1], fond = o.plans[0]; if (!p.x || !fond.L) return;
    if (!f.sprites) f.sprites = NUAGES.map((_, i) => [image2(`nuage-${i + 1}`), image2(`nuage-${i + 1}-eclat`)]);
    const t = s % DUREE, petit = fond.L < 700, x0 = (p.L - fond.L) / 2, y0 = p.H - fond.H;
    const nuages = (petit ? [[.36, .07, .62]] : NUAGES).map(([x, y, l], i) => ({ i, l: fond.L * l, x: x0 + fond.L * x + Math.sin(s * .35 + i * 2) * 9, y: y0 + fond.H * y + Math.sin(s * .5 + i) * 2, feu: 0 }));
    const neuf = (f.tic -= dt) <= 0; if (neuf) { f.tic = .06; f.tirs = []; }
    let flash = 0;
    for (const [debut, n, dx] of TIRS) {
      const a = t - debut, c = nuages[petit ? 0 : n]; if (a < -.35 || a > .7) continue;
      if (a < 0) { c.feu = Math.max(c.feu, (1 + a / .35) * .35); continue; } // le nuage gronde avant de frapper
      c.feu = Math.max(c.feu, 1 - a / .7); if (a < .4) flash = Math.max(flash, (1 - a / .4) * .42); // éclat doux : jamais plus de 3 par seconde
      if (neuf) f.tirs.push(eclair(c.x + c.l * hasard(-.1, .1), c.y - c.l * .07, c.x + fond.L * dx * (petit ? 2 : 1) + hasard(-6, 6), y0 + fond.H * .93, 1));
    }
    f.flash.style.opacity = flash.toFixed(3);
    f.tirs.forEach((e) => tracer(p.x, e, .95));
    p.x.globalCompositeOperation = 'source-over'; // les nuages cachent le départ des éclairs
    for (const c of nuages) {
      const h = c.l * .303, [gris, clair] = f.sprites[c.i]; if (!gris.naturalWidth) continue; // image pas encore chargée
      // une traînée plus pâle glisse derrière le nuage : donne de la profondeur
      const glisse = Math.sin(s * .22 + c.i * 3) * c.l * .05;
      p.x.globalAlpha = .4; p.x.drawImage(gris, c.x - c.l * .62 + glisse, c.y - h * .72, c.l * 1.18, h * .95);
      p.x.globalAlpha = 1; p.x.drawImage(gris, c.x - c.l / 2, c.y - h * .88, c.l, h);
      if (c.feu > .02 && clair.naturalWidth) { p.x.globalAlpha = c.feu * .9; p.x.drawImage(clair, c.x - c.l / 2, c.y - h * .88, c.l, h); }
    }
    p.x.globalAlpha = 1;
  }
  const cartes = [...racine.querySelectorAll('.em-carte')].map((el, i) => {
    const m = MAGIES[el.dataset.magie];
    const plans = ['.em-arriere', '.em-avant'].map((s, k) => ({ c: el.querySelector(s), k, L: 0, H: 0, q: [] }));
    const o = { el, m, i, plans, sprite: halo(m.rvb), mx: 0, my: 0, sx: 0, z: 1, cible: null, vue: true };
    o.bouge = (e) => { const r = el.getBoundingClientRect(); o.cible = [Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)), Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1))]; };
    o.sort = () => { o.cible = null; };
    el.addEventListener('pointermove', o.bouge); el.addEventListener('pointerleave', o.sort);
    if (el.dataset.magie === 'noire') o.foudre = { flash: el.querySelector('.em-eclair'), tirs: [], tic: 0 };
    return o;
  });
  const mesurer = () => cartes.forEach((o) => o.plans.forEach((p) => {
    const L = p.c.offsetWidth, H = p.c.offsetHeight; if (!L || (L === p.L && H === p.H)) return;
    const d = Math.min(2, devicePixelRatio || 1); p.c.width = L * d; p.c.height = H * d; p.L = L; p.H = H;
    p.x = p.c.getContext('2d'); p.x.setTransform(d, 0, 0, d, 0, 0);
    p.q = Array.from({ length: o.m.n[p.k] }, () => naitre(o.m, L, H, true));
  }));
  const taille = new ResizeObserver(() => { mesurer(); if (calme) image(0, 0); });
  const visible = new IntersectionObserver((l) => l.forEach((e) => { const o = cartes.find((c) => c.el === e.target); if (o) o.vue = e.isIntersecting; }), { rootMargin: '120px' });
  cartes.forEach((o) => { taille.observe(o.el); visible.observe(o.el); });
  let depart = null;
  function image(temps, dt) {
    if (depart === null) depart = temps;
    for (const o of cartes) {
      if (!o.vue) continue;
      const actif = o.cible || (o.el.matches(':focus-visible') ? [0, 0] : null);
      if (!calme) { // la carte ne s'incline qu'à la souris, sinon elle reste bien droite
        const [cx, cy] = actif || [0, 0], k = 1 - Math.exp(-dt * 7);
        o.mx += (cx - o.mx) * k; o.my += (cy - o.my) * k;
        o.el.style.setProperty('--mx', o.mx.toFixed(3)); o.el.style.setProperty('--my', o.my.toFixed(3));
        // le bâton ne pivote qu'à la souris
        o.sx += ((actif ? actif[0] : 0) - o.sx) * k; if (Math.abs(o.sx) < .01 && !actif) o.sx = 0; o.el.style.setProperty('--sx', o.sx.toFixed(2));
      }
      o.z += ((actif ? 1.07 : 1) - o.z) * (calme ? 1 : 1 - Math.exp(-dt * 8)); if (!actif && o.z < 1.002) o.z = 1; o.el.style.setProperty('--z', o.z.toFixed(3));
      for (const p of o.plans) {
        if (!p.x) continue;
        p.x.clearRect(0, 0, p.L, p.H); p.x.globalCompositeOperation = o.m.forme === 'fumee' ? 'source-over' : 'lighter';
        for (let j = 0; j < p.q.length; j++) {
          const q = p.q[j]; q.vie += dt * (actif ? 1.5 : 1); q.y += q.vy * dt * (p.k ? 1.4 : 1) * (actif ? 1.8 : 1); q.x += q.vx * dt;
          if (q.vie >= q.duree || q.y < -40 || q.y > p.H + 40) { p.q[j] = naitre(o.m, p.L, p.H, false); continue; }
          // devant : on s'efface vers le haut et vers le nom de la magie
          const bord = p.k ? Math.min(1, Math.max(0, q.y / p.H * 3)) * Math.min(1, Math.max(0, (q.x / p.L - .3) * 4)) : 1;
          dessiner(p.x, o.m, o.sprite, q, temps, bord);
        }
      }
      if (o.foudre) orage(o, temps - depart, dt);
    }
  }
  let boucle = 0, avant = performance.now();
  const tour = (t) => { const dt = Math.min(.05, (t - avant) / 1000); avant = t; image(t / 1000, dt); boucle = requestAnimationFrame(tour); };
  mesurer();
  if (calme) image(0, 0); else boucle = requestAnimationFrame(tour);
  return () => { cancelAnimationFrame(boucle); taille.disconnect(); visible.disconnect(); cartes.forEach((o) => { o.el.removeEventListener('pointermove', o.bouge); o.el.removeEventListener('pointerleave', o.sort); }); };
}
