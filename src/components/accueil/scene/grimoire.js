import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Grimoire en 3D : couverture en cuir sombre avec relief, runes lumineuses,
// coins et médaillon dorés, gemme violette, fermoir et tranche de pages.
// Renvoie un groupe centré, d'environ 2.9 unités de haut.

function aleatoire(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// Textures de la couverture : couleur, relief et runes lumineuses (émission).
function texturesCouverture() {
  const R = aleatoire(7);
  const S = 1024, cw = Math.round(S * 0.7);
  const col = canvas(cw, S), bump = canvas(cw, S), emi = canvas(cw, S);
  const cc = col.getContext('2d'), bc = bump.getContext('2d'), ec = emi.getContext('2d');
  cc.fillStyle = '#24091c'; cc.fillRect(0, 0, cw, S);
  bc.fillStyle = '#808080'; bc.fillRect(0, 0, cw, S);
  ec.fillStyle = '#000'; ec.fillRect(0, 0, cw, S);
  // grain du cuir
  for (let i = 0; i < 26000; i++) {
    const x = R() * cw, y = R() * S, r = 1 + R() * 3, light = R() > 0.5;
    cc.fillStyle = light ? 'rgba(70,25,55,0.2)' : 'rgba(8,2,10,0.2)';
    cc.beginPath(); cc.arc(x, y, r, 0, 7); cc.fill();
    bc.fillStyle = light ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
    bc.beginPath(); bc.arc(x, y, r, 0, 7); bc.fill();
  }
  // cadres en relief
  const frame = (ctx, m, style, w) => { ctx.strokeStyle = style; ctx.lineWidth = w; ctx.strokeRect(m, m, cw - 2 * m, S - 2 * m); };
  frame(bc, 46, '#ffffff', 10); frame(bc, 70, '#303030', 6); frame(cc, 46, '#40162f', 10);
  const cx = cw / 2, cy = S / 2;
  for (const [ctx, st, lw] of [[bc, '#ffffff', 8], [ec, '#c79bff', 5], [cc, '#40162f', 8]]) {
    ctx.strokeStyle = st; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(cx, cy, 250, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 205, 0, 7); ctx.stroke();
  }
  // runes dessinées
  ec.shadowColor = '#d9b8ff'; ec.shadowBlur = 14; ec.strokeStyle = '#e8d2ff'; ec.lineWidth = 3.5; ec.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2;
    ec.save(); ec.translate(cx + Math.cos(a) * 228, cy + Math.sin(a) * 228); ec.rotate(a + Math.PI / 2);
    ec.beginPath(); ec.moveTo(0, -14); ec.lineTo(0, 14);
    const n = 1 + Math.floor(R() * 3);
    for (let k = 0; k < n; k++) { const y = -12 + R() * 20, d = R() > 0.5 ? 1 : -1; ec.moveTo(0, y); ec.lineTo(d * 9, y + (R() > 0.5 ? 8 : -8)); }
    if (R() > 0.6) { ec.moveTo(-7, 0); ec.lineTo(7, 0); }
    ec.stroke(); ec.restore();
  }
  ec.shadowBlur = 10; ec.strokeStyle = '#b88cff'; ec.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + Math.PI / 8;
    ec.beginPath(); ec.moveTo(cx + Math.cos(a) * 265, cy + Math.sin(a) * 265); ec.lineTo(cx + Math.cos(a) * 380, cy + Math.sin(a) * 380); ec.stroke();
  }
  const tex = c => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
  const color = tex(col); color.colorSpace = THREE.SRGBColorSpace;
  const emissive = tex(emi); emissive.colorSpace = THREE.SRGBColorSpace;
  // tranche des pages
  const pc = canvas(64, 512), px = pc.getContext('2d');
  px.fillStyle = '#efe3c6'; px.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y += 2) { px.fillStyle = `rgba(120,95,60,${0.08 + R() * 0.15})`; px.fillRect(0, y, 64, 1); }
  const pages = tex(pc); pages.colorSpace = THREE.SRGBColorSpace;
  return { color, bump: tex(bump), emissive, pages };
}

export function creerGrimoire(envMap) {
  const t = texturesCouverture();
  const leather = new THREE.MeshPhysicalMaterial({
    map: t.color, bumpMap: t.bump, bumpScale: 2.2, roughness: 0.62,
    sheen: 0.35, sheenColor: new THREE.Color('#ff7ac8'), sheenRoughness: 0.45,
    clearcoat: 0.3, clearcoatRoughness: 0.5,
    emissiveMap: t.emissive, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 1.4,
    envMap, envMapIntensity: 0.6,
  });
  const leatherPlain = new THREE.MeshPhysicalMaterial({
    color: '#24091c', bumpMap: t.bump, bumpScale: 1.5, roughness: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.5,
    sheen: 0.35, sheenColor: new THREE.Color('#ff7ac8'), envMap, envMapIntensity: 0.6,
  });
  const gold = new THREE.MeshStandardMaterial({ color: '#e2b45a', metalness: 1, roughness: 0.22, envMap, envMapIntensity: 1.4 });
  const pages = new THREE.MeshStandardMaterial({ map: t.pages, roughness: 0.9, envMap, envMapIntensity: 0.5 });

  const book = new THREE.Group();
  const Wb = 2.0, Hb = 2.9, T = 0.62, ct = 0.09;
  const coverGeo = new RoundedBoxGeometry(Wb, Hb, ct, 4, 0.035);
  const front = new THREE.Mesh(coverGeo, leatherPlain); front.position.z = T / 2 - ct / 2; book.add(front);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(Wb - 0.06, Hb - 0.06), leather); face.position.z = T / 2 + 0.0015; book.add(face);
  const back = new THREE.Mesh(coverGeo, leatherPlain); back.position.z = -T / 2 + ct / 2; book.add(back);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(T / 2, T / 2, Hb, 32, 1, false, Math.PI, Math.PI), leatherPlain);
  spine.position.x = -Wb / 2 + 0.02; book.add(spine);
  const block = new THREE.Mesh(new THREE.BoxGeometry(Wb - 0.12, Hb - 0.14, T - 2 * ct), pages); block.position.x = 0.03; book.add(block);
  // nervures dorées sur le dos
  for (const y of [-1.0, -0.35, 0.35, 1.0]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(T / 2 + 0.005, 0.025, 12, 40, Math.PI), gold);
    r.position.set(-Wb / 2 + 0.02, y, 0); r.rotation.set(0, Math.PI / 2, 0); book.add(r);
  }
  // coins dorés
  const shape = new THREE.Shape();
  shape.moveTo(0, 0); shape.lineTo(0.42, 0); shape.quadraticCurveTo(0.2, 0.05, 0.1, 0.18); shape.quadraticCurveTo(0.05, 0.2, 0, 0.42); shape.lineTo(0, 0);
  const cornerGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
  for (const sy of [1, -1]) {
    const right = new THREE.Mesh(cornerGeo, gold); right.scale.set(-1, -sy, 1); right.position.set(Wb / 2 - 0.005, sy * (Hb / 2 - 0.005), T / 2 + 0.002); book.add(right);
    const left = new THREE.Mesh(cornerGeo, gold); left.scale.set(1, -sy, 1); left.position.set(-Wb / 2 + 0.12, sy * (Hb / 2 - 0.005), T / 2 + 0.002); book.add(left);
  }
  // médaillon : anneaux, rayons et gemme
  const med = new THREE.Group(); med.position.set(0, 0, T / 2 + 0.03); book.add(med);
  med.add(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 24, 64), gold));
  med.add(new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.02, 16, 64), gold));
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, long = i % 2 === 0;
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.035, long ? 0.26 : 0.16, 4), gold);
    const r = 0.42 + (long ? 0.11 : 0.06);
    ray.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); ray.rotation.z = a - Math.PI / 2; med.add(ray);
  }
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), new THREE.MeshPhysicalMaterial({
    color: '#a45cff', ior: 2.0, roughness: 0.02,
    emissive: '#7a2cff', emissiveIntensity: 2.6, clearcoat: 1, dispersion: 3, envMap, envMapIntensity: 1.5,
  }));
  gem.scale.set(1, 1.25, 0.6); gem.position.z = 0.06; med.add(gem);
  // fermoir
  const strap = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.26, T + 0.08, 3, 0.03), leatherPlain); strap.position.set(Wb / 2 - 0.05, 0, 0); book.add(strap);
  const clasp = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.38, 0.05, 3, 0.02), gold); clasp.position.set(Wb / 2 - 0.12, 0, T / 2 + 0.06); book.add(clasp);
  const claspGem = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), new THREE.MeshStandardMaterial({ color: '#ff5fc8', emissive: '#ff2fa8', emissiveIntensity: 1.2, roughness: 0.1 }));
  claspGem.position.set(Wb / 2 - 0.12, 0, T / 2 + 0.09); book.add(claspGem);
  book.userData.gem = gem;
  return book;
}
