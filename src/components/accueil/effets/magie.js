import { mouvementReduit } from './mouvement.js';
import * as THREE from 'three';
import { creerPetale } from './petale.js';

// Effet dans l'espace 3D : des feuilles montent en spirale et une onde éclaire les surfaces.
export function createMagicEnergy(scene) {

  // Ça crée un groupe Three.js qui contiendra tout l'effet magique.
  const group = new THREE.Group(); group.name = 'FeuillesMagiques'; scene.add(group);
  const reduced = { matches: mouvementReduit() };


  // Ce sont les informations générales de l'effet magique envoyées aux shaders. (cmb de temps, jusqu'ou va l'onde etc, l'endroit où commence la magie)
  const uniforms = {
    uMagicTime: { value: 0 }, uMagicPower: { value: 0 }, uMagicRadius: { value: 0 },
    uMagicOrigin: { value: new THREE.Vector3() },
    uMagicBlue: { value: new THREE.Color('#54cfff') },
    uMagicPink: { value: new THREE.Color('#f477d5') }
  };
  const patched = new Map();
  const background = scene.fog.color.clone(); // couleur de brume d'origine
  const atmosphere = new THREE.Color('#202b49');


  // Crée un canvas invisible de 128 x 128 pixels.
  // Il va servir à fabriquer une texture directement avec JavaScript.
  const textureCanvas = document.createElement('canvas');
  textureCanvas.width = textureCanvas.height = 128;

  // Récupère l'outil permettant de dessiner en 2D dans le canvas.
  const ctx = textureCanvas.getContext('2d');

  // Crée un dégradé circulaire partant du centre du canvas.
  // Il servira à créer un effet lumineux qui disparaît progressivement vers l'extérieur.
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  // Définit la transparence du blanc à différents endroits du dégradé.
  // Le centre est très visible puis devient progressivement transparent.
  gradient.addColorStop(0, 'rgba(255,255,255,0.55)');
  gradient.addColorStop(0.2, 'rgba(255,255,255,0.3)');
  gradient.addColorStop(0.55, 'rgba(255,255,255,0.09)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');

  // Utilise le dégradé pour remplir tout le canvas avec un rectangle de 128 x 128 pixels.
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 128, 128);

  // Transforme le canvas en texture utilisable dans Three.js.
  // Cette texture pourra donner un effet de halo lumineux à un objet 3D.
  const glowTexture = new THREE.CanvasTexture(textureCanvas);
  const petale = creerPetale(0.36); // vraies feuilles qui montent autour de l'arbre
  const orbs = [uniforms.uMagicBlue.value, uniforms.uMagicPink.value].map((color, index) => {
    const trail = Array.from({ length: 20 }, (_, i) => {
      const petal = new THREE.Mesh(petale.geometry, new THREE.MeshBasicMaterial({
        map: petale.texture, color: ['#f49ccb', '#d9609f', '#e87db6'][i % 3], transparent: true, opacity: 0,
        depthWrite: false, side: THREE.DoubleSide
      }));
      petal.scale.setScalar(0.7 + (i % 4) * 0.17);
      group.add(petal); return petal;
    });
    return { position: new THREE.Vector3(), trail, history: [], start: new THREE.Vector3(), index };
  });
  // Trois ondes successives, jusqu’à 12 unités, accompagnées de poussière lumineuse.
  const groundPulse = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 26),
    new THREE.ShaderMaterial({
      uniforms: { time: uniforms.uMagicTime, blue: uniforms.uMagicBlue, pink: uniforms.uMagicPink, reduced: { value: 0 } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec2 vPulseUv;
        void main() {
          vPulseUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vPulseUv;
        uniform float time, reduced;
        uniform vec3 blue, pink;
        void main() {
          vec2 p = (vPulseUv - 0.5) * 26.0;
          float d = length(p);
          float angle = atan(p.y, p.x);
          float waves = 0.0;
          for (int i = 0; i < 3; i++) {
            float delay = float(i) * 0.72;
            float elapsed = max(time - delay, 0.0);
            float t = clamp(elapsed / 5.2, 0.0, 1.0);
            float radius = mix(0.4 + 11.6 * (1.0 - pow(1.0 - t, 1.7)), 2.0, reduced);
            float band = exp(-pow((d - radius) / (0.22 + float(i) * 0.09), 2.0));
            float glow = exp(-pow((d - radius) / 0.9, 2.0));
            float life = smoothstep(0.0, 0.35, elapsed) * (1.0 - smoothstep(3.0, 6.0, elapsed));
            waves += (band * 0.52 + glow * 0.14) * life * (1.0 - float(i) * 0.18);
          }
          float fade = smoothstep(0.0, 0.4, time) * (1.0 - smoothstep(4.5, 7.5, time));
          float center = exp(-d * d * 0.075) * 0.20 * fade;
          float edge = 1.0 - smoothstep(11.5, 12.8, d);
          float mixColor = 0.5 + 0.5 * sin(d * 0.6 - time * 0.7 + angle * 0.4);
          vec3 color = mix(blue, pink, mixColor);
          gl_FragColor = vec4(color, min(waves + center, 0.8) * edge);

        }
      `
    })
  );
  groundPulse.name = 'GrandHaloMagique';
  groundPulse.rotation.x = -Math.PI / 2;
  groundPulse.position.y = -0.025;
  group.add(groundPulse);
  // Une seule géométrie pour 150 étincelles : coût de rendu limité.
  const sparkCount = 150;
  const sparkGeometry = new THREE.BufferGeometry();
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkColors = new Float32Array(sparkCount * 3);
  const seeds = Array.from({ length: sparkCount }, (_, i) => {
    const color = uniforms.uMagicBlue.value.clone().lerp(uniforms.uMagicPink.value, (i % 11) / 10);
    color.toArray(sparkColors, i * 3);
    return { angle: i * 2.399963, speed: 0.75 + (i % 13) * 0.11, lift: 0.2 + (i % 7) * 0.12 };
  });
  sparkGeometry.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3).setUsage(THREE.DynamicDrawUsage));
  sparkGeometry.setAttribute('color', new THREE.BufferAttribute(sparkColors, 3));
  const sparks = new THREE.Points(sparkGeometry, new THREE.PointsMaterial({
    size: 0.17, map: glowTexture, vertexColors: true, transparent: true,
    opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  }));
  sparks.frustumCulled = false;
  group.add(sparks);
  group.visible = false;
  let age = 99, active = false, reducedRun = false;
  const travel = new THREE.Vector3();
  function attachSurfaces() {
    scene.traverse(object => {
      if (object.userData.magicSurface === false) return;
      for (const material of [].concat(object.material || [])) {
        if (!(material.isMeshStandardMaterial || material.isMeshLambertMaterial) || patched.has(material)) continue;
        patched.set(material, { compile: material.onBeforeCompile, key: material.customProgramCacheKey });
        const original = material.onBeforeCompile;
        material.onBeforeCompile = (shader, renderer) => {
          original.call(material, shader, renderer);
          Object.assign(shader.uniforms, uniforms);
          shader.vertexShader = 'varying vec3 vMagicWorld;\n' + shader.vertexShader;
          shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `
            #include <project_vertex>
            vec4 magicLocal = vec4(transformed, 1.0);
            #ifdef USE_INSTANCING
              magicLocal = instanceMatrix * magicLocal;
            #endif
            vMagicWorld = (modelMatrix * magicLocal).xyz;
          `);
          shader.fragmentShader = `
            varying vec3 vMagicWorld;
            uniform float uMagicTime, uMagicPower, uMagicRadius;
            uniform vec3 uMagicOrigin, uMagicBlue, uMagicPink;
          ` + shader.fragmentShader;
          shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `
            #include <emissivemap_fragment>
            // Calcul seulement quand la magie est active (sinon coût inutile sur chaque pixel).
            if (uMagicPower > 0.0001) {
            float magicDistance = distance(vMagicWorld, uMagicOrigin);
            float wave = exp(-pow((magicDistance - uMagicRadius) * 0.85, 2.0));
            float wake = exp(-max(uMagicRadius - magicDistance, 0.0) * 0.2)
              * (1.0 - smoothstep(uMagicRadius, uMagicRadius + 1.4, magicDistance));
            vec3 mp = vMagicWorld * 2.3;
            float field = sin(mp.x + sin(mp.z * 1.7 + uMagicTime * 0.65))
              + sin(mp.y * 1.6 + cos(mp.x * 1.2 - uMagicTime * 0.45));
            float threads = pow(max(0.0, 1.0 - abs(field)), 18.0);
            vec3 magicColor = mix(uMagicBlue, uMagicPink, 0.5 + 0.5 * sin(magicDistance * 0.8 - uMagicTime));
            totalEmissiveRadiance += magicColor * uMagicPower
              * (wave * 0.8 + threads * (wave * 2.5 + wake * 1.4));
            }
          `);
        };
        material.customProgramCacheKey = () => 'magic-surface-wave-v2';
        material.needsUpdate = true;
      }
    });
  }
  return {
    group, attachSurfaces,
    burst(origin, base) {
      age = 0; active = true; reducedRun = reduced.matches;
      uniforms.uMagicOrigin.value.copy(base);
      groundPulse.position.set(base.x, -0.025, base.z);
      groundPulse.material.uniforms.reduced.value = reducedRun ? 1 : 0;
      orbs[0].start.copy(origin); orbs[1].start.copy(base);
      orbs.forEach(({ history, trail }) => { history.length = 0; trail.forEach(sprite => { sprite.material.opacity = 0; }); });
      group.visible = true;
    },
    update(dt, camera) {
      if (!active) return;
      age += dt;
      const duration = reducedRun ? 2.5 : 7.5;
      const power = Math.min(age / 0.55, 1) * Math.min(Math.max((duration - age) / 2, 0), 1);
      uniforms.uMagicTime.value = age; uniforms.uMagicPower.value = power;
      uniforms.uMagicRadius.value = reducedRun ? 1.8 : age * 2.8;
      sparks.material.opacity = reducedRun ? 0 : power * 0.85;
      for (let i = 0; i < sparkCount; i++) {
        const seed = seeds[i];
        const distance = 0.8 + age * seed.speed;
        const angle = seed.angle + age * 0.12;
        sparkPositions[i * 3] = uniforms.uMagicOrigin.value.x + Math.cos(angle) * distance;
        sparkPositions[i * 3 + 1] = 0.08 + Math.sin(Math.min(age / 7.5, 1) * Math.PI) * seed.lift + age * 0.09;
        sparkPositions[i * 3 + 2] = uniforms.uMagicOrigin.value.z + Math.sin(angle) * distance;
      }
      sparkGeometry.attributes.position.needsUpdate = true;
      // Teinter la brume sans créer de rectangle de fond sur mobile.
      scene.fog.color.copy(background).lerp(atmosphere, power * 0.55);
      for (const item of orbs) {
        const side = item.index === 0 ? 1 : -1;
        const t = age * (item.index === 0 ? 0.9 : 0.72);
        const reach = Math.min(age / 1.8, 1) * 3.8;
        item.position.copy(item.start);
        if (!reducedRun) item.position.add(travel.set(
          side * Math.sin(t) * reach,
          Math.sin(age * 0.7) * 0.7 + Math.max(age - 3.8, 0) * 2.4,
          Math.cos(t) * reach
        ));

        item.history.unshift(item.position.clone());
        if (item.history.length > 96) item.history.pop();
        item.trail.forEach((petal, i) => {
          const position = item.history[Math.min(i * 4, item.history.length - 1)];
          petal.position.copy(position);
          const flutter = age * 2.4 + i * 1.7;
          petal.position.x += Math.sin(flutter) * (0.2 + i * 0.022);
          petal.position.y += -i * 0.025 + Math.sin(i * 2.4) * 0.22;
          petal.position.z += Math.cos(flutter * 0.8) * (0.2 + i * 0.015);
          petal.quaternion.copy(camera.quaternion);
          petal.rotateZ(flutter * 0.6); petal.rotateY(Math.sin(flutter) * 1.1);
          petal.material.opacity = reducedRun ? 0 : power * (1 - i / 22) * 0.85;
        });
      }
      if (age >= duration) {
        active = false; group.visible = false; uniforms.uMagicPower.value = 0;
        scene.fog.color.copy(background);
      }
    },
    dispose() {
      patched.forEach((original, material) => {
        material.onBeforeCompile = original.compile; material.customProgramCacheKey = original.key;
        material.needsUpdate = true;
      });
      group.traverse(object => { if (object.material) object.material.dispose(); });
      groundPulse.geometry.dispose();
      sparkGeometry.dispose();
      petale.geometry.dispose(); petale.texture.dispose(); glowTexture.dispose(); scene.remove(group);
      scene.fog.color.copy(background);
    }
  };
}


