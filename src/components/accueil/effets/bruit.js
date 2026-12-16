import * as THREE from 'three';

// Bruit « nuage » calculé UNE fois au chargement et partagé par le brouillard et le fond des cartes.
// Lire une texture coûte beaucoup moins cher que recalculer ce bruit pour chaque pixel à chaque image.
// La texture se répète sans couture ; une répétition couvre 8 unités de bruit.
let texture = null, utilisateurs = 0;

export function prendreBruit() {
  utilisateurs++;
  if (texture) return texture;
  const T = 256, data = new Uint8Array(T * T), total = new Float32Array(T * T);
  let graine = 7;
  const alea = () => ((graine = (graine * 16807) % 2147483647) - 1) / 2147483646;
  for (let octave = 0, cases = 8, force = 0.5; octave < 4; octave++, cases *= 2, force *= 0.5) {
    const g = Float32Array.from({ length: cases * cases }, alea), pas = cases / T;
    for (let y = 0; y < T; y++) {
      const gy = y * pas, iy = Math.floor(gy), fy = gy - iy, v = fy * fy * (3 - 2 * fy);
      const l0 = iy * cases, l1 = ((iy + 1) % cases) * cases;
      for (let x = 0; x < T; x++) {
        const gx = x * pas, ix = Math.floor(gx), fx = gx - ix, u = fx * fx * (3 - 2 * fx), jx = (ix + 1) % cases;
        const haut = g[l0 + ix] + (g[l0 + jx] - g[l0 + ix]) * u, bas = g[l1 + ix] + (g[l1 + jx] - g[l1 + ix]) * u;
        total[y * T + x] += force * (haut + (bas - haut) * v);
      }
    }
  }
  for (let i = 0; i < data.length; i++) data[i] = total[i] * 255;
  texture = new THREE.DataTexture(data, T, T, THREE.RedFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter; texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true; texture.unpackAlignment = 1; texture.needsUpdate = true;
  return texture;
}

export function rendreBruit() {
  if (--utilisateurs > 0 || !texture) return;
  texture.dispose(); texture = null; utilisateurs = 0;
}
