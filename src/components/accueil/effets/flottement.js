import { mouvementReduit } from './mouvement.js';
import { FLOATING } from '../config/reglages.js';

// On anime le groupe complet : le tronc, le feuillage et la base restent solidaires.
// Les positions de départ sont mémorisées pour éviter toute dérive au fil des images.
export function creerFlottement() {
  const reduced = { matches: mouvementReduit() };
  let central = null, startY = 0, elapsed = 0;
  let islands = [];

  return {
    configurer(centralIsland, surroundingIslands) {
      central = centralIsland;
      startY = central.position.y;
      islands = surroundingIslands.children.map((object, index) => ({
        object, startY: object.position.y, phase: index * 1.1,
        speed: FLOATING.speed * (0.85 + index * 0.06),
        amplitude: FLOATING.islandAmplitude + (index % 3) * 0.025,
      }));
      elapsed = 0;
    },
    update(dt) {
      if (!central) return 0;
      if (!reduced.matches) elapsed += dt;
      const offset = reduced.matches ? 0 : FLOATING.treeAmplitude * (1 - Math.cos(elapsed * FLOATING.speed));
      central.position.y = startY + offset;
      for (const island of islands) {
        island.object.position.y = island.startY + (reduced.matches ? 0 :
          island.amplitude * (Math.sin(elapsed * island.speed + island.phase) - Math.sin(island.phase)));
      }
      return offset;
    }
  };
}

