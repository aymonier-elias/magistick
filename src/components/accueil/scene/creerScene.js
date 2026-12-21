import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { creerFlottement } from '../effets/flottement.js';
import { SETTINGS, CARDS_CAMERA, HIDE_ISLANDS, CIEL, PERFORMANCE, REDUCTION } from '../config/reglages.js';
import { createMagicEnergy } from '../effets/magie.js';
import { createFallingLeaves } from '../effets/feuilles.js';
import { addSurroundingIslands } from './iles.js';
import { allegerFeuillage } from './feuilleLegere.js';
import { ajouterPierres } from './pierres.js';
import { creerCartes } from './cartes.js';
import { ajouterDecor } from './decor.js';
import { creerCiel } from './ciel.js';
import { ajouterBrouillard } from './brouillard.js';
import { ajouterSanctuaire } from './sanctuaire.js';
import { activerScroll, ScrollTrigger } from '../interactions/scroll.js';
import { activerInteractions } from '../interactions/souris.js';
import { activerEtapes } from '../interactions/etapes.js';
import { creerReduction } from '../interactions/reduction.js';
import { disposeTree } from './libererRessources.js';

// Point de coordination de Three.js : création, chargement du modèle, caméra,
// boucle d'animation, puis nettoyage. Cette fonction renvoie le nettoyage à React.
export function creerScene(container, page, elements = null) {
  let alive = true, model;
  let foliage;
  const scene = new THREE.Scene();
  const fallingLeaves = createFallingLeaves(scene);
  const floating = creerFlottement();
  let baseY = 1.2, floatingOffset = 0;
  let stones = null;
  const cardsState = { progress: 0 };
  const magicOrigin = new THREE.Vector3();
  scene.background = new THREE.Color(CIEL.profond);
  scene.fog = new THREE.FogExp2(CIEL.brume, CIEL.brumeDensite);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 300);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
  catch (error) { // pas de 3D possible : on affiche directement la bannière et le header
    console.error('WebGL indisponible :', error); elements?.surEchec?.(); return; }
  // Résolution : plafonnée, puis baissée automatiquement si les images ralentissent (voir render).
  let pixelRatio = Math.min(window.devicePixelRatio, PERFORMANCE.pixelRatioMax);
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.domElement.setAttribute('aria-label', 'Arbre magique en trois dimensions, vue pilotée par le défilement');
  container.appendChild(renderer.domElement);
  ajouterDecor(scene);
  const ciel = creerCiel(scene, renderer);
  // Studio pour les reflets des cristaux et des objets des cartes (le reste de la scène ne change pas),
  // et reflets du ciel pour le sol poli du sanctuaire.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.02).texture;
  const skyEnv = pmrem.fromCubemap(scene.background).texture;
  pmrem.dispose();
  // Derrière l'arcade : seulement du brouillard (le ciel sert encore aux reflets du sol).
  const brouillard = ajouterBrouillard(scene);
  scene.background = null;
  const sanctuaire = ajouterSanctuaire(scene, skyEnv);
  // Le décor ne bouge jamais : on fige ses positions une fois pour toutes.
  scene.getObjectByName('Sanctuaire').traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; });
  
  // Ajouter les futurs objets autour de l'arbre dans ce groupe.
  const surroundings = new THREE.Group();
  surroundings.name = 'ElementsAutourDeLArbre'; scene.add(surroundings);
  
  let radius = 4, target = new THREE.Vector3(0, 3, 0), tailleArbre = new THREE.Vector3(4, 7, 4);
  const orbit = { progress: 0 };
  const cartes = creerCartes(scene, envMap, renderer, () => alive);
  // 0 pendant les cartes, 1 quand la scène est dans le portail : les cartes s'effacent et l'arbre réapparaît.
  const shrinkState = { progress: 0 };
  // Avancée réellement affichée : si la page a déjà dépassé la bannière, le cercle se ferme tout de suite
  // (la scène suit le scroll avec un léger retard, on ne doit jamais la voir remonter à moitié réduite).
  let reduit = 0;
  const avancee = () => {
    const p = shrinkState.progress;
    if (p <= 0 || p >= 1) return p;
    const depasse = window.innerHeight - page.getBoundingClientRect().bottom;
    return Math.max(p, Math.min(1, depasse / 60));
  };
  const retour = () => THREE.MathUtils.smootherstep(reduit, 0.05, 0.6);
  const cameraAngle = () => -0.25 + orbit.progress * THREE.MathUtils.degToRad(SETTINGS.rotation);
  const treeBase = new THREE.Vector3(0, 1.2, 0);
  
  // Garder les mêmes calculs de cadrage et le même angle initial.
  function updateCamera() {
    const vertical = THREE.MathUtils.degToRad(camera.fov) / 2;
    const horizontal = Math.atan(Math.tan(vertical) * camera.aspect);
    const fit = radius / Math.sin(Math.min(vertical, horizontal));
    // zoom : 0 pendant la rotation, 1 quand les cartes sont là.
    const zoom = THREE.MathUtils.smootherstep(cardsState.progress, 0, 0.15) * (1 - REDUCTION.vueArbre * retour());
    const d = fit * THREE.MathUtils.lerp(SETTINGS.distance, CARDS_CAMERA.distance, zoom);
    const h = THREE.MathUtils.lerp(SETTINGS.height, CARDS_CAMERA.height, zoom);
    const angle = cameraAngle();
    camera.position.set(Math.sin(angle) * d, target.y + d * h, Math.cos(angle) * d);
    camera.lookAt(target);
  }
  const resize = () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
    updateCamera();
  };
  const observer = new ResizeObserver(resize); observer.observe(container); resize();
  const motion = activerScroll(page, orbit, cardsState, shrinkState);
  const arreterEtapes = activerEtapes(page);
  const reduction = elements ? creerReduction(elements) : null;
  // Charger le modèle adapté à la largeur de l’écran.
  const mobile = window.matchMedia('(max-width: 760px)').matches;
  const path = '/accueil/models/arbre_magique_' + (mobile ? 'mobile' : 'web') + '.glb';
  new GLTFLoader().load(path, gltf => {
    if (!alive) { disposeTree(gltf.scene); return; }
    model = gltf.scene;
    // Les deux GLB contiennent une feuille source isolée en dernière instance.
    model.traverse(object => {
      if (!object.isInstancedMesh || object.count !== 7119) return;
      const matrix = new THREE.Matrix4();
      object.getMatrixAt(object.count - 1, matrix);
      const position = new THREE.Vector3().setFromMatrixPosition(matrix);
      if (position.distanceTo(new THREE.Vector3(-6.9695926, -1.1772015, -2.8057129)) < 0.01) {
        object.count -= 1;
        object.computeBoundingBox(); object.computeBoundingSphere();
      }
      allegerFeuillage(object);
      foliage = object;
      // Feuillage transparent et double face : dessiné en 1 passe au lieu de 2 (fluidité).
      for (const m of [].concat(object.material)) m.forceSinglePass = true;
    });
    // Le « Cristal_Magique » du modèle utilise la réfraction (transmission) : elle force la
    // scène entière (7 000 feuilles comprises) à être redessinée 2 fois par image.
    // On la remplace par un verre transparent avec reflets, bien plus léger.
    if (!PERFORMANCE.refraction) model.traverse(object => {
      for (const m of [].concat(object.material || [])) {
        if (m.transmission > 0) {
          m.transmission = 0; m.transparent = true; m.opacity = 0.8;
          m.envMap = envMap; m.envMapIntensity = 1.4;
          m.needsUpdate = true;
        }
      }
    });
    model.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const scale = 7 / Math.max(size.y, 0.001);
    const wrapper = new THREE.Group(); wrapper.add(model);
    model.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z));
    wrapper.scale.setScalar(scale); scene.add(wrapper);
    wrapper.updateMatrixWorld(true);
    const fitted = new THREE.Box3().setFromObject(wrapper);
    if (foliage) fallingLeaves.configure(foliage);
    target = fitted.getCenter(new THREE.Vector3());
    fitted.getSize(tailleArbre);
    treeBase.set(target.x, fitted.min.y + (fitted.max.y - fitted.min.y) * 0.19, target.z);
    radius = fitted.getBoundingSphere(new THREE.Sphere()).radius;
    addSurroundingIslands(model, surroundings);
    // Conserver la visée sur l'arbre et assez de recul pour les six îles à tous les angles.
    for (const island of surroundings.children) {
      const islandBounds = new THREE.Box3().setFromObject(island);
      for (const x of [islandBounds.min.x, islandBounds.max.x]) {
      for (const y of [islandBounds.min.y, islandBounds.max.y]) {
        for (const z of [islandBounds.min.z, islandBounds.max.z]) {
          radius = Math.max(radius, target.distanceTo(new THREE.Vector3(x, y, z)));
        }
      }
    }
    }
    // Pierres ajoutées après le calcul du cadrage : la caméra ne change pas.
    stones = ajouterPierres(surroundings, envMap, () => alive);
    surroundings.children.forEach(island => { island.userData.baseScale = island.scale.x; });
    cartes.configurer(fitted);
    baseY = treeBase.y;
    floating.configurer(wrapper, surroundings);
    magic.attachSurfaces();
    updateCamera(); ScrollTrigger.refresh();
    preparer();
  }, undefined, error => {
    console.error('Chargement du GLB :', error); elements?.surEchec?.();
  });
  
  const magic = createMagicEnergy(scene);

  // Préchauffage : sans lui, chaque carte était préparée par la carte graphique au moment où elle
  // apparaissait, en plein scroll (gros à-coups). On prépare donc tout juste après le chargement :
  // d'abord les matériaux (en arrière-plan), puis un objet par image, dessiné dans un seul pixel.
  // Tout se passe derrière l'écran de chargement (PageAccueil.jsx), retiré par surPret.
  const prochaineImage = () => new Promise(resolve => requestAnimationFrame(resolve));
  let pret = false;
  async function preparer() {
    await Promise.race([Promise.all([cartes.pret(), stones.pret]), new Promise(resolve => setTimeout(resolve, 6000))]);
    if (!alive) return;
    try { await renderer.compileAsync(scene, camera); } catch { /* préparé à la première image */ }
    for (const objets of [...cartes.objets.map((o, i) => [cartes.group, o, ...cartes.objetsCaches[i]]), [magic.group]]) {
      if (!alive) return;
      chauffer(objets); await prochaineImage();
    }
    if (!alive) return;
    if (!calibrer()) { elements?.surEchec?.(); return; }
    pret = true; elements?.surPret?.();
  }
  // Mesure le vrai temps de calcul d'une image et choisit la résolution AVANT d'afficher la scène.
  // Renvoie false si l'ordinateur est trop lent même au minimum.
  function calibrer() {
    const gl = renderer.getContext(), pixel = new Uint8Array(4);
    const mesurer = () => {
      let meilleur = Infinity;
      for (let i = 0; i < 4; i++) {
        const debut = performance.now();
        renderer.render(scene, camera);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); // attend la fin du calcul
        if (i) meilleur = Math.min(meilleur, performance.now() - debut);
      }
      return meilleur;
    };
    let duree = mesurer();
    for (let essai = 0; essai < 3 && duree > PERFORMANCE.budget && pixelRatio > PERFORMANCE.pixelRatioMin; essai++) {
      pixelRatio = Math.max(PERFORMANCE.pixelRatioMin, pixelRatio * Math.max(0.6, Math.sqrt(PERFORMANCE.budget / duree)));
      renderer.setPixelRatio(pixelRatio);
      duree = mesurer();
    }
    return duree < PERFORMANCE.tropLent;
  }

  // Pendant les cartes, la caméra ne bouge plus : l'arbre et le décor sont photographiés une fois, puis
  // seules les cartes sont redessinées par-dessus cette photo (bien moins de calculs à chaque image).
  const photo = { active: false, texture: null, caches: [] };
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { uPhoto: { value: null } }, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: 'uniform sampler2D uPhoto; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(uPhoto, vUv).rgb, 1.0); }',
  }));
  plaque.frustumCulled = false; plaque.renderOrder = -1000; plaque.visible = false; plaque.userData.magicSurface = false;
  scene.add(plaque);
  const taille = new THREE.Vector2();
  function rendreDecor() {
    if (!photo.active) return;
    photo.active = false; plaque.visible = false;
    photo.caches.forEach(o => { o.visible = true; }); photo.caches.length = 0;
  }
  function dessiner() {
    const immobile = pret && cardsState.progress >= 0.15 && reduit === 0 && !magic.group.visible;
    renderer.getDrawingBufferSize(taille);
    if (!immobile || (photo.active && (photo.texture.image.width !== taille.x || photo.texture.image.height !== taille.y))) rendreDecor();
    if (immobile && !photo.active) {
      fallingLeaves.vider();
      const cartesVisibles = cartes.group.visible;
      cartes.group.visible = false;
      renderer.render(scene, camera);
      if (!photo.texture || photo.texture.image.width !== taille.x || photo.texture.image.height !== taille.y) {
        photo.texture?.dispose(); photo.texture = new THREE.FramebufferTexture(taille.x, taille.y);
        plaque.material.uniforms.uPhoto.value = photo.texture;
      }
      renderer.copyFramebufferToTexture(photo.texture);
      cartes.group.visible = cartesVisibles;
      for (const o of scene.children) if (o.visible && !o.isLight && o !== cartes.group && o !== magic.group) { o.visible = false; photo.caches.push(o); }
      plaque.visible = true; photo.active = true;
    }
    renderer.render(scene, camera);
  }
  function chauffer(objets) {
    const visibles = objets.map(o => o.visible), coupes = [];
    objets.forEach(o => { o.visible = true; });
    const racine = objets[1] || objets[0];
    racine.traverse(o => { if (o.frustumCulled) { o.frustumCulled = false; coupes.push(o); } });
    renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1);
    renderer.render(scene, camera);
    renderer.setScissorTest(false);
    coupes.forEach(o => { o.frustumCulled = true; });
    objets.forEach((o, i) => { o.visible = visibles[i]; });
  }
  // Indice « cliquable » posé sur le feuillage : disparaît après le premier clic sur l'arbre
  // et pendant les cartes / la réduction. Le curseur devient une main au survol de l'arbre.
  const indice = document.createElement('div');
  indice.className = 'indice-arbre';
  indice.setAttribute('aria-hidden', 'true');
  indice.innerHTML = '<span class="indice-anneau"></span><svg viewBox="0 0 24 24"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-.5V4.5a1.5 1.5 0 0 1 3 0V10m0-1a1.5 1.5 0 0 1 3 0v5.5A6.5 6.5 0 0 1 11.5 21h-.6a6 6 0 0 1-4.6-2.2L3.6 15.4a1.6 1.6 0 0 1 2.3-2.2L9 15.5V11"/></svg><b>Clique</b>';
  container.appendChild(indice);
  // Invitation à défiler, en bas de l'écran : s'efface dès que la caméra a commencé à tourner.
  const inviteScroll = document.createElement('div');
  inviteScroll.className = 'indice-scroll';
  inviteScroll.setAttribute('aria-hidden', 'true');
  inviteScroll.innerHTML = '<b>Défile pour découvrir</b><span class="indice-souris"></span><i></i><i></i>';
  container.appendChild(inviteScroll);
  let inviteVisible = null;
  let arbreClique = false, indiceVisible = null, survolPrecedent = false;
  const pointIndice = new THREE.Vector3(), droite = new THREE.Vector3();
  const burstOriginal = magic.burst.bind(magic);
  magic.burst = (...args) => { arbreClique = true; return burstOriginal(...args); };

  const interactions = activerInteractions({
    container, renderer, camera, getModel: () => model, getTarget: () => magicOrigin.copy(target).add(new THREE.Vector3(0, floatingOffset, 0)), treeBase, magic
  });
  let previousFrame = 0;
  
  // Boucle appelée à chaque image : caméra, survol, effets, rendu.
  // Résolution automatique : on mesure par séries de 40 images et on descend directement au bon
  // niveau si l'ordinateur ne suit pas (au lieu de nombreux petits changements pendant le scroll).
  const durees = [];
  let attente = 20, paire = false, dernierScroll = 0, scrollVu = -1; // on ignore les premières images
  function ajusterResolution(elapsed) {
    if (!pret || elapsed <= 0 || elapsed > 200) return;
    if (attente > 0) { attente--; return; }
    durees.push(elapsed);
    if (durees.length < 40) return;
    const mediane = durees.sort((x, y) => x - y)[20]; durees.length = 0;
    if (mediane <= PERFORMANCE.imageCible || pixelRatio <= PERFORMANCE.pixelRatioMin) return;
    pixelRatio = Math.max(PERFORMANCE.pixelRatioMin, pixelRatio * Math.max(0.7, Math.sqrt(PERFORMANCE.imageCible / mediane)));
    renderer.setPixelRatio(pixelRatio); // redimensionne aussi l'image
    attente = 30;
  }
  const render = now => {
    reduit = avancee();
    // Scène réduite dans le titre : elle est toute petite, une image sur deux suffit.
    if (reduit >= 1 && (paire = !paire)) { reduction?.update(1); return; }
    // Page immobile depuis un moment : une image sur deux aussi (l'ordinateur se repose).
    if (window.scrollY !== scrollVu) { scrollVu = window.scrollY; dernierScroll = now; }
    const repos = pret && now - dernierScroll > 700 && !magic.group.visible;
    if (repos && reduit < 1 && (paire = !paire)) return;
    const elapsed = now - previousFrame;
    const dt = Math.min(elapsed / 1000 || 0, 0.04); previousFrame = now;
    if (reduit < 1 && !repos) ajusterResolution(elapsed);
    reduction?.update(reduit);
    const anime = !photo.active; // décor photographié : rien à animer
    if (anime) { floatingOffset = floating.update(dt); stones?.update(dt); }
    // Les petites îles (et leurs pierres) rétrécissent puis disparaissent quand les cartes arrivent.
    const hide = THREE.MathUtils.smootherstep(cardsState.progress, HIDE_ISLANDS.start, HIDE_ISLANDS.end) * (1 - retour());
    for (const island of surroundings.children) {
      if (island.userData.baseScale === undefined) continue;
      island.visible = hide < 0.999;
      island.scale.setScalar(island.userData.baseScale * Math.max(1 - hide, 0.001));
    }
    treeBase.y = baseY + floatingOffset;
    scene.updateMatrixWorld();
    updateCamera();
    const hovered = anime && interactions.verifierSurvol(now);
    if (hovered !== survolPrecedent) { container.style.cursor = hovered ? 'pointer' : ''; survolPrecedent = hovered; }
    const montrer = !!model && !arbreClique && cardsState.progress < 0.02 && reduit === 0;
    if (montrer !== indiceVisible) { indice.classList.toggle('visible', montrer); indiceVisible = montrer; }
    const inviter = pret && orbit.progress < 0.35 && cardsState.progress === 0 && reduit === 0;
    if (inviter !== inviteVisible) { inviteScroll.classList.toggle('visible', inviter); inviteVisible = inviter; }
    if (montrer) {
      droite.setFromMatrixColumn(camera.matrixWorld, 0);
      pointIndice.copy(target).addScaledVector(droite, tailleArbre.x * 0.3);
      pointIndice.y = target.y - tailleArbre.y / 2 + tailleArbre.y * 0.78 + floatingOffset;
      pointIndice.project(camera);
      indice.style.transform = `translate(${((pointIndice.x + 1) / 2 * container.clientWidth).toFixed(1)}px, ${((1 - pointIndice.y) / 2 * container.clientHeight).toFixed(1)}px)`;
    }
    magic.update(dt, camera);
    if (anime) {
      fallingLeaves.update(dt, now / 1000, hovered, camera, floatingOffset);
      ciel.update(dt); sanctuaire.update(dt); brouillard.update(dt);
    }
    // Spirale de cartes (avec leurs fonds animés).
    cartes.update(cardsState.progress, cameraAngle(), now / 1000, 1 - retour());
    dessiner();
  };
  renderer.setAnimationLoop(render);
  // Pause quand l'onglet est caché ou quand la page de l'arbre n'est plus à l'écran
  // (utile une fois intégrée dans un site avec d'autres pages).
  let inView = true;
  const visibility = () => {
    const run = !document.hidden && inView;
    if (run) previousFrame = performance.now();
    renderer.setAnimationLoop(run ? render : null);
  };
  document.addEventListener('visibilitychange', visibility);
  const viewObserver = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; visibility(); });
  viewObserver.observe(page);
  const contextLost = event => { event.preventDefault(); console.error('Connexion graphique interrompue : recharger la page.'); };
  renderer.domElement.addEventListener('webglcontextlost', contextLost);
  return () => {
    alive = false; rendreDecor(); photo.texture?.dispose(); indice.remove(); inviteScroll.remove(); motion.revert(); arreterEtapes(); observer.disconnect(); reduction?.dispose();
    interactions.dispose();
    magic.dispose();
    fallingLeaves.dispose();
    document.removeEventListener('visibilitychange', visibility);
    viewObserver.disconnect(); ciel.dispose(); cartes.dispose(); brouillard.dispose();
    renderer.domElement.removeEventListener('webglcontextlost', contextLost);
    renderer.setAnimationLoop(null); disposeTree(scene); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
  };
  
}

