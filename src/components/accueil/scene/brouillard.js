import { mouvementReduit } from '../effets/mouvement.js';
import * as THREE from 'three';
import { BROUILLARD } from '../config/reglages.js';
import { prendreBruit, rendreBruit } from '../effets/bruit.js';

// Fond derrière l'arcade : uniquement du brouillard qui dérive lentement (aucun bâtiment).
// Un seul dôme opaque, dessiné après le décor : seuls les pixels encore vides sont calculés.
export function ajouterBrouillard(scene) {
  const reduced = { matches: mouvementReduit() };
  const couleur = c => ({ value: new THREE.Color(c) });
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uBruit: { value: prendreBruit() }, uTemps: { value: 0 }, uForce: { value: BROUILLARD.intensite },
      uBas: couleur(BROUILLARD.bas), uMilieu: couleur(BROUILLARD.milieu), uHaut: couleur(BROUILLARD.haut), uLueur: couleur(BROUILLARD.lueur),
    },
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() {
        vDir = position;
        // le dôme suit la caméra et reste toujours tout au fond
        gl_Position = (projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0)).xyww;
      }
    `,
    fragmentShader: /* glsl */`
      uniform sampler2D uBruit;
      uniform float uTemps, uForce;
      uniform vec3 uBas, uMilieu, uHaut, uLueur;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float y = d.y, az = atan(d.x, d.z) / 6.2831853; // un tour complet = répétitions entières : pas de couture
        vec2 large = vec2(az * 2.0 + uTemps * 0.0016, y * 1.1 - uTemps * 0.0008);
        float a = textureGrad(uBruit, large, vec2(0.002, 0.0), vec2(0.0, 0.002)).r;
        float b = textureGrad(uBruit, vec2(az * 4.0 - uTemps * 0.0028, y * 2.6) + a * 0.22, vec2(0.003, 0.0), vec2(0.0, 0.003)).r;
        float nappe = smoothstep(0.2, 0.8, a * 0.6 + b * 0.4);
        float h = y + (nappe - 0.5) * 0.16;
        vec3 col = mix(uBas, uMilieu, smoothstep(-0.28, 0.04, h));
        col = mix(col, uHaut, smoothstep(0.08, 0.75, h));
        float bande = exp(-pow((y - 0.06) / 0.24, 2.0));
        col += uLueur * bande * (0.3 + 0.6 * nappe * nappe);
        col *= 0.82 + 0.36 * nappe;
        // grain invisible : évite les bandes de couleur dans le dégradé
        col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.004;
        gl_FragColor = vec4(max(col, 0.0) * uForce, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    side: THREE.BackSide, depthWrite: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), material);
  dome.name = 'Brouillard'; dome.frustumCulled = false; dome.renderOrder = 5; // après les objets opaques
  dome.matrixAutoUpdate = false;
  scene.add(dome);
  return {
    update(dt) { if (!reduced.matches) material.uniforms.uTemps.value += dt; },
    dispose: rendreBruit,
  };
}
