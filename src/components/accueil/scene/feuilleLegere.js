import * as THREE from 'three';

// Version allégée d'une feuille de l'arbre : 16 triangles au lieu de 64, même silhouette.
// L'arbre a plus de 7 000 feuilles : on passe d'environ 455 000 à 114 000 triangles par image.
const POSITIONS = [1.088,-0.996,0.186,0.997,1.001,-0.001,0.879,-0.879,-0.191,-0.889,-0.892,-0.176,-1.042,-0.875,0.09,-1.099,-1,0.188,1.088,-0.996,0.186,-1.099,-1,0.188,-1.272,-1,1.349,0.997,1.001,-0.001,0.024,0.04,-0.89,0.879,-0.879,-0.191,-0.986,0.994,0.002,-1.042,-0.875,0.09,-0.889,-0.892,-0.176,-0.986,0.994,0.002,-0.889,-0.892,-0.176,0.024,-0.046,-0.888,0.879,-0.879,-0.191,0.024,0.04,-0.89,0.024,-0.046,-0.888,-0.986,0.994,0.002,0.024,-0.046,-0.888,0.024,0.04,-0.89,0.879,-0.879,-0.191,-1.099,-1,0.188,1.088,-0.996,0.186,-0.889,-0.892,-0.176,-1.099,-1,0.188,0.879,-0.879,-0.191,1.328,-1,1.403,1.088,-0.996,0.186,-1.272,-1,1.349,-1.272,-1,1.349,-0.658,-1,2.876,1.328,-1,1.403,1.206,-1,2.181,-0.658,-1,2.876,0.314,-1,3.851,0.997,1.001,-0.001,-0.986,0.994,0.002,0.024,0.04,-0.89,1.328,-1,1.403,-0.658,-1,2.876,1.206,-1,2.181,-0.889,-0.892,-0.176,0.879,-0.879,-0.191,0.024,-0.046,-0.888];
const UVS = [0.201,0.439,0.189,0.407,0.18,0.372,0.366,0.199,0.411,0.21,0.427,0.217,0.201,0.439,0.427,0.217,0.601,0.343,0.189,0.407,0.187,0.204,0.18,0.372,0.398,0.205,0.411,0.21,0.366,0.199,0.398,0.205,0.366,0.199,0.186,0.206,0.18,0.372,0.187,0.204,0.186,0.206,0.398,0.205,0.186,0.206,0.187,0.204,0.18,0.372,0.427,0.217,0.201,0.439,0.366,0.199,0.427,0.217,0.18,0.372,0.32,0.619,0.201,0.439,0.601,0.343,0.601,0.343,0.744,0.62,0.32,0.619,0.433,0.713,0.744,0.62,0.77,0.871,0.189,0.407,0.398,0.205,0.187,0.204,0.32,0.619,0.744,0.62,0.433,0.713,0.366,0.199,0.18,0.372,0.186,0.206];

export function allegerFeuillage(feuillage) {
  // Feuilles mates : éclairage simple, avec la même texture et les mêmes couleurs.
  const ancien = feuillage.material;
  feuillage.material = new THREE.MeshLambertMaterial({
    name: ancien.name, map: ancien.map, color: ancien.color, side: ancien.side,
    emissive: ancien.emissive, emissiveMap: ancien.emissiveMap, emissiveIntensity: ancien.emissiveIntensity,
  });
  ancien.dispose();
  const index = feuillage.geometry.index;
  if (!index || index.count !== 192) return; // autre modèle (version mobile déjà légère) : ne rien changer
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(POSITIONS, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UVS, 2));
  g.computeVertexNormals();
  feuillage.geometry.dispose();
  feuillage.geometry = g;
  feuillage.computeBoundingBox(); feuillage.computeBoundingSphere();
}
