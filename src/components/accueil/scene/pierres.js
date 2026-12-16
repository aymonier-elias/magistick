import { mouvementReduit } from '../effets/mouvement.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { STONES } from '../config/reglages.js';

// Pierres magiques réalistes : un amas de cristaux de quartz (géode) sur chaque petite île.
// Rendu « verre » physique comme dans Blender : réfraction (transmission), dispersion
// arc-en-ciel, teinte dans la masse, base laiteuse et dépolie, pointes limpides,
// reflets d'un studio (RoomEnvironment) et une lumière intérieure qui éclaire l'île.
// Chaque amas est enfant de son île : il suit son flottement et sa disparition.

// Générateur pseudo-aléatoire : les mêmes formes à chaque chargement.
function aleatoire(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Pointe de quartz : prisme hexagonal + pyramide, base à y = 0.
// Faces de largeurs inégales et pointe décentrée, comme un vrai cristal.
function geometrieQuartz(random, height, radius) {
  const tip = height * (0.26 + random() * 0.1);
  const body = height - tip;
  const profile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius * 0.96, 0),
    new THREE.Vector2(radius, body * 0.55),
    new THREE.Vector2(radius * 0.97, body),
    new THREE.Vector2(0, height),
  ];
  const geometry = new THREE.LatheGeometry(profile, 6, random() * Math.PI);
  const faces = Array.from({ length: 6 }, () => 0.75 + random() * 0.45);
  const lean = new THREE.Vector2((random() - 0.5) * radius * 0.6, (random() - 0.5) * radius * 0.6);
  const position = geometry.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    if (Math.hypot(v.x, v.z) > 1e-5) {
      const side = ((Math.round(Math.atan2(v.x, v.z) / (Math.PI / 3)) % 6) + 6) % 6;
      v.x *= faces[side]; v.z *= faces[side];
    } else if (v.y > 0) {
      v.x += lean.x; v.z += lean.y;
    }
    position.setXYZ(i, v.x, v.y, v.z);
  }
  const flat = geometry.toNonIndexed();
  geometry.dispose();
  flat.computeVertexNormals(); // une normale par face : facettes nettes
  return flat;
}

// Dégradés le long du cristal (v = 0 à la base, v = 1 à la pointe) :
// base blanche laiteuse et dépolie, pointe claire et lisse.
function texturesDegrade() {
  const make = draw => {
    const canvas = document.createElement('canvas');
    canvas.width = 4; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 128); // haut du canvas = pointe
    draw(g);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 4, 128);
    return new THREE.CanvasTexture(canvas);
  };
  const color = make(g => { g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#ffffff'); g.addColorStop(1, '#f4f1f6'); });
  color.colorSpace = THREE.SRGBColorSpace;
  const roughness = make(g => { g.addColorStop(0, '#080808'); g.addColorStop(0.5, '#141414'); g.addColorStop(0.85, '#6a6a6a'); g.addColorStop(1, '#b0b0b0'); });
  return { color, roughness };
}

function materiauQuartz(color, envMap, maps) {
  const tint = new THREE.Color(color);
  return new THREE.MeshPhysicalMaterial({
    color: tint.clone().lerp(new THREE.Color('#ffffff'), STONES.refraction ? 0.4 : 0), map: maps.color,
    metalness: 0, roughness: 1, roughnessMap: maps.roughness,
    // La réfraction (transmission) redessine toute la scène une 2e fois à chaque image :
    // désactivée par défaut, remplacée par un verre transparent avec reflets et irisation.
    ...(STONES.refraction
      ? { transmission: 1, thickness: 0.35, ior: 1.54, dispersion: 5, attenuationColor: tint, attenuationDistance: 0.45 }
      : { transparent: true, opacity: 0.72, iridescence: 0.4, iridescenceIOR: 1.5 }),
    specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.02,
    envMap, envMapIntensity: STONES.refraction ? 2.2 : 0.8,
    emissive: tint, emissiveIntensity: STONES.refraction ? 0.05 : 0.6,
  });
}

function creerTextureHalo() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.3, 'rgba(255,255,255,0.3)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function ajouterPierres(islandsGroup, envMap) {
  const reduced = { matches: mouvementReduit() };
  const maps = texturesDegrade();
  const halo = creerTextureHalo();
  const S = STONES.size;
  const clusters = [];

  islandsGroup.children.forEach((island, index) => {
    const random = aleatoire(index * 977 + 13);
    const color = STONES.colors[index % STONES.colors.length];
    const material = materiauQuartz(color, envMap, maps);
    const islandScale = island.scale.x || 1;

    // root : compense l'échelle de l'île (on travaille en unités de la scène).
    const root = new THREE.Group();
    root.name = 'Geode_' + (index + 1);
    root.scale.setScalar(1 / islandScale);
    root.rotation.y = random() * Math.PI * 2;
    island.add(root);

    // Amas : une grande pointe au centre, d'autres autour, penchées vers l'extérieur.
    const count = 9 + Math.floor(random() * 4);
    const pointes = []; // fusionnées en un seul objet par amas (fluidité)
    for (let k = 0; k < count; k++) {
      const ring = k === 0 ? 0 : k < 5 ? 1 : 2;
      const h = S * (ring === 0 ? 0.78 : ring === 1 ? 0.42 + random() * 0.22 : 0.16 + random() * 0.18);
      const r = h * (ring === 0 ? 0.2 : 0.17 + random() * 0.07);
      const crystal = new THREE.Mesh(geometrieQuartz(random, h, r), material);
      const a = (k / count) * Math.PI * 2 * 2.3 + random() * 0.8;
      const dist = ring === 0 ? 0 : S * (ring === 1 ? 0.07 + random() * 0.07 : 0.16 + random() * 0.1);
      const tilt = ring === 0 ? 0.05 : ring === 1 ? 0.25 + random() * 0.3 : 0.6 + random() * 0.4;
      // On penche autour du pied du cristal, vers l'extérieur de l'amas.
      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(a) * dist, -S * 0.04, Math.sin(a) * dist);
      pivot.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
      crystal.rotation.y = random() * Math.PI;
      pivot.add(crystal); pivot.updateMatrixWorld(true);
      pointes.push(crystal.geometry.applyMatrix4(crystal.matrixWorld));
    }
    root.add(new THREE.Mesh(mergeGeometries(pointes), material));
    pointes.forEach(g => g.dispose());

    // Lumière intérieure : éclaire l'île et l'arbre de la couleur du cristal.
    // Lumière intérieure (coûteuse : chaque lumière est calculée sur tous les objets).
    let light = null;
    if (STONES.light > 0) {
      light = new THREE.PointLight(color, STONES.light, S * 3.5, 2);
      light.position.y = S * 0.3;
      root.add(light);
    }

    // Halo doux et poussière lumineuse qui monte lentement.
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: halo, color, transparent: true, opacity: 0.18,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
    }));
    glow.position.y = S * 0.35;
    glow.scale.setScalar(S * 1.8);
    root.add(glow);

    const dust = 14;
    const positions = new Float32Array(dust * 3);
    const seeds = [];
    for (let i = 0; i < dust; i++) seeds.push({ a: random() * Math.PI * 2, r: S * (0.1 + random() * 0.35), y: random(), speed: 0.08 + random() * 0.1 });
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
      size: S * 0.035, map: halo, color, transparent: true, opacity: 0.8,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
    }));
    particles.frustumCulled = false;
    root.add(particles);

    clusters.push({ light, glow, particles, seeds, phase: index * 1.7 });
  });

  let elapsed = 0;
  const animer = dt => {
    elapsed += dt;
    for (const c of clusters) {
      const t = elapsed + c.phase;
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.6);
      if (c.light) c.light.intensity = STONES.light * (0.7 + pulse * 0.6);
      c.glow.material.opacity = 0.22 + pulse * 0.16;
      const p = c.particles.geometry.attributes.position;
      c.seeds.forEach((s, i) => {
        const y = (s.y + elapsed * s.speed) % 1;
        const a = s.a + y * 1.5;
        p.setXYZ(i, Math.cos(a) * s.r, S * (0.1 + y * 1.1), Math.sin(a) * s.r);
      });
      p.needsUpdate = true;
      c.particles.material.opacity = 0.8 * Math.min(1, elapsed); // apparition douce
    }
  };
  animer(0);
  return { update(dt) { if (!reduced.matches) animer(dt); } };
}
