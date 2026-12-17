import { mouvementReduit } from './mouvement.js';
import * as THREE from 'three';
import { creerPetale } from './petale.js';

export function createFallingLeaves(scene) {
  const { geometry, texture: image } = creerPetale(0.34);
  const leaves = Array.from({ length: 36 }, () => {
    const material = new THREE.MeshBasicMaterial({ map: image, color: '#b54a8c', side: THREE.DoubleSide, transparent: true, depthWrite: false });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.visible = false; scene.add(mesh);
    return { mesh, age: 99, life: 3, phase: 0, speed: 0 };
  });
  const canopy = new THREE.Box3();
  let ready = false, nextEmission = 0;
  const reduced = { matches: mouvementReduit() };
  return {
    configure(foliage) {
      canopy.setFromObject(foliage);
      // Reprendre le rose de la texture des feuilles, en ignorant le fond sombre.
      const texture = foliage.material.map;
      let color = '#b54a8c';
      try {
        const sample = document.createElement('canvas'); sample.width = sample.height = 32;
        const ctx = sample.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(texture.image, 0, 0, 32, 32);
        const data = ctx.getImageData(0, 0, 32, 32).data;
        let r = 0, g = 0, b = 0, count = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] > 128 && data[i] > 60 && data[i] > data[i + 1] * 1.3 && data[i + 2] > data[i + 1] * 1.1) {
            r += data[i]; g += data[i + 1]; b += data[i + 2]; count++;
          }
        }
        if (count) color = 'rgb(' + Math.round(r/count) + ',' + Math.round(g/count) + ',' + Math.round(b/count) + ')';
      } catch { /* Teinte de secours si la texture ne peut pas être lue. */ }
      leaves.forEach(leaf => leaf.mesh.material.color.set(color));
      ready = true;
    },
    update(dt, time, hovered, camera, floatingOffset = 0) {
      if (ready && hovered && !reduced.matches && time >= nextEmission) {
        nextEmission = time + 0.65;
        for (let i = 0; i < 3; i++) {
          const leaf = leaves.find(item => !item.mesh.visible);
          if (!leaf) break;
          leaf.mesh.position.set(
            THREE.MathUtils.lerp(canopy.min.x, canopy.max.x, 0.15 + Math.random() * 0.7),
            THREE.MathUtils.lerp(canopy.min.y, canopy.max.y, 0.12 + Math.random() * 0.45) + floatingOffset,
            THREE.MathUtils.lerp(canopy.min.z, canopy.max.z, 0.15 + Math.random() * 0.7)
          );
          leaf.mesh.visible = true; leaf.age = 0; leaf.life = 3.2 + Math.random();
          leaf.phase = Math.random() * Math.PI * 2; leaf.speed = 0.7 + Math.random() * 0.5;
          leaf.mesh.scale.setScalar(0.7 + Math.random() * 0.65);
        }
      }
      for (const leaf of leaves) {
        if (!leaf.mesh.visible) continue;
        leaf.age += dt;
        if (leaf.age >= leaf.life) { leaf.mesh.visible = false; continue; }
        leaf.mesh.position.y -= dt * leaf.speed;
        leaf.mesh.position.x += Math.sin(leaf.age * 3 + leaf.phase) * dt * 0.32;
        leaf.mesh.position.z += Math.cos(leaf.age * 2 + leaf.phase) * dt * 0.18;
        leaf.mesh.quaternion.copy(camera.quaternion);
        leaf.mesh.rotateZ(leaf.phase + Math.sin(leaf.age * 3 + leaf.phase) * 0.7);
        leaf.mesh.rotateY(Math.sin(leaf.age * 4 + leaf.phase) * 1.1);
        leaf.mesh.material.opacity = Math.min(leaf.age * 5, 1) * Math.min((leaf.life - leaf.age) / 0.8, 1);
      }
    },
    // Enlève tout de suite les feuilles en train de tomber.
    vider() { for (const leaf of leaves) leaf.mesh.visible = false; },
    dispose() {
      for (const leaf of leaves) { scene.remove(leaf.mesh); leaf.mesh.material.dispose(); }
      geometry.dispose(); image.dispose();
    }
  };
}

