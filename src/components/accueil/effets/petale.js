import * as THREE from 'three';

// Vraie feuille (au lieu d'un losange) pour les effets de l'arbre : contour dentelé, pointe, petite tige,
// nervures et nuances peintes dans une texture, sur une surface légèrement courbée.
// Une seule texture et une seule géométrie, partagées par toutes les feuilles d'un effet.
export function creerPetale(longueur = 0.34) {
  const L = 128, H = 224, c = document.createElement('canvas'); c.width = L; c.height = H;
  const x = c.getContext('2d'), m = L / 2, haut = 8, bas = 186;
  // demi-largeur de la feuille selon la hauteur (t = 0 à la pointe, 1 à la tige), avec de petites dents
  const demi = t => Math.sin(Math.PI * Math.pow(t, 0.72)) * 50 * (1 - 0.07 * ((t * 13) % 1));
  const contour = () => {
    x.beginPath(); x.moveTo(m, haut);
    for (let i = 1; i <= 80; i++) x.lineTo(m + demi(i / 80), haut + (bas - haut) * i / 80);
    for (let i = 80; i >= 0; i--) x.lineTo(m - demi(i / 80), haut + (bas - haut) * i / 80);
    x.closePath();
  };
  // Les gris clairs seront multipliés par la couleur de l'arbre.
  x.strokeStyle = '#9a8a90'; x.lineWidth = 5; x.lineCap = 'round';
  x.beginPath(); x.moveTo(m, bas - 6); x.quadraticCurveTo(m + 3, bas + 16, m + 10, H - 6); x.stroke(); // tige
  const g = x.createLinearGradient(0, haut, 0, bas);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#e2dade'); g.addColorStop(1, '#b3a4ac');
  contour(); x.fillStyle = g; x.fill();
  x.save(); contour(); x.clip();
  x.fillStyle = 'rgba(40,0,30,.17)'; x.fillRect(0, 0, m, H); // une moitié plus sombre : pli central
  x.strokeStyle = 'rgba(70,10,50,.34)'; x.lineWidth = 2.2;
  for (let i = 1; i < 8; i++) { // nervures
    const y = haut + (bas - haut) * (0.16 + i * 0.105);
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(m, y); x.quadraticCurveTo(m + s * 22, y - 10, m + s * 50, y - 32); x.stroke(); }
  }
  x.restore();
  x.strokeStyle = 'rgba(255,240,248,.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(m, haut + 12); x.lineTo(m, bas); x.stroke();
  const texture = new THREE.CanvasTexture(c); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4;

  // Surface courbée : pliée le long de la nervure et recourbée vers la pointe.
  const geometry = new THREE.PlaneGeometry(longueur * L / H, longueur, 2, 4), p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / (longueur * L / H / 2), v = p.getY(i) / (longueur / 2);
    p.setZ(i, longueur * (0.1 * Math.abs(u) - 0.13 * v * v));
  }
  return { geometry, texture };
}
