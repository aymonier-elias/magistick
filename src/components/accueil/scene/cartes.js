import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { CARDS, CARD_LIST } from '../config/reglages.js';
import { creerGrimoire } from './grimoire.js';
import { prendreBruit, rendreBruit } from '../effets/bruit.js';
import { disposeTree } from './libererRessources.js';

// Spirale de cartes autour de l'arbre, comme un escalier en colimaçon.
// progress (0 → 1, piloté par le scroll) fait tourner et monter la spirale :
// la carte « de face » passe devant la caméra, les suivantes arrivent par le bas.
// Chaque carte = un fond magique animé (shader) + l'objet en 3D qui tourne devant.

const smooth = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Carte légèrement courbée qui épouse le cylindre de la spirale.
function geometrieCarte() {
  const arc = CARDS.width / CARDS.radius;
  return new THREE.CylinderGeometry(CARDS.radius, CARDS.radius, CARDS.height, 24, 1, true, -arc / 2, arc);
}

// Cadre fin autour de la carte, un peu plus grand et juste derrière.
function geometrieCadre() {
  const r = CARDS.radius - 0.01, w = CARDS.width + 0.06;
  const arc = w / r;
  return new THREE.CylinderGeometry(r, r, CARDS.height + 0.06, 24, 1, true, -arc / 2, arc);
}

// Fond animé : nébuleuse qui monte, cercle magique net (anneaux, graduations,
// glyphes, étoile à six branches) qui tourne, rayons et étincelles.
// Fluidité : le cercle est dessiné UNE fois dans une texture (dessinerCercle), chaque motif
// dans sa propre couche (rouge : anneaux, vert : graduations, bleu : glyphes, alpha : étoile).
// Ensuite chaque carte ne fait que lire cette texture en faisant tourner les couches.
const vertexShader = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const cercleShader = /* glsl */`
  varying vec2 vUv;
  #define TAU 6.2831853
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

  // Trait net à partir d'une distance signée (anticrénelage au pixel près).
  float trait(float sd, float w) { float aa = fwidth(sd) * 0.9; return 1.0 - smoothstep(w - aa, w + aa, abs(sd)); }
  float remplir(float sd) { float aa = fwidth(sd) * 0.9; return 1.0 - smoothstep(-aa, aa, sd); }
  float boite(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
  float triangle(vec2 p, float r) {
    const float k = 1.7320508;
    p.x = abs(p.x) - r; p.y = p.y + r / k;
    if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
    p.x -= clamp(p.x, -2.0 * r, 0.0);
    return -length(p) * sign(p.y);
  }

  // Cercle magique, de rayon extérieur R.
  vec4 cercle(vec2 c, float R) {
    float d = length(c);
    float m = 0.0;
    // anneaux
    m = max(m, trait(d - R, 0.0035));
    m = max(m, trait(d - R * 0.93, 0.0015));
    m = max(m, trait(d - R * 0.64, 0.0025));
    m = max(m, trait(d - R * 0.58, 0.0012));
    // graduations entre les deux anneaux extérieurs (tournent)
    vec2 ct = c;
    float a = atan(ct.y, ct.x);
    float s = fract(a * 72.0 / TAU) - 0.5;
    float tick = trait(s * d * TAU / 72.0, 0.0011) * step(R * 0.93, d) * step(d, R);
    float graduations = tick * (fract(a * 72.0 / TAU / 6.0) < 1.0 / 6.0 ? 1.0 : 0.6);
    // glyphes dans la bande centrale (tournent en sens inverse)
    vec2 cg = c;
    float ag = atan(cg.y, cg.x) + 3.14159;
    float N = 22.0, sector = floor(ag * N / TAU);
    float x = (fract(ag * N / TAU) - 0.5) * d * TAU / N;
    float y = d - R * 0.785;
    float h = hash(vec2(sector, 2.0));
    float w = 0.0016, g = 0.0;
    g = max(g, remplir(boite(vec2(x, y), vec2(w, R * 0.075))));
    if (h > 0.25) g = max(g, remplir(boite(vec2(x - 0.008 * sign(h - 0.6), y - R * 0.03), vec2(0.008, w))));
    if (fract(h * 7.3) > 0.35) g = max(g, remplir(boite(rot(0.75) * vec2(x + 0.006, y + R * 0.02 * (fract(h * 3.1) - 0.5) * 2.0), vec2(0.009, w))));
    if (fract(h * 13.7) > 0.6) g = max(g, trait(length(vec2(x, y - R * 0.05)) - 0.006, w * 0.8));
    float glyphes = g * step(abs(y), R * 0.1);
    // étoile à six branches (deux triangles) et petit cercle central
    vec2 ch = c;
    float etoile = max(trait(triangle(ch, R * 0.5), 0.0014), trait(triangle(-ch, R * 0.5), 0.0014));
    m = max(m, trait(d - R * 0.2, 0.0012));
    return vec4(m, graduations, glyphes, etoile);
  }

  void main() { gl_FragColor = cercle((vUv - 0.5) * 2.0 * ETENDUE, RAYON); }
`;

const fragmentShader = /* glsl */`
  uniform vec2 uCenter;
  uniform vec3 uColorA, uColorB;
  uniform float uTime, uOpacity, uSeed, uAspect, uIntensity;
  uniform sampler2D uCercle, uBruit;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453); }
  float nuage(vec2 p) { return texture2D(uBruit, p / 8.0 + uSeed).r; }
  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

  void main() {
    vec2 uv = vUv;
    vec2 p = vec2((uv.x - 0.5) * uAspect, uv.y);
    float t = uTime;

    // Fond sombre teinté (base), puis effets magiques dosés par uIntensity.
    vec3 base = mix(vec3(0.012, 0.008, 0.024), uColorB * 0.06, uv.y);
    vec3 col = vec3(0.0);

    // Nébuleuse qui monte lentement (domain warping).
    vec2 q = p * 2.2 + vec2(0.0, -t * 0.06);
    vec2 w = vec2(nuage(q + t * 0.03), nuage(q + 4.7 - t * 0.02));
    float n = nuage(q + w * 1.6);
    col += mix(uColorB, uColorA, n) * pow(n, 2.2) * 0.8;

    // Halo et rayons derrière le cercle.
    vec2 c = vec2((uv.x - uCenter.x) * uAspect, uv.y - uCenter.y);
    float d = length(c), ang = atan(c.y, c.x);
    float rays = pow(abs(sin(ang * 6.0 + t * 0.25)), 24.0) * exp(-d * 3.2);
    col += uColorA * (rays * 0.3 + exp(-d * 6.0) * 0.35);

    // Cercle magique net, avec une lueur très légère.
    vec2 k = c / (2.0 * ETENDUE);
    float m = 0.0;
    if (d < ETENDUE) { // rien à lire en dehors du cercle
      m = max(texture2D(uCercle, k + 0.5).r, texture2D(uCercle, rot(t * 0.12) * k + 0.5).g);
      m = max(m, max(texture2D(uCercle, rot(-t * 0.07) * k + 0.5).b, texture2D(uCercle, rot(t * 0.05) * k + 0.5).a));
    }
    float pulse = 0.85 + 0.15 * sin(t * 1.7);
    col += mix(uColorA, vec3(1.0), 0.45) * m * 1.25 * pulse;
    col += uColorA * exp(-pow((d - RAYON) * 22.0, 2.0)) * 0.12;

    // Étincelles qui scintillent et montent.
    vec2 g = vec2(uv.x * 18.0, uv.y * 19.8 - t * 0.6);
    vec2 cell = floor(g), f = fract(g) - 0.5;
    vec2 off = vec2(hash(cell), hash(cell + 3.1)) - 0.5;
    float star = smoothstep(0.08, 0.0, length(f - off * 0.6));
    float twinkle = pow(0.5 + 0.5 * sin(t * (2.0 + hash(cell + 7.0) * 3.0) + hash(cell) * 6.28), 6.0);
    col += mix(uColorA, vec3(1.0), 0.5) * star * twinkle * step(0.75, hash(cell + 1.7)) * 1.6;

    // Effets très discrets, et encore atténués derrière l'objet pour qu'il ressorte.
    float behind = 1.0 - 0.6 * exp(-pow((uv.x - 0.5) * uAspect / 0.16, 2.0));
    col = base + col * uIntensity * behind;

    // Vignette.
    col *= smoothstep(0.78, 0.15, length((uv - 0.5) * vec2(1.0, 0.9)));

    gl_FragColor = vec4(col, uOpacity);
    #include <colorspace_fragment>
  }
`;

// Dessine le cercle magique une seule fois dans une texture (avec réductions nettes de loin).
function dessinerCercle(renderer, defines) {
  const target = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 });
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2); camera.position.z = 1;
  const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader: cercleShader, defines, blending: THREE.NoBlending, depthTest: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material); scene.add(mesh);
  const avant = renderer.getRenderTarget();
  renderer.setRenderTarget(target); renderer.render(scene, camera); renderer.setRenderTarget(avant);
  mesh.geometry.dispose(); material.dispose();
  return target;
}

// Police des éléments (Orbitron, comme l'image de référence), chargée une seule fois.
let policePrete = null;
function chargerPolice() {
  if (!policePrete) {
    const police = new FontFace('Orbitron', `url(/accueil/fonts/orbitron-700.woff2)`, { weight: '700' });
    policePrete = police.load().then(f => { document.fonts.add(f); }).catch(() => {});
  }
  return policePrete;
}

// Nom de l'élément (FEU, LUMIÈRE…) dessiné dans sa couleur, avec une légère lueur.
function dessinerElement(texture, nom, couleur) {
  const c = texture.image, ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.font = '700 78px Orbitron, "Arial Black", sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '8px';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = couleur; ctx.shadowBlur = 22;
  ctx.fillStyle = couleur;
  ctx.fillText(nom.toUpperCase(), 24, c.height / 2);
  ctx.shadowBlur = 0;
  ctx.fillText(nom.toUpperCase(), 24, c.height / 2);
  texture.needsUpdate = true;
}

// Applique les reflets de studio aux matériaux d'un modèle.
function appliquerReflets(root, envMap) {
  root.traverse(object => {
    for (const material of [].concat(object.material || [])) {
      if (!material.isMeshStandardMaterial) continue;
      // Pas de réfraction sur les gemmes (elle redessine toute la scène à chaque image).
      if (material.transmission > 0) { material.transmission = 0; material.transparent = true; material.opacity = 0.85; }
      material.envMap = envMap;
      material.envMapIntensity = CARDS.reflets;
      material.needsUpdate = true;
    }
  });
}

// Remet un modèle à la bonne hauteur et le centre sur son axe.
function cadrer(model, height) {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = height / Math.max(size.y, 0.001);
  model.scale.multiplyScalar(scale);
  model.position.sub(center.multiplyScalar(scale));
}

export function creerCartes(scene, envMap, renderer, isAlive = () => true) {
  const group = new THREE.Group();
  group.name = 'SpiraleDeCartes';
  group.visible = false;
  scene.add(group);

  const step = THREE.MathUtils.degToRad(CARDS.step);
  const geometry = geometrieCarte();
  const frameGeometry = geometrieCadre();
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const cardRatio = CARDS.width / CARDS.height;
  const objectHeight = CARDS.height * CARDS.objectSize;

  const defines = { RAYON: CARDS.circle.toFixed(4), ETENDUE: (CARDS.circle * 1.08).toFixed(4) };
  const cercle = dessinerCercle(renderer, defines);
  const bruit = prendreBruit();
  const chargements = [];

  const cards = CARD_LIST.map((info, i) => {
    const material = new THREE.ShaderMaterial({
      vertexShader, fragmentShader, defines,
      uniforms: {
        uCercle: { value: cercle.texture }, uBruit: { value: bruit },
        uCenter: { value: new THREE.Vector2(0.5, info.centre ?? 0.7) },
        uIntensity: { value: CARDS.backgroundIntensity },
        uColorA: { value: new THREE.Color(info.couleurs[0]) },
        uColorB: { value: new THREE.Color(info.couleurs[1]) },
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uSeed: { value: i * 1.37 },
        uAspect: { value: cardRatio },
      },
      transparent: true, side: THREE.DoubleSide,
    });
    const frameMaterial = new THREE.MeshBasicMaterial({ color: '#d9c38a', transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false });
    // support : place la carte sur la spirale ; pivot : la retourne vers nous, autour de son propre centre.
    const support = new THREE.Group(), pivot = new THREE.Group(), card = new THREE.Group();
    pivot.position.z = CARDS.radius; card.position.z = -CARDS.radius;
    support.add(pivot); pivot.add(card);

    // Élément de la carte, en bas à gauche, posé à plat sur la courbe de la carte.
    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 160;
    const labelTexture = new THREE.CanvasTexture(canvas);
    labelTexture.colorSpace = THREE.SRGBColorSpace;
    labelTexture.anisotropy = 4;
    const labelMaterial = new THREE.MeshBasicMaterial({ map: labelTexture, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const lh = CARDS.labelSize, lw = lh * canvas.width / canvas.height;
    const label = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), labelMaterial);
    const margin = CARDS.width * 0.05;
    const theta = (-CARDS.width / 2 + margin + lw / 2 - lh * 0.15) / CARDS.radius;
    label.position.set(Math.sin(theta) * (CARDS.radius + 0.02), -CARDS.height / 2 + margin + lh / 2, Math.cos(theta) * (CARDS.radius + 0.02));
    label.rotation.y = theta;
    card.add(label);
    if (info.element) chargerPolice().then(() => dessinerElement(labelTexture, info.element.nom, info.element.couleur));
    card.add(new THREE.Mesh(frameGeometry, frameMaterial));
    card.add(new THREE.Mesh(geometry, material));
    support.rotation.y = i * step;
    support.position.y = -i * CARDS.rise;
    group.add(support);

    // Ombre de l'objet sur la carte : une copie aplatie et sombre, décalée (lumière en haut à gauche).
    // Elle tourne avec l'objet : sa forme change comme une vraie ombre.
    const shadowMaterial = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false });
    const shadowRoot = new THREE.Group();
    shadowRoot.position.set(CARDS.ombre.x, CARDS.ombre.y, CARDS.radius + 0.03);
    shadowRoot.scale.set(1, 1, 0.01);
    const shadowSpin = new THREE.Group();
    shadowRoot.add(shadowSpin);
    card.add(shadowRoot);
    const ajouterOmbre = object => {
      const copy = object.clone(true);
      copy.traverse(o => { if (o.isMesh) { o.material = shadowMaterial; o.renderOrder = 1; } });
      shadowSpin.add(copy);
    };

    // L'objet 3D flotte devant la carte et se balance doucement.
    const holder = new THREE.Group();
    holder.position.set(0, 0, CARDS.radius + CARDS.objectDepth);
    holder.visible = false;
    card.add(holder);
    if (info.modele === 'grimoire') {
      const book = creerGrimoire(envMap);
      cadrer(book, objectHeight * (info.taille ?? 1));
      holder.add(book);
      ajouterOmbre(book);
    } else {
      chargements.push(loader.loadAsync('/accueil/models/batons/' + info.modele).then(gltf => {
        if (!isAlive()) { disposeTree(gltf.scene); return; }
        appliquerReflets(gltf.scene, envMap);
        cadrer(gltf.scene, objectHeight * (info.taille ?? 1));
        holder.add(gltf.scene);
        ajouterOmbre(gltf.scene);
      }).catch(error => console.error('Chargement de ' + info.modele + ' :', error)));
    }
    return { card, pivot, material, frameMaterial, labelMaterial, holder, shadowRoot, shadowSpin, shadowMaterial, phase: i * 1.1 };
  });

  const last = cards.length - 1;
  let center = 3;
  let courant = null, avant = 0; // position affichée dans la spirale, et heure de la dernière image

  return {
    // Promesse tenue quand tous les objets 3D sont chargés, puis liste des cartes à préchauffer (creerScene).
    pret: () => Promise.all([chargerPolice(), ...chargements]),
    group, objets: cards.map(entry => entry.card), objetsCaches: cards.map(entry => [entry.holder, entry.shadowRoot]),
    dispose() { cercle.dispose(); rendreBruit(); },

    // Hauteur de l'arbre pour placer la carte de face.
    configurer(bounds) { center = bounds.min.y + (bounds.max.y - bounds.min.y) * CARDS.centerY; },

    // progress : avancée dans la phase des cartes ; frontAngle : angle de la caméra autour de l'arbre ;
    // time : temps en secondes pour les animations.
    update(progress, frontAngle, time, presence = 1) {
      const enter = smooth(0.01, CARDS.debut * 0.9, progress) * presence;
      group.visible = enter > 0.001;
      const dt = Math.min(0.05, Math.max(0, time - avant)); avant = time;
      if (!group.visible) { courant = null; return; }
      // La 1re carte apparaît directement de face (en fondu), puis on avance jusqu'à la dernière.
      const raw = THREE.MathUtils.clamp((progress - CARDS.debut) / (CARDS.fin - CARDS.debut), 0, 1) * last;
      // La spirale ralentit quand une carte est de face puis réaccélère, sans jamais
      // s'arrêter net ni repartir d'un coup (courbe continue : pas d'à-coup au scroll).
      const cible = raw - Math.sin(raw * Math.PI * 2) / (Math.PI * 2) * CARDS.pause;
      // Scroll très rapide : la spirale rattrape en douceur au lieu de tournoyer autour de l'arbre.
      if (courant === null) courant = cible;
      const pas = (cible - courant) * (1 - Math.exp(-dt * 9)), limite = CARDS.vitesseMax * dt;
      courant += THREE.MathUtils.clamp(pas, -limite, limite);
      const c = courant;
      group.rotation.y = frontAngle - c * step;
      group.position.y = center + c * CARDS.rise;
      cards.forEach((entry, i) => {
        const d = Math.abs(i - c);
        const o = THREE.MathUtils.clamp(1 - (d - CARDS.visible) / CARDS.fade, 0, 1) * enter;
        entry.card.visible = o > 0.01;
        if (!entry.card.visible) return; // carte hors champ : aucun calcul
        entry.pivot.rotation.y = -(i - c) * step * CARDS.faceCamera;
        // une carte en fondu ne doit pas masquer ce qu'il y a derrière elle
        entry.material.depthWrite = entry.frameMaterial.depthWrite = o > 0.98;
        entry.material.uniforms.uOpacity.value = o;
        entry.material.uniforms.uTime.value = time;
        entry.frameMaterial.opacity = o * 0.55;
        entry.labelMaterial.opacity = o;
        // L'objet grandit en apparaissant et rétrécit en partant.
        entry.holder.visible = o > 0.02;
        entry.holder.scale.setScalar(THREE.MathUtils.smootherstep(o, 0, 1));
        const t = time + entry.phase;
        entry.holder.rotation.y = Math.sin(t * 0.7) * CARDS.balancement;
        entry.holder.position.y = Math.sin(t * 1.1) * 0.04;
        // L'ombre suit l'objet (rotation, taille, oscillation).
        entry.shadowRoot.visible = entry.holder.visible;
        entry.shadowSpin.rotation.y = entry.holder.rotation.y;
        entry.shadowSpin.scale.setScalar(entry.holder.scale.x);
        entry.shadowRoot.position.y = CARDS.ombre.y + entry.holder.position.y;
        entry.shadowMaterial.opacity = o * CARDS.ombre.opacite;
      });
    }
  };
}
