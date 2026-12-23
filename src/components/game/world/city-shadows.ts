import * as THREE from "three";

import { followSun } from "./scene-setup";

/**
 * The sun's shadow map, kept instead of redrawn. Buildings and trees don't move and neither does
 * the sun, so the map is only drawn again after you have walked a few tiles (or the scenery
 * changed). On the high tier it also refreshes every other frame, so people and cars get real
 * moving shadows; on the other tiers they stand on soft contact shadows, which cost one draw call.
 */
const STEP = 4;

export function sunShadows(renderer: THREE.WebGLRenderer, sun: THREE.DirectionalLight, live: boolean, reveal?: () => () => void) {
  const map = renderer.shadowMap;
  map.autoUpdate = false;
  map.needsUpdate = true;
  const anchor = new THREE.Vector3(Infinity, 0, 0), centre = new THREE.Vector3();
  let frame = 0, moving: () => THREE.Object3D[] = () => [], redraws = 0;
  const hidden: [THREE.Object3D, boolean][] = [];
  const draw = map.render;
  // Between three's own culling and the shadow pass: bring back scenery the main view has hidden
  // (you can see the shadow of a building you can't see) and leave out what the map shouldn't keep.
  map.render = (lights, scene, camera) => {
    if (!map.enabled || !map.needsUpdate) return;
    const restore = reveal?.();
    hidden.length = 0;
    if (!live) for (const o of moving()) { hidden.push([o, o.visible]); o.visible = false; }
    redraws++;
    draw.call(map, lights, scene, camera);
    for (const [o, on] of hidden) o.visible = on;
    restore?.();
  };
  return {
    get redraws() { return redraws; },
    /** People and vehicles: left out of the kept map. */
    setMoving(list: () => THREE.Object3D[]) { moving = list; },
    refresh() { map.needsUpdate = true; },
    update(focus: THREE.Vector3) {
      frame++;
      const far = Math.max(Math.abs(focus.x - anchor.x), Math.abs(focus.z - anchor.z)) > STEP;
      if (far) {
        anchor.copy(focus);
        // The camera looks north, so more of the box belongs ahead of you.
        followSun(sun, centre.set(focus.x, 0, focus.z - 7));
        map.needsUpdate = true;
      } else if (live && frame % 2 === 0) map.needsUpdate = true;
    },
    dispose() { map.render = draw; },
  };
}

/** Soft round shadows under people and vehicles, all in one draw call. */
export function contactPool(style: (m: THREE.Material) => void, limit = 160) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const fade = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
  fade.addColorStop(0, "rgba(30,34,66,.62)"); fade.addColorStop(0.55, "rgba(30,34,66,.4)"); fade.addColorStop(1, "rgba(30,34,66,0)");
  ctx.fillStyle = fade; ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const geometry = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  style(material);
  const mesh = new THREE.InstancedMesh(geometry, material, limit);
  mesh.name = "Contact shadows";
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.count = 0;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
  let n = 0;
  return {
    mesh,
    begin() { n = 0; },
    put(x: number, y: number, z: number, long: number, wide: number, turn = 0) {
      if (n >= limit) return;
      // Nudged away from the sun, so it reads as cast rather than painted on.
      mesh.setMatrixAt(n++, m.compose(p.set(x + long * 0.07, y, z - wide * 0.07), q.setFromAxisAngle(up, turn), s.set(long, 1, wide)));
    },
    end() { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; },
    dispose() { texture.dispose(); geometry.dispose(); material.dispose(); mesh.dispose(); },
  };
}
