import * as THREE from 'three';
import { ISLANDS } from '../config/reglages.js';

// Taille relative à la base de l'arbre ; positions dans la scène normalisée.


export function addSurroundingIslands(model, group) {
  // Le socle et Roche_Ile se superposent dans le GLB : ne copier que la roche et le sol.
  const parts = [];
  model.traverse(object => {
    if (object.isMesh && ['Roche_Ile', 'Sol_Terre'].includes(object.name)) parts.push(object);
  });
  if (parts.length !== 2) throw new Error('La roche et le sol du modèle sont nécessaires pour les petites îles.');
  const bounds = new THREE.Box3();
  parts.forEach(part => bounds.union(new THREE.Box3().setFromObject(part)));
  const center = bounds.getCenter(new THREE.Vector3());
  const origin = new THREE.Vector3(center.x, bounds.max.y, center.z);
  ISLANDS.forEach((config, index) => {
    const island = new THREE.Group();
    island.name = 'PetiteIle_' + (index + 1);
    for (const part of parts) {
      // Géométrie et matériaux partagés : mêmes formes/couleurs, sans recharger le GLB.
      const copy = new THREE.Mesh(part.geometry, part.material);
      copy.name = part.name;
      part.matrixWorld.decompose(copy.position, copy.quaternion, copy.scale);
      copy.position.sub(origin);
      island.add(copy);
    }
    const angle = THREE.MathUtils.degToRad(config.angle);
    island.position.set(Math.sin(angle) * config.radius, config.height, Math.cos(angle) * config.radius);
    island.rotation.y = angle + index * 0.37;
    island.scale.setScalar(config.scale);
    group.add(island);
  });
  group.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(group);
}
