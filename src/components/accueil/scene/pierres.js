import { mouvementReduit } from '../effets/mouvement.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { STONES } from '../config/reglages.js';

// Cristaux des petites îles : les six pierres modélisées dans Blender (Magistick_export23 à 28),
// réunies dans un seul fichier léger (public/accueil/models/cristaux.glb), une par île.
// Les couleurs dans la masse de Blender ne passent pas dans un .glb : elles sont redonnées ici
// (STONES.pierres dans config/reglages.js), avec le même dégradé du bas vers la pointe.
// Chaque cristal est enfant de son île : il suit son flottement et sa disparition.

// Générateur pseudo-aléatoire : les mêmes poussières à chaque chargement.
function aleatoire(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Dégradé de couleur le long du cristal (couleurs linéaires, comme dans Blender).
function teinter(geometry, [bas, milieu, haut]) {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox, p = geometry.attributes.position;
  const couleurs = new Float32Array(p.count * 3), c = new THREE.Color();
  const [a, b, d] = [bas, milieu, haut].map(v => new THREE.Color().setRGB(...v));
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) - min.y) / (max.y - min.y);
    if (t < 0.55) c.lerpColors(a, b, t / 0.55); else c.lerpColors(b, d, (t - 0.55) / 0.45);
    c.toArray(couleurs, i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(couleurs, 3));
}

// Pierre taillée sans vraie réfraction (elle redessinerait toute la scène à chaque image) :
// l'intérieur (faces arrière) puis l'extérieur transparent. metalness 1 = la couleur vient des reflets
// du décor, donc des facettes contrastées et jamais blanchies par les lumières ; les bords brillent.
function materiauPierre(pierre, envMap, interieur) {
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true, metalness: 1, roughness: interieur ? 0.12 : 0.05, envMap, transparent: true,
    side: interieur ? THREE.BackSide : THREE.FrontSide, depthWrite: interieur,
    opacity: interieur ? 0.94 : pierre.opacite, envMapIntensity: interieur ? 0.5 : 1.6,
  });
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      float bord = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.5);
      outgoingLight += vColor.rgb * (${pierre.lueur.toFixed(3)} + bord * ${interieur ? '0.25' : '0.9'});
      diffuseColor.a = mix(diffuseColor.a, 1.0, bord * 0.7);
      #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => 'cristal' + pierre.nom + interieur;
  return material;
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

export function ajouterPierres(islandsGroup, envMap, isAlive = () => true) {
  const reduced = { matches: mouvementReduit() };
  const halo = creerTextureHalo();
  const S = STONES.size;
  const clusters = [], supports = [];

  islandsGroup.children.forEach((island, index) => {
    const random = aleatoire(index * 977 + 13);
    const pierre = STONES.pierres[index % STONES.pierres.length];
    const color = new THREE.Color().setRGB(...pierre.couleurs[1]);

    // root : compense l'échelle de l'île (on travaille en unités de la scène).
    const root = new THREE.Group();
    root.name = 'Cristal_' + (index + 1);
    root.scale.setScalar(1 / (island.scale.x || 1));
    root.rotation.y = random() * Math.PI * 2;
    island.add(root);
    supports.push({ root, pierre });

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

    clusters.push({ glow, particles, seeds, phase: index * 1.7 });
  });

  // Les six cristaux arrivent ensemble ; la scène attend « pret » avant de s'afficher.
  const pret = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/accueil/models/cristaux.glb').then(({ scene }) => {
    if (!isAlive()) return;
    const or = new THREE.MeshStandardMaterial({ color: '#ffd28a', metalness: 1, roughness: 0.2, envMap });
    for (const { root, pierre } of supports) {
      const modele = scene.getObjectByName(pierre.nom);
      if (!modele) continue;
      const dedans = materiauPierre(pierre, envMap, true), dehors = materiauPierre(pierre, envMap, false);
      modele.traverse(o => {
        if (!o.isMesh) return;
        if (/^Rutile/.test(o.name)) { o.material = or; return; } // aiguilles dorées prises dans la pierre
        teinter(o.geometry, o.name === 'Fantome' ? Array(3).fill([0.5, 0.22, 0.95]) : pierre.couleurs);
        o.material = dehors;
      });
      // faces intérieures : même géométrie, dessinée avant l'extérieur
      const corps = []; modele.traverse(o => { if (o.isMesh && o.material === dehors) corps.push(o); });
      for (const o of corps) { const fond = new THREE.Mesh(o.geometry, dedans); fond.renderOrder = 1; o.renderOrder = 2; o.add(fond); }
      // planté dans l'île : debout, légèrement penché, la pointe du bas dans le sol
      const support = new THREE.Group();
      support.add(modele);
      const boite = new THREE.Box3().setFromObject(support), milieu = boite.getCenter(new THREE.Vector3());
      modele.position.sub(milieu.setY(boite.min.y + 0.2)); // centré, la base enfoncée dans la mousse
      support.scale.setScalar(S * pierre.taille);
      root.add(support);
    }
  }).catch(error => console.error('Chargement des cristaux :', error));

  let elapsed = 0;
  const animer = dt => {
    elapsed += dt;
    for (const c of clusters) {
      const t = elapsed + c.phase;
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.6);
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
  return { pret, update(dt) { if (!reduced.matches) animer(dt); } };
}
