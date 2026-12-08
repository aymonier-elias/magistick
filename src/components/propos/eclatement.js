// Vue éclatée commune au sceptre codé et au futur modèle Blender.
// Chaque partie s'écarte le long de l'axe du sceptre (Y local) quand eclatement → 1.

import * as THREE from "three";


// Décalage vertical de chaque partie en vue éclatée (unités de la scène)
export const DECALAGES = {
    bois: -0.55,
    metal: 0.3,
    cristal: 1.05,
};

// parties : { bois, metal, cristal } (refs de groupes three.js)
export function appliquerEclatement(parties, eclatement, temps) {
    const e = eclatement ?? 0;
    if (parties.bois.current) parties.bois.current.position.y = DECALAGES.bois * e;
    if (parties.metal.current) {
        parties.metal.current.position.y = DECALAGES.metal * e;
        parties.metal.current.rotation.y = e * 0.6;
    }
    if (parties.cristal.current) {
        parties.cristal.current.position.y = DECALAGES.cristal * e;
        // Le cristal libéré tourne doucement sur lui-même
        parties.cristal.current.rotation.y = THREE.MathUtils.lerp(0, temps * 0.8, e);
    }
}
