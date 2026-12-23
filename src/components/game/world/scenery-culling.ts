import * as THREE from "three";

/** Reusable curved-world view for static scenery and moving render-only bounds. */
export function curvedView() {
  const frustum = new THREE.Frustum(),
    matrix = new THREE.Matrix4(),
    bent = new THREE.Box3(),
    eye = new THREE.Vector3();
  const distanceToInterval = (at: number, min: number, max: number) =>
    at < min ? min - at : at > max ? at - max : 0;
  return {
    update(camera: THREE.Camera) {
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(matrix);
      eye.setFromMatrixPosition(camera.matrixWorld);
    },
    intersects(bounds: THREE.Box3, focus: { x: number; z: number }, padding = 0) {
      if (bounds.isEmpty()) return false;
      bent.copy(bounds);
      const nearX = distanceToInterval(focus.x, bent.min.x, bent.max.x),
        nearZ = distanceToInterval(focus.z, bent.min.z, bent.max.z);
      const farX = Math.max(
          Math.abs(bent.min.x - focus.x),
          Math.abs(bent.max.x - focus.x),
        ),
        farZ = Math.max(
          Math.abs(bent.min.z - focus.z),
          Math.abs(bent.max.z - focus.z),
        );
      bent.min.y -= farZ * farZ * 0.0055 + farX * farX * 0.0012;
      bent.max.y -= nearZ * nearZ * 0.0055 + nearX * nearX * 0.0012;
      // Past the brow of the hill: the ground curves away north of you, and whatever stays below
      // the line of sight that just grazes it cannot be seen.
      const ahead = focus.z - bent.max.z, back = eye.z - focus.z;
      if (eye.y > 3 && back > 0 && ahead > 0) {
        const brow = -back + Math.sqrt(back * back + eye.y / 0.0055);
        if (ahead > brow && bent.max.y + padding * 0.3 < eye.y - 0.011 * brow * (ahead + back)) return false;
      }
      bent.expandByScalar(padding);
      return frustum.intersectsBox(bent);
    },
  };
}

/** Conservative CPU culling accounts for the world bend that the GPU applies. */
export function sceneryCulling() {
  const entries = new Map<
    THREE.Object3D,
    { bounds: THREE.Box3; original: boolean }
  >();
  const view = curvedView();
  return {
    register(object: THREE.Object3D, bounds?: THREE.Box3) {
      const box = bounds?.clone() ?? new THREE.Box3().setFromObject(object);
      if (box.isEmpty()) return;
      const old = entries.get(object);
      entries.set(object, {
        bounds: box,
        original: old?.original ?? object.visible,
      });
    },
    forget(object: THREE.Object3D) {
      entries.delete(object);
    },
    update(
      camera: THREE.Camera,
      focus: { x: number; z: number },
      overview = false,
    ) {
      view.update(camera);
      for (const [object, entry] of entries) {
        if (!entry.original) continue;
        if (overview) {
          object.visible = true;
          continue;
        }
        // A small margin for movement between checks. Shadows of hidden buildings are looked after
        // by reveal(), so nothing extra has to be drawn for them here.
        object.visible = view.intersects(entry.bounds, focus, 2);
      }
    },
    /** For the shadow pass, which looks from the sun: show everything, then put it back. */
    reveal() {
      const changed: [THREE.Object3D, boolean, boolean][] = [];
      for (const [object, entry] of entries) {
        if (!entry.original) continue;
        changed.push([object, object.visible, object.frustumCulled]);
        object.visible = true;
        // The shadow world is flat, so three's own bounds test is right there.
        object.frustumCulled = true;
      }
      return () => {
        for (const [object, visible, culled] of changed) {
          object.visible = visible;
          object.frustumCulled = culled;
        }
      };
    },
    dispose() {
      for (const [object, entry] of entries) object.visible = entry.original;
      entries.clear();
    },
  };
}
