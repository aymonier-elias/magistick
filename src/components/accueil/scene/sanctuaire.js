import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SANCTUAIRE } from '../config/reglages.js';

// Décor autour de l'arbre : une arcade circulaire de colonnes et d'arches gothiques en pierre
// usée (mousse, fissures), ouverte sur le ciel ; un sol de pierre polie qui reflète le ciel,
// avec un cercle incrusté ; lanternes suspendues, cristaux et rayons de lumière.
// Tout est généré par le code (aucune image à charger) et regroupé en peu d'objets :
// colonnes et cristaux « instanciés », arches fusionnées en une seule géométrie.

function aleatoire(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Pierre : gris violacé, taches, fissures et mousse vers le bas.
function texturePierre() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S;
  const ctx = c.getContext('2d'), R = aleatoire(3);
  ctx.fillStyle = '#4a4258'; ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) {
    const x = R() * S, y = R() * S, r = 2 + R() * 14, l = R();
    ctx.fillStyle = l > 0.5 ? 'rgba(120,110,140,0.08)' : 'rgba(20,15,30,0.12)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  // joints de blocs
  ctx.strokeStyle = 'rgba(15,10,25,0.45)'; ctx.lineWidth = 2;
  for (let y = 0; y < S; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
    for (let x = (y / 64) % 2 ? 0 : 64; x < S; x += 128) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 64); ctx.stroke(); }
  }
  // fissures
  ctx.strokeStyle = 'rgba(10,6,18,0.5)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 14; i++) {
    let x = R() * S, y = R() * S; ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (R() - 0.5) * 30; y += R() * 22; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // coulures sombres (pluie) et salissures
  for (let i = 0; i < 70; i++) {
    const x = R() * S, y0 = R() * S * 0.5, len = 60 + R() * 200;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + len);
    g.addColorStop(0, 'rgba(10,6,16,0)'); g.addColorStop(0.3, 'rgba(10,6,16,0.22)'); g.addColorStop(1, 'rgba(10,6,16,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y0, 2 + R() * 5, len);
  }
  const salete = ctx.createLinearGradient(0, S * 0.6, 0, S);
  salete.addColorStop(0, 'rgba(12,10,16,0)'); salete.addColorStop(1, 'rgba(12,10,16,0.35)');
  ctx.fillStyle = salete; ctx.fillRect(0, S * 0.6, S, S * 0.4);
  // mousse (surtout en bas)
  for (let i = 0; i < 900; i++) {
    const y = S * (0.55 + Math.pow(R(), 0.6) * 0.45), x = R() * S, r = 1 + R() * 6;
    ctx.fillStyle = `rgba(${60 + R() * 30},${90 + R() * 40},${55 + R() * 20},${0.25 + R() * 0.3})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

// Sol : dalles de pierre sombre polie, cercles incrustés lumineux au centre.
function textureSol() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
  const ctx = c.getContext('2d'), R = aleatoire(11), m = S / 2;
  ctx.fillStyle = '#17121f'; ctx.fillRect(0, 0, S, S);
  // dalles en anneaux
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 2;
  for (let r = 60; r < m; r += 46) {
    ctx.beginPath(); ctx.arc(m, m, r, 0, 7); ctx.stroke();
    const n = Math.round(r / 18);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + r;
      ctx.beginPath(); ctx.moveTo(m + Math.cos(a) * r, m + Math.sin(a) * r); ctx.lineTo(m + Math.cos(a) * (r + 46), m + Math.sin(a) * (r + 46)); ctx.stroke();
    }
  }
  for (let i = 0; i < 3000; i++) {
    ctx.fillStyle = R() > 0.5 ? 'rgba(90,80,110,0.06)' : 'rgba(0,0,0,0.08)';
    ctx.beginPath(); ctx.arc(R() * S, R() * S, 2 + R() * 10, 0, 7); ctx.fill();
  }
  // cercles incrustés (or terni et lueur violette)
  ctx.save();
  ctx.shadowColor = '#b48cff'; ctx.shadowBlur = 12;
  ctx.strokeStyle = 'rgba(200,170,255,0.32)'; ctx.lineWidth = 3;
  for (const r of [150, 168]) { ctx.beginPath(); ctx.arc(m, m, r, 0, 7); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(210,180,120,0.22)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(m, m, 330, 0, 7); ctx.stroke();
  for (let k = 0; k < 48; k++) {
    const a = (k / 48) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(m + Math.cos(a) * 168, m + Math.sin(a) * 168); ctx.lineTo(m + Math.cos(a) * (k % 4 ? 182 : 200), m + Math.sin(a) * (k % 4 ? 182 : 200)); ctx.stroke();
  }
  ctx.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// Bannière : tissu violet, bordure et emblème dorés (étoile à 8 branches), bas en pointe.
function textureBanniere() {
  const W = 128, H = 416, c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3a1a5e';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H - 40); ctx.lineTo(W / 2, H); ctx.lineTo(0, H - 40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a45a'; ctx.lineWidth = 6; ctx.stroke();
  ctx.save(); ctx.translate(W / 2, H * 0.4); ctx.fillStyle = '#d8b56a';
  ctx.beginPath();
  for (let k = 0; k < 16; k++) { const r = k % 2 ? 14 : 38, a = (k / 16) * Math.PI * 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath(); ctx.fill(); ctx.restore();
  for (let i = 0; i < 600; i++) { ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(Math.random() * W, Math.random() * H, 1, 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function textureHalo() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function textureRayon() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const ctx = c.getContext('2d');
  const gx = ctx.createLinearGradient(0, 0, 64, 0);
  gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(0.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gx; ctx.fillRect(0, 0, 64, 256);
  ctx.globalCompositeOperation = 'destination-in';
  const gy = ctx.createLinearGradient(0, 0, 0, 256);
  gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(0.2, 'rgba(0,0,0,0.9)'); gy.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gy; ctx.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function ajouterSanctuaire(scene, envMap) {
  const group = new THREE.Group();
  group.name = 'Sanctuaire';
  scene.add(group);
  const { rayon: Rr, travees: N, sol: Y, hauteur: Hc } = SANCTUAIRE;
  const R = aleatoire(21);
  const pierre = texturePierre();
  const stone = new THREE.MeshLambertMaterial({ map: pierre, color: '#b8acc8' }); // pierre mate : éclairage simple, sans reflets (fluidité)
  const step = (Math.PI * 2) / N;
  const stoneDoubleEarly = stone.clone(); stoneDoubleEarly.side = THREE.DoubleSide;
  const dummy = new THREE.Object3D();

  // Colonnes (objets instanciés : une pièce = un seul objet pour toutes les colonnes).
  // Socle mouluré, fût légèrement galbé, astragale, chapiteau évasé et tailloir.
  const shaftH = Hc - 2.6;
  const pieces = [
    [new THREE.BoxGeometry(1.9, 0.7, 1.9), Y + 0.35],
    [new THREE.CylinderGeometry(0.78, 0.86, 0.35, 20), Y + 0.88],
    [new THREE.TorusGeometry(0.66, 0.13, 8, 24).rotateX(Math.PI / 2), Y + 1.15],
    [new THREE.CylinderGeometry(0.5, 0.58, shaftH, 20, 4), Y + 1.25 + shaftH / 2],
    [new THREE.TorusGeometry(0.53, 0.1, 8, 24).rotateX(Math.PI / 2), Y + 1.25 + shaftH],
    [new THREE.CylinderGeometry(0.98, 0.54, 0.9, 20), Y + 1.3 + shaftH + 0.45],
    [new THREE.BoxGeometry(2.0, 0.4, 2.0), Y + Hc - 0.2],
  ];
  const tint = new THREE.Color();
  const colonneBrisee = i => SANCTUAIRE.ruine && i % 7 === 3;
  pieces.forEach(([geometry, y], p) => {
    if (p === 3) geometry.attributes.uv.array.forEach((v, k, a) => { if (k % 2) a[k] = v * 3; });
    const mesh = new THREE.InstancedMesh(geometry, stone, N);
    for (let i = 0; i < N; i++) {
      const a = i * step;
      const broken = colonneBrisee(i);
      dummy.position.set(Math.sin(a) * Rr, y, Math.cos(a) * Rr);
      dummy.rotation.set(0, a, 0);
      dummy.scale.set(1, 1, 1);
      if (broken && p === 3) { dummy.scale.set(1, 0.45, 1); dummy.position.y = Y + 1.25 + shaftH * 0.225; dummy.rotation.z = 0.04; }
      if (broken && p > 3) dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      // chaque colonne a sa propre nuance de pierre
      const v = 0.82 + aleatoire(i * 13 + 1)() * 0.3;
      mesh.setColorAt(i, tint.setRGB(v, v * (0.96 + aleatoire(i)() * 0.06), v * 1.02));
    }
    group.add(mesh);
  });

  // Arches gothiques : mur percé d'une ogive, arc mouluré en relief avec clé de voûte,
  // et au-dessus une galerie de trois petites arches (triforium).
  const chord = 2 * Rr * Math.sin(step / 2);
  const w = chord - 1.7, h = w * 0.74, top = h + 1.6;
  const tracery = [];
  const ogive = (shape, half, hh, from = 0) => {
    shape.moveTo(-half, from); shape.quadraticCurveTo(-half, from + hh * 0.8, 0, from + hh);
    shape.quadraticCurveTo(half, from + hh * 0.8, half, from);
  };
  const uvScale = (g, k) => { g.attributes.uv.array.forEach((v, n, a) => { a[n] = v * k; }); return g; };

  const wall = new THREE.Shape();
  wall.moveTo(-chord / 2, 0); wall.lineTo(-w / 2, 0);
  wall.quadraticCurveTo(-w / 2, h * 0.8, 0, h); wall.quadraticCurveTo(w / 2, h * 0.8, w / 2, 0);
  wall.lineTo(chord / 2, 0); wall.lineTo(chord / 2, top); wall.lineTo(-chord / 2, top); wall.closePath();
  const wallGeo = uvScale(new THREE.ExtrudeGeometry(wall, { depth: 1.0, bevelEnabled: false, curveSegments: 12 }), 0.12);
  wallGeo.translate(0, 0, -0.5);

  // arc mouluré : bande qui suit l'ogive, plus épaisse que le mur (relief)
  const band = new THREE.Shape(), t = 0.55;
  band.moveTo(-w / 2 - t, 0); band.quadraticCurveTo(-w / 2 - t, (h + t) * 0.8, 0, h + t);
  band.quadraticCurveTo(w / 2 + t, (h + t) * 0.8, w / 2 + t, 0); band.lineTo(w / 2, 0);
  band.quadraticCurveTo(w / 2, h * 0.8, 0, h); band.quadraticCurveTo(-w / 2, h * 0.8, -w / 2, 0); band.closePath();
  const bandGeo = uvScale(new THREE.ExtrudeGeometry(band, { depth: 1.6, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 16 }), 0.12);
  bandGeo.translate(0, 0, -0.8);
  const keyGeo = new THREE.BoxGeometry(0.8, 1.1, 1.8); keyGeo.translate(0, h + 0.35, 0);

  // triforium : mur plus fin percé de trois petites ogives
  const gal = new THREE.Shape(), gh = 3.2;
  gal.moveTo(-chord / 2, 0); gal.lineTo(chord / 2, 0); gal.lineTo(chord / 2, gh); gal.lineTo(-chord / 2, gh); gal.closePath();
  for (let k = -1; k <= 1; k++) {
    const hole = new THREE.Path(), cx = k * chord * 0.29, hw = chord * 0.09;
    hole.moveTo(cx - hw, 0.5); hole.quadraticCurveTo(cx - hw, 0.5 + 1.8, cx, 2.6); hole.quadraticCurveTo(cx + hw, 0.5 + 1.8, cx + hw, 0.5); hole.closePath();
    gal.holes.push(hole);
  }
  const galGeo = uvScale(new THREE.ExtrudeGeometry(gal, { depth: 0.8, bevelEnabled: false, curveSegments: 8 }), 0.12);
  galGeo.translate(0, top + 0.4, -0.4);
  const ledgeGeo = new THREE.BoxGeometry(chord, 0.4, 1.6); ledgeGeo.translate(0, top + 0.2, 0);

  // remplage (tracery) dans le haut de l'ogive : oculus, deux petits arcs et un meneau
  const oc = new THREE.TorusGeometry(w * 0.13, 0.12, 8, 28); oc.translate(0, h * 0.68, 0);
  const sub = new THREE.Shape(); const sw = w * 0.24, sh = h * 0.34, sy = h * 0.32;
  for (const cx of [-w * 0.25, w * 0.25]) {
    const p = new THREE.Shape();
    p.moveTo(cx - sw - 0.12, sy); p.quadraticCurveTo(cx - sw - 0.12, sy + sh * 0.8 + 0.1, cx, sy + sh + 0.12);
    p.quadraticCurveTo(cx + sw + 0.12, sy + sh * 0.8 + 0.1, cx + sw + 0.12, sy); p.lineTo(cx + sw, sy);
    p.quadraticCurveTo(cx + sw, sy + sh * 0.8, cx, sy + sh); p.quadraticCurveTo(cx - sw, sy + sh * 0.8, cx - sw, sy); p.closePath();
    sub.holes.length = 0;
    tracery.push(new THREE.ExtrudeGeometry(p, { depth: 0.25, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.12));
  }
  const meneau = new THREE.CylinderGeometry(0.1, 0.1, sy + sh * 0.9 + 0.2, 6); meneau.translate(0, (sy + sh * 0.9) / 2 - 0.4 + 0.3, 0);
  const traverse = new THREE.BoxGeometry(w * 0.98, 0.18, 0.22); traverse.translate(0, sy, 0);
  tracery.push(oc, meneau, traverse);

  // contreforts à l'extérieur, entre les travées (renfort gothique, en pente)
  const contrefort = new THREE.BoxGeometry(1.2, Hc + 3, 2.4); contrefort.translate(0, (Hc + 3) / 2 - Hc, 1.8);
  const glacis = new THREE.CylinderGeometry(0, 1.0, 1.6, 4); glacis.rotateY(Math.PI / 4); glacis.scale(1, 1, 1.6); glacis.translate(0, 3.8, 1.8);

  const arcs = [];
  for (let i = 0; i < N; i++) {
    if (colonneBrisee(i) || colonneBrisee((i + 1) % N)) continue; // travées effondrées autour de la colonne brisée
    const a = (i + 0.5) * step;
    const m = new THREE.Matrix4().makeRotationY(a).setPosition(Math.sin(a) * Rr * Math.cos(step / 2), Y + Hc, Math.cos(a) * Rr * Math.cos(step / 2));
    for (const piece of [wallGeo, bandGeo, keyGeo, galGeo, ledgeGeo, ...(SANCTUAIRE.remplage ? tracery : [])]) {
      const g = (piece.index ? piece.toNonIndexed() : piece.clone());
      g.applyMatrix4(m);
      arcs.push(g);
    }
  }
  for (let i = 0; i < N; i++) {
    if (colonneBrisee(i)) continue;
    const a = i * step;
    const m = new THREE.Matrix4().makeRotationY(a).setPosition(Math.sin(a) * Rr, Y + Hc, Math.cos(a) * Rr);
    for (const piece of [contrefort, glacis]) { const g = piece.toNonIndexed(); g.applyMatrix4(m); arcs.push(g); }
  }
  const arcMesh = new THREE.Mesh(mergeGeometries(arcs), stone);
  [wallGeo, bandGeo, keyGeo, galGeo, ledgeGeo, contrefort, glacis, ...tracery].forEach(g => g.dispose()); arcs.forEach(g => g.dispose());
  group.add(arcMesh);
  const galTop = top + 0.4 + gh;

  // Deux marches circulaires au pied des colonnes.
  for (const [r0, r1, hh] of [[Rr - 2.2, Rr + 2.2, 0.35], [Rr - 1.4, Rr + 1.6, 0.7]]) {
    const marche = new THREE.Mesh(new THREE.RingGeometry(r0, r1, N * 6, 1).rotateX(-Math.PI / 2), stone);
    marche.position.y = Y + hh; group.add(marche);
    const bord = new THREE.Mesh(new THREE.CylinderGeometry(r0, r0, hh, N * 6, 1, true), stoneDoubleEarly);
    bord.position.y = Y + hh / 2; group.add(bord);
  }

  // Bannières violettes à emblème doré, suspendues à quelques colonnes.
  const banTex = textureBanniere();
  const banMat = new THREE.MeshStandardMaterial({ map: banTex, side: THREE.DoubleSide, roughness: 0.8, envMap, envMapIntensity: 0.3 });
  const banGeo = new THREE.PlaneGeometry(1.6, 5.2, 1, 8);
  banGeo.attributes.position.array.forEach((v, k, arr) => { if (k % 3 === 2) arr[k] = Math.sin(arr[k - 1] * 0.9) * 0.12; }); // léger drapé
  banGeo.computeVertexNormals();
  for (let i = 0; i < N; i++) {
    if (i % 3 !== 2 || colonneBrisee(i)) continue;
    const a = i * step;
    const ban = new THREE.Mesh(banGeo, banMat);
    ban.position.set(Math.sin(a) * (Rr - 0.75), Y + Hc - 3.2, Math.cos(a) * (Rr - 0.75));
    ban.rotation.y = a + Math.PI;
    group.add(ban);
  }

  // Créneaux au sommet.
  const merlons = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.9, 1.0), stone, N * 6);
  let mi = 0;
  for (let i = 0; i < N * 6; i++) {
    const a = (i / (N * 6)) * Math.PI * 2, bay = Math.floor(i / 6);
    if (colonneBrisee(bay) || colonneBrisee((bay + 1) % N)) continue;
    dummy.position.set(Math.sin(a) * Rr * 0.995, Y + Hc + galTop + 1.45, Math.cos(a) * Rr * 0.995);
    dummy.rotation.set(0, a, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    merlons.setMatrixAt(mi++, dummy.matrix);
  }
  merlons.count = mi;
  group.add(merlons);

  // Gravats au sol (surtout près de la ruine).
  const rubble = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.5, 0), stone, 90);
  for (let k = 0; k < 90; k++) {
    const near = k < 40, i0 = near ? 3 + 7 * Math.floor(R() * 2) : Math.floor(R() * N);
    const a = i0 * step + (R() - 0.5) * (near ? 0.25 : 0.4);
    const r = Rr - 1.5 + (R() - 0.5) * (near ? 4 : 2.5), s = near ? 0.4 + R() * 1.3 : 0.2 + R() * 0.5;
    dummy.position.set(Math.sin(a) * r, Y + s * 0.3, Math.cos(a) * r);
    dummy.rotation.set(R() * 3, R() * 3, R() * 3); dummy.scale.set(s, s * (0.5 + R() * 0.5), s * (0.7 + R() * 0.6)); dummy.updateMatrix();
    rubble.setMatrixAt(k, dummy.matrix);
  }
  group.add(rubble);

  // Corniche au sommet.
  const stoneDouble = stone.clone(); stoneDouble.side = THREE.DoubleSide;
  const corniche = new THREE.Mesh(new THREE.CylinderGeometry(Rr + 0.2, Rr + 0.2, 1.0, N * 4, 1, true), stoneDouble);
  corniche.position.y = Y + Hc + galTop + 0.5;
  group.add(corniche);

  // Sol de pierre polie qui reflète le ciel (reflets de l'environnement, sans calcul de miroir).
  const floor = new THREE.Mesh(new THREE.CircleGeometry(Rr + 3, 96), new THREE.MeshStandardMaterial({
    map: textureSol(), roughness: 0.82, metalness: 0.05, envMap, envMapIntensity: 0.45, color: '#c9bedb',
  }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = Y;
  floor.userData.magicSurface = true;
  group.add(floor);

  // Lanternes suspendues sous les arches (chaînes + lueurs) (sans paillettes).
  const halo = textureHalo();
  const lanternPos = [], lanternCol = [], chain = [];
  const warm = new THREE.Color('#ffb36b'), violet = new THREE.Color('#c58cff');
  for (let i = 0; i < N; i++) {
    if (colonneBrisee(i) || colonneBrisee((i + 1) % N)) continue;
    const a = (i + 0.5) * step, r = Rr * Math.cos(step / 2) - 0.8;
    const apex = Y + Hc + h, ly = apex - 2.2 - (i % 2) * 0.8;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    lanternPos.push(x, ly, z);
    (i % 3 ? warm : violet).toArray(lanternCol, lanternCol.length);
    chain.push(x, apex - 0.2, z, x, ly + 0.3, z);
  }
  const pointsMat = size => new THREE.PointsMaterial({ map: halo, size, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const lanternGeo = new THREE.BufferGeometry();
  lanternGeo.setAttribute('position', new THREE.Float32BufferAttribute(lanternPos, 3));
  lanternGeo.setAttribute('color', new THREE.Float32BufferAttribute(lanternCol, 3));
  const lanterns = new THREE.Points(lanternGeo, pointsMat(2.2));
  group.add(lanterns);
  const lanternCore = new THREE.Points(lanternGeo, pointsMat(0.7));
  group.add(lanternCore);
  const chainGeo = new THREE.BufferGeometry();
  chainGeo.setAttribute('position', new THREE.Float32BufferAttribute(chain, 3));
  group.add(new THREE.LineSegments(chainGeo, new THREE.LineBasicMaterial({ color: '#1c1526' })));

  // Rayons de lumière qui tombent à travers les arches.
  const rayTex = textureRayon();
  const rayMat = new THREE.MeshBasicMaterial({ map: rayTex, color: '#cdb6ff', transparent: true, opacity: SANCTUAIRE.rayons, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false });
  for (let k = 0; k < 5; k++) {
    const a = k * 1.37 + 0.4, ray = new THREE.Mesh(new THREE.PlaneGeometry(3 + R() * 2.5, Hc + 8), rayMat);
    ray.position.set(Math.sin(a) * (Rr - 3), Y + (Hc + 8) / 2, Math.cos(a) * (Rr - 3));
    ray.rotation.set(0, a + Math.PI / 2, 0.35);
    group.add(ray);
  }

  group.traverse(o => { if (o.isMesh && o !== floor) o.userData.magicSurface = false; });
  let time = 0;
  return {
    update(dt) {
      time += dt;
      lanternCore.material.opacity = 0.85 + Math.sin(time * 3.1) * 0.1;
      lanterns.material.opacity = 0.55 + Math.sin(time * 1.7) * 0.12;
    }
  };
}
