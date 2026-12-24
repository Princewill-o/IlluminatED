import * as THREE from "three";

import { buildCharacter, npcLook } from "../../src/components/game/char3d";
import { createEmoteFx } from "../../src/components/game/world/emote-fx";
import { emoteById, emoteClip, emoteLength } from "../../src/game/core/emotes";

/** The page behind scripts/preview-emotes.mjs. */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
document.addEventListener("DOMContentLoaded", () => document.body.append(renderer.domElement));
const frame = async (id: string, times: number[], w: number, h: number, still: boolean) => {
  renderer.setSize(w * times.length, h); renderer.setScissorTest(true); renderer.setClearColor("#31558f", still ? 0 : 1);
  const emote = emoteById(id)!;
  for (const [i, t] of times.entries()) {
    const scene = new THREE.Scene(), fx = createEmoteFx();
    scene.add(new THREE.AmbientLight("#fff", 0.75), new THREE.HemisphereLight("#fff8ec", "#b8b5ab", 1.2)); const sun = new THREE.DirectionalLight("#fff5df", 1.8); sun.position.set(-3, 6, 6); scene.add(sun);
    if (!still) { const floor = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), new THREE.MeshBasicMaterial({ color: "#4673bb" })); floor.rotation.x = -Math.PI / 2; scene.add(floor); }
    const char = await buildCharacter(still ? { ...npcLook(3), held: "held-none", pet: "pet-none" } : { ...npcLook(id.length * 7 + 3), held: "held-none", pet: "pet-none" }, 1.22); scene.add(char.object, fx.root);
    const camera = new THREE.PerspectiveCamera(26, w / h, 0.1, 50); camera.position.set(1.1, 2.1, still ? 3.3 : 5.4); camera.lookAt(0, still ? 0.66 : 0.95, 0); camera.updateMatrixWorld();
    char.play("idle"); char.update(0.02, true); char.play(emoteClip(id));
    const fired = new Set<string>(), length = emoteLength(emote), stop = emote.loop && t < 0.5 ? t + length : t;
    for (let now = 0; now <= stop + 1e-6; now += 1 / 60) {
      char.update(1 / 60);
      const lap = emote.loop ? Math.floor(now / length) : 0;
      for (const [at, kind, height] of emote.fx) if (now >= at + lap * length && !fired.has(`${lap}:${at}:${kind}`)) { fired.add(`${lap}:${at}:${kind}`); if (!still || (kind !== "rays" && kind !== "firework")) fx.play(kind, 0, 0, 0, still ? Math.min(height ?? 1.3, 1.3) : height); }
      fx.update(1 / 60, camera);
    }
    renderer.setViewport(i * w, 0, w, h); renderer.setScissor(i * w, 0, w, h); renderer.render(scene, camera); fx.dispose(); char.dispose();
  }
  return renderer.domElement.toDataURL(still ? "image/webp" : "image/png", 0.86);
};
Object.assign(window, { frame, info: (id: string) => { const e = emoteById(id)!; return { length: emoteLength(e), still: e.still }; } });

/** A gait seen from the side and the front, eight moments of one stride, moving at a speed in tiles a second. */
Object.assign(window, { gait: async (speed: number, w: number, h: number) => {
  renderer.setSize(w * 8, h * 2); renderer.setScissorTest(true); renderer.setClearColor("#31558f", 1);
  const scene = new THREE.Scene(); scene.add(new THREE.AmbientLight("#fff", 0.75), new THREE.HemisphereLight("#fff8ec", "#b8b5ab", 1.2)); const sun = new THREE.DirectionalLight("#fff5df", 1.8); sun.position.set(-3, 6, 6); scene.add(sun);
  const floor = new THREE.GridHelper(8, 32, "#ffffff", "#6f95d0"); scene.add(floor);
  const char = await buildCharacter({ ...npcLook(3), held: "held-none", pet: "pet-none" }, 1.22); scene.add(char.object);
  char.play("walk"); for (let i = 0; i < 90; i++) char.update(1 / 60, false, { speed, turn: 0 });
  for (let i = 0; i < 8; i++) {
    for (let k = 0; k < 4; k++) { char.update(1 / 60, false, { speed, turn: 0 }); floor.position.z = (floor.position.z - speed / 60) % 0.25; }
    for (const [row, pos] of [[1, [5, 0.9, 0]], [0, [0.8, 1.6, 5]]] as [number, number[]][]) {
      const camera = new THREE.PerspectiveCamera(20, w / h, 0.1, 50); camera.position.set(pos[0], pos[1], pos[2]); camera.lookAt(0, 0.68, 0);
      renderer.setViewport(i * w, row * h, w, h); renderer.setScissor(i * w, row * h, w, h); renderer.render(scene, camera);
    }
  }
  return renderer.domElement.toDataURL("image/png");
} });

/** One character, posed, on a see-through background: for the app icon. */
Object.assign(window, { icon: async (look: Record<string, string>, id: string, t: number, size: number) => {
  renderer.setSize(size, size); renderer.setScissorTest(false); renderer.setViewport(0, 0, size, size); renderer.setClearColor("#000", 0);
  const scene = new THREE.Scene(); scene.add(new THREE.AmbientLight("#fff", 0.8), new THREE.HemisphereLight("#fff8ec", "#8fa4d8", 1.3)); const sun = new THREE.DirectionalLight("#fff5df", 2); sun.position.set(-3, 6, 6); scene.add(sun);
  const char = await buildCharacter({ ...npcLook(3), ...look } as ReturnType<typeof npcLook>, 1.22); scene.add(char.object);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50); camera.position.set(0.45, 1.05, 3.05); camera.lookAt(0, 0.83, 0);
  char.play(emoteClip(id)); for (let i = 0; i < t * 60; i++) char.update(1 / 60);
  renderer.render(scene, camera); return renderer.domElement.toDataURL("image/png");
} });
