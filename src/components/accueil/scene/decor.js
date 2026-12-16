import * as THREE from 'three';

// Éclairages accordés au fond violet. Le sol est remplacé par la lueur magique (voir ciel.js).
export function ajouterDecor(scene) {
  scene.add(new THREE.HemisphereLight('#efe4ff', '#4a3570', 2.8));
  const sun = new THREE.DirectionalLight('#fff0e0', 3.4);
  sun.position.set(8, 12, 6); scene.add(sun);
  // Contre-jour lilas/bleu : détache les îles et l'arbre du fond.
  const rim = new THREE.DirectionalLight('#b9c8ff', 2.6);
  rim.position.set(-8, 6, -6); scene.add(rim);
  const under = new THREE.DirectionalLight('#c58cff', 1.2);
  under.position.set(0, -6, 2); scene.add(under);
}
