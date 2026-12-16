import { mouvementReduit } from '../effets/mouvement.js';
import * as THREE from 'three';
import { CIEL } from '../config/reglages.js';

// Fond de la scène : nébuleuse violette avec fumée, voile bleuté, étoiles et lueur de coucher
// de soleil sur l'horizon. Pour la fluidité, elle est calculée UNE seule fois au chargement
// (rendu dans une cubemap utilisée comme fond), puis tourne très lentement.
// Plus une lueur magique au sol sous l'arbre (sans cercle ni étoile).

const noise3 = /* glsl */`
  float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise3(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  float fbm3(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < OCTAVES; i++) { v += a * noise3(p); p = p * 2.02 + 3.1; a *= 0.5; } return v; }
`;

export const cielFragment = /* glsl */`
  #define OCTAVES 5
  uniform float uTime;
  uniform vec3 uDeep, uMid, uSmoke, uBlue, uGlow, uSunset, uAurora1, uAurora2;
  uniform float uAuroraForce;
  varying vec3 vDir;
  ${noise3}
  // Ciel du soir violet (comme l'image aux dragons) : dégradé indigo → violet → rose à l'horizon,
  // longues traînées de nuages lumineux, pas d'étoiles. Sous l'horizon : reflet sombre, comme un lac.
  vec3 ciel(vec3 d) {
    float y = max(d.y, 0.0);
    float az = atan(d.x, d.z);
    vec3 col = mix(uMid, uDeep, smoothstep(0.02, 0.85, y));
    // lueur rose-violet sur l'horizon, plus forte dans une direction
    float side = pow(max(dot(normalize(d.xz + 1e-4), normalize(vec2(0.6, -0.8))), 0.0), 2.0);
    col += uGlow * exp(-pow(y / 0.22, 2.0)) * (0.35 + 0.4 * side);
    col += uSunset * exp(-pow(y / 0.06, 2.0)) * (0.25 + 0.75 * side);
    // traînées : bruit très étiré à l'horizontale, qui ondule
    vec3 q = vec3(d.x * 1.3, y * 7.5 + sin(az * 2.0) * 0.6, d.z * 1.3);
    float s1 = fbm3(q + vec3(3.0, 0.0, 1.0));
    float streak = pow(smoothstep(0.52, 0.85, s1), 2.0);
    float fine = pow(smoothstep(0.55, 0.9, fbm3(q * vec3(2.2, 2.6, 2.2) + 9.0)), 2.0);
    float zone = smoothstep(0.03, 0.15, y) * (1.0 - smoothstep(0.55, 0.9, y));
    vec3 streakCol = mix(uSmoke, uSunset, smoothstep(0.65, 0.95, s1) * 0.6);
    col += streakCol * (streak * 0.55 + fine * 0.35) * zone;
    // voile diffus plus haut
    col += uBlue * pow(fbm3(d * 2.0 + 20.0), 3.0) * 0.25 * smoothstep(0.2, 0.7, y);
    return col;
  }

  void main() {
    vec3 d = normalize(vDir);
    vec3 col;
    if (d.y >= 0.0) {
      col = ciel(d);
    } else {
      // reflet du ciel, assombri et légèrement brouillé (surface d'un lac)
      vec3 r = vec3(d.x, -d.y, d.z);
      float ripple = fbm3(vec3(d.x * 30.0, d.y * 120.0, d.z * 30.0)) - 0.5;
      r.y = max(r.y + ripple * 0.02, 0.0);
      col = ciel(r) * mix(0.38, 0.14, smoothstep(0.0, 0.4, -d.y));
    }
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

export const cielVertex = /* glsl */`
  varying vec3 vDir;
  void main() {
    vDir = position;
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww; // toujours tout au fond
  }
`;

export function couleursCiel() {
  return {
    uDeep: { value: new THREE.Color(CIEL.profond) },
    uMid: { value: new THREE.Color(CIEL.horizon) },
    uSmoke: { value: new THREE.Color(CIEL.fumee) },
    uBlue: { value: new THREE.Color(CIEL.voile) },
    uGlow: { value: new THREE.Color(CIEL.lueur) },
    uSunset: { value: new THREE.Color(CIEL.coucher) },
    uAurora1: { value: new THREE.Color(CIEL.aurore[0]) },
    uAurora2: { value: new THREE.Color(CIEL.aurore[1]) },
    uAuroraForce: { value: CIEL.auroreForce },
  };
}

// Lueur magique au sol : tourbillon lumineux, fort au centre, qui s'éteint vers le bord.
const solFragment = /* glsl */`
  #define OCTAVES 3
  uniform float uTime;
  uniform vec3 uGlow, uSmoke;
  uniform float uIntensity;
  varying vec2 vUv;
  ${noise3}
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p), a = atan(p.y, p.x);
    float swirl = fbm3(vec3(cos(a) * 2.0, sin(a) * 2.0, r * 3.0 - uTime * 0.25) + vec3(0.0, 0.0, a * 0.3));
    float strands = smoothstep(0.45, 0.8, fbm3(vec3(p * 3.0 + vec2(cos(uTime * 0.1), sin(uTime * 0.1)), uTime * 0.05)));
    float core = exp(-r * 7.0);
    float fall = pow(smoothstep(1.0, 0.0, r), 2.0);
    vec3 col = (mix(uSmoke, uGlow, 0.6) * (swirl * 0.5 + strands * 0.9) * fall * 0.45 + vec3(1.0, 0.93, 1.0) * core * 0.6) * uIntensity;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

export function creerCiel(scene, renderer) {
  const reduced = { matches: mouvementReduit() };
  const colors = couleursCiel();

  // Nébuleuse calculée une seule fois dans une cubemap (au lieu de chaque pixel à chaque image).
  const temp = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(100, 48, 24),
    new THREE.ShaderMaterial({
      vertexShader: cielVertex, fragmentShader: cielFragment,
      uniforms: { uTime: { value: 8 }, ...colors },
      side: THREE.BackSide, depthWrite: false,
    })
  );
  temp.add(dome);
  const target = new THREE.WebGLCubeRenderTarget(CIEL.resolution, { type: THREE.HalfFloatType, generateMipmaps: false });
  const cubeCamera = new THREE.CubeCamera(1, 200, target);
  cubeCamera.update(renderer, temp);
  dome.geometry.dispose(); dome.material.dispose();
  scene.background = target.texture;
  scene.backgroundIntensity = CIEL.intensite; // compense l'exposition de la scène

  const sol = new THREE.Mesh(
    new THREE.CircleGeometry(CIEL.solRayon, 96),
    new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: solFragment,
      uniforms: { uTime: { value: 0 }, uGlow: colors.uGlow, uSmoke: colors.uSmoke, uIntensity: { value: CIEL.solIntensite } },
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    })
  );
  sol.name = 'LueurDuSol';
  sol.userData.magicSurface = false;
  sol.rotation.x = -Math.PI / 2;
  sol.position.y = CIEL.solHauteur;
  scene.add(sol);

  let time = 0;
  return {
    update(dt) {
      if (!reduced.matches) time += dt;
      scene.backgroundRotation.y = time * 0.004; // dérive très lente des nuages
      sol.material.uniforms.uTime.value = time;
    },
    dispose() { target.dispose(); }
  };
}
