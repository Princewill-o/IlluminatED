"use client";

import * as THREE from "three";

import { buildCharacter } from "./char3d";

import { type Avatar, cosmeticById, look, type Slot } from "@/game/core/cosmetics";

/**
 * Pictures for the inventory squares, taken of the real 3D pieces on a plain mannequin. One small
 * renderer makes them one at a time while the page is idle, and each picture is kept for the visit.
 */
const SIZE = 144;
type Frame = { y: number; z: number; look: number; turn: number };
/** y: middle of the picture, z: how far back, look: tilt target, turn: which way they face. */
const FRAMES: Partial<Record<Slot, Frame>> = {
  hair: { y: 0.98, z: 2.15, look: 0.9, turn: 0.55 }, hat: { y: 1.08, z: 2.35, look: 0.99, turn: 0.45 }, face: { y: 0.92, z: 1.75, look: 0.88, turn: 0.35 },
  eyes: { y: 0.89, z: 1.3, look: 0.88, turn: 0.08 }, brows: { y: 0.92, z: 1.3, look: 0.91, turn: 0.08 }, mouth: { y: 0.8, z: 1.25, look: 0.79, turn: 0.08 }, extras: { y: 0.86, z: 1.65, look: 0.83, turn: 0.2 },
  top: { y: 0.58, z: 1.22, look: 0.455, turn: 0.35 }, bottom: { y: 0.36, z: 1.05, look: 0.175, turn: 0.4 }, shoes: { y: 0.3, z: 0.78, look: 0.055, turn: 0.75 },
  cape: { y: 0.6, z: 1.85, look: 0.45, turn: 2.7 }, held: { y: 0.55, z: 1.35, look: 0.42, turn: 0.35 }, pet: { y: 0.55, z: 1.7, look: 0.22, turn: 0.2 }, body: { y: 0.72, z: 3, look: 0.58, turn: 0.4 },
};
/** What the mannequin wears so that only the item in question stands out. */
const PLAIN: Partial<Avatar> = { skin: "skin-3", hair: "hair-bald", brows: "brows-none", top: "top-tee", topColor: "topcol-grey", bottom: "bottom-shorts", bottomColor: "botcol-grey", shoes: "shoes-trainers", hat: "hat-none", face: "face-none", held: "held-none", pet: "pet-none", brand: "brand-none", cape: "cape-none", extras: "extras-none" };

const done = new Map<string, string>(), waiting = new Map<string, ((url: string) => void)[]>();
let stage: { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera } | null = null, busy = false, retire: ReturnType<typeof setTimeout> | undefined;

function open() {
  if (stage) return stage;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(SIZE, SIZE, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 0.1, 20);
  scene.add(new THREE.HemisphereLight("#ffffff", "#b9c2d6", 2));
  const key = new THREE.DirectionalLight("#fff4e4", 2.2); key.position.set(2.2, 4, 4.5); scene.add(key);
  return stage = { renderer, scene, camera };
}
function close() {
  if (!stage) return;
  stage.renderer.dispose(); stage.renderer.debug.checkShaderErrors = false; stage.renderer.forceContextLoss(); stage = null;
}

async function draw(id: string): Promise<string> {
  const item = cosmeticById(id)!;
  const { renderer, scene, camera } = open(), frame = FRAMES[item.slot] ?? FRAMES.body!;
  const hairless = item.slot === "hat" || item.slot === "hair" ? {} : { hair: "hair-buzz" };
  const person = await buildCharacter(look({ ...PLAIN, ...hairless, ...(item.slot === "hair" ? { hairColor: "haircol-brown" } : {}), ...(item.slot === "top" ? { topColor: "topcol-auto" } : {}), ...(item.slot === "bottom" ? { bottomColor: "botcol-auto" } : {}), ...(item.slot === "brows" ? { hairColor: "haircol-black" } : {}), [item.slot]: id }), 1.2);
  person.play("idle"); person.update(0.2, true);
  person.object.rotation.y = frame.turn;
  scene.add(person.object);
  camera.position.set(0, frame.y, frame.z); camera.lookAt(item.slot === "held" ? -0.2 : item.slot === "pet" ? 0.3 : 0, frame.look, 0);
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL("image/webp", 0.86);
  person.dispose();
  return url;
}

async function work() {
  if (busy) return;
  busy = true; clearTimeout(retire);
  while (waiting.size) {
    const [id, listeners] = waiting.entries().next().value as [string, ((url: string) => void)[]];
    let url = "";
    try { url = await draw(id); } catch { /* The square falls back to the item's colour. */ }
    waiting.delete(id); done.set(id, url);
    listeners.forEach((tell) => tell(url));
    // Let the page breathe between pictures.
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  busy = false;
  // Hand the graphics memory back once nothing has been needed for a while.
  retire = setTimeout(() => { if (!busy) close(); }, 4000);
}

/** Calls back with the picture's address ("" when it can't be drawn). Returns a way to stop waiting. */
export function itemPicture(id: string, tell: (url: string) => void): () => void {
  const hit = done.get(id);
  if (hit !== undefined) { tell(hit); return () => {}; }
  const list = waiting.get(id) ?? [];
  list.push(tell); waiting.set(id, list);
  void work();
  return () => { const at = list.indexOf(tell); if (at >= 0) list.splice(at, 1); if (!list.length) waiting.delete(id); };
}
