import * as THREE from 'three';

// Raycasting : lancer un rayon depuis la souris pour savoir si elle touche l'arbre.
// getModel/getTarget lisent les valeurs actuelles après le chargement asynchrone du GLB.
export function activerInteractions({ container, renderer, camera, getModel, getTarget, treeBase, magic }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerStart = null;
  let hoverPointer = null, hovered = false, lastHoverCheck = 0;
  const ignoreTarget = event => event.target.closest('a, button, input');
  const onPointerDown = event => {
    if (event.isPrimary && event.button === 0 && !ignoreTarget(event)) {
      pointerStart = { x: event.clientX, y: event.clientY };
    } else pointerStart = null;
  };
  const onPointerUp = event => {
    const model = getModel();
    const start = pointerStart; pointerStart = null;
    if (!start || !model || ignoreTarget(event) || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObject(model, true)[0];
    if (hit) magic.burst(hit.point, treeBase);
  };
  const onPointerCancel = () => { pointerStart = null; hoverPointer = null; hovered = false; };
  const onPointerMove = event => {
    hoverPointer = event.pointerType === 'mouse' && !ignoreTarget(event)
      ? { x: event.clientX, y: event.clientY } : null;
    if (!hoverPointer) hovered = false;
  };
  const clearHover = () => { hoverPointer = null; hovered = false; };
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('blur', clearHover);
  document.addEventListener('pointerleave', clearHover);
  const keyboardMagic = event => {
    const model = getModel();
    const target = getTarget();
    if (event.key === 'Enter' && model) magic.burst(target, treeBase);
  };
  container.addEventListener('keydown', keyboardMagic);
  window.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerCancel);
  
  
  // Survol : tester les 7 000 feuilles une par une est très lent (à-coups à chaque test).
  // On teste plutôt une sphère qui englobe le feuillage, puis le tronc et les racines seuls.
  let foliage = null, solids = null;
  const sphere = new THREE.Sphere();
  function preparer(model) {
    solids = [];
    model.traverse(object => {
      if (object.isInstancedMesh) foliage = object;
      else if (object.isMesh) solids.push(object);
    });
  }

  return {
    verifierSurvol(now) {
      const model = getModel();
      if (model && hoverPointer && now - lastHoverCheck > 220) {
        lastHoverCheck = now;
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.set((hoverPointer.x - rect.left) / rect.width * 2 - 1, -(hoverPointer.y - rect.top) / rect.height * 2 + 1);
        camera.updateMatrixWorld();
        raycaster.setFromCamera(pointer, camera);
        if (!solids) preparer(model);
        let hit = false;
        if (foliage) {
          if (!foliage.boundingSphere) foliage.computeBoundingSphere();
          sphere.copy(foliage.boundingSphere).applyMatrix4(foliage.matrixWorld);
          sphere.radius *= 0.9;
          hit = raycaster.ray.intersectsSphere(sphere);
        }
        hovered = hit || raycaster.intersectObjects(solids, false).length > 0;
      }
    
      return hovered;
    },
    dispose() {
      container.removeEventListener('keydown', keyboardMagic);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', clearHover);
      document.removeEventListener('pointerleave', clearHover);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    }
  };
}
