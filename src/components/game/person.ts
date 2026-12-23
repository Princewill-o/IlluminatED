"use client";

import * as THREE from "three";

import { eyewear3d, hat3d, held3d, pet3d } from "./accessories3d";
import { activityPose, preparePoseAxes } from "./activity-pose";
import { assemble, buildSkeleton, PEOPLE_KIT, parsePeopleKit, type PeopleKit, type Rigid } from "./people-kit";

import { BRANDS } from "@/game/core/chibi-looks";
import type { Avatar } from "@/game/core/cosmetics";
import { logoFor } from "@/game/core/logos";
import { outfitColours } from "@/game/core/outfits";
import { personLook } from "@/game/core/people-looks";

export interface Character3D {
  object: THREE.Group;
  mixer: THREE.AnimationMixer;
  play: (clip: string) => void;
  update: (dt: number, reducedMotion?: boolean, motion?: { speed: number; turn: number }) => void;
  dispose: () => void;
}

let kitPromise: Promise<PeopleKit> | null = null;
/** Downloads the kit once. The file is gzipped, so it is small whatever the host does. */
export function loadPeopleKit(): Promise<PeopleKit> {
  kitPromise ??= fetch(PEOPLE_KIT).then(async (response) => {
    if (!response.ok || !response.body) throw new Error(`People kit: ${response.status}`);
    const bytes = await response.arrayBuffer(), magic = new Uint8Array(bytes, 0, 2);
    if (magic[0] !== 0x1f || magic[1] !== 0x8b) return parsePeopleKit(bytes);
    return parsePeopleKit(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  }).catch((error) => { kitPromise = null; throw error; });
  return kitPromise;
}

/** One material for everybody. The world bends its copy's shader, so it keeps its own. */
const materials = new Map<string, THREE.MeshStandardMaterial>();
function sharedMaterial(scene: "world" | "studio") {
  let material = materials.get(scene);
  if (!material) {
    material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.74, metalness: 0, shadowSide: THREE.BackSide });
    material.name = `people-${scene}`;
    material.userData.smooth = true;
    material.userData.weatherProof = true;
    material.userData.shared = true;
    // Vertex colours are stored as sRGB bytes (no banding in the darks) and decoded here.
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace("#include <color_vertex>", "#include <color_vertex>\n  vColor.rgb = vColor.rgb * (vColor.rgb * (vColor.rgb * 0.305306011 + 0.682171111) + 0.012522878);");
    };
    material.customProgramCacheKey = () => "people-kit";
    materials.set(scene, material);
  }
  return material;
}

/** Badge pictures, shared by everyone wearing the same one. */
const badges = new Map<string, THREE.MeshBasicMaterial>();
function badgeMaterial(key: string, width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) {
  let material = badges.get(key);
  if (!material) {
    const canvas = document.createElement("canvas");
    canvas.width = width; canvas.height = height;
    draw(canvas.getContext("2d")!);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    material.userData.shared = true;
    badges.set(key, material);
  }
  return material;
}
const BADGE = new THREE.PlaneGeometry(0.15, 0.075), EMBLEM = new THREE.CircleGeometry(0.066, 24);

/** Clip names the rest of the game asks for, mapped to the kit's own. No fighting moves. */
const ALIASES: Record<string, string> = {
  static: "idle", sprint: "run", die: "fall", death: "fall", "pick-up": "relaxed", "emote-yes": "relaxed", "emote-no": "look",
  celebrate: "cheer", attack: "relaxed", punch: "relaxed", "attack-melee-right": "relaxed", "attack-melee-left": "relaxed",
  "attack-kick-right": "relaxed", "interact-right": "relaxed", "interact-left": "relaxed",
  // Poses in activity-pose.ts are layered on top of standing.
  sit: "idle", drive: "idle", "wheelchair-sit": "idle", cycle: "idle", "cycle-coast": "idle", "holding-right": "idle", "holding-left": "idle", "holding-both": "idle",
  "holding-right-shoot": "relaxed", "holding-left-shoot": "relaxed", "holding-both-shoot": "relaxed", "carry-walk": "walk",
};
const ONCE = new Set(["jump", "land", "look", "relaxed", "cheer"]);

/** Turns a small drawn prop (hat, glasses, something held) into pieces of the body mesh. */
function bake(group: THREE.Object3D, matrix: THREE.Matrix4, joint: number, into: Rigid[]) {
  group.updateMatrixWorld(true);
  group.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh) into.push({ geometry: mesh.geometry, matrix: matrix.clone().multiply(mesh.matrixWorld), colour: (mesh.material as THREE.MeshLambertMaterial).color, joint });
  });
}
const place = (x: number, y: number, z: number, scale: number) => new THREE.Matrix4().makeScale(scale, scale, scale).setPosition(x, y, z);

export async function buildPerson(
  a: Avatar, height: number, workplaceLogo: string | null, { accessories = true, scene = "studio" }: { accessories?: boolean; scene?: "world" | "studio" } = {},
): Promise<Character3D> {
  const kit = await loadPeopleKit();
  const look = personLook(a), rig = kit.rigs[look.build], face = rig.face as unknown as { eyeY: number; half: number; mid: number[]; radius: number[]; faceZ: number };
  const joint = (name: string) => kit.joints.indexOf(name);
  const rigid: Rigid[] = [];
  const u = face.half;
  if (accessories) {
    const hat = a.hat !== "hat-none" && a.hat !== "hat-hardhat" && !look.pieces.includes("hat-helmet") ? hat3d(a.hat, outfitHat(a)) : null;
    if (hat) bake(hat, place(0, face.eyeY + u * 1.02, face.mid[2] - u * 0.05, u * 2.28), joint("Head"), rigid);
    const glasses = eyewear3d(a.face, a.face === "face-star" ? "#ff8fd1" : a.face === "face-vr" ? "#6bc6ff" : "#1b1622");
    if (glasses) bake(glasses, place(0, face.eyeY, face.faceZ + u * 0.16, u * 1.85), joint("Head"), rigid);
    const held = held3d(a.held);
    if (held) { const hand = rig.bindPos[joint("RightHand")]; bake(held, place(hand[0], hand[1] - 0.07, hand[2] + 0.06, 0.4), joint("RightHand"), rigid); held.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); }
    if (look.cape) {
      const back = rig.bindPos[joint("Spine2")], shape = new THREE.Shape();
      shape.moveTo(-0.2, 0.14); shape.lineTo(0.2, 0.14); shape.lineTo(0.3, -0.5); shape.lineTo(0, -0.62); shape.lineTo(-0.3, -0.5); shape.closePath();
      const front = new THREE.ShapeGeometry(shape), colour = new THREE.Color(look.cape), at = new THREE.Matrix4().makeRotationX(0.1).setPosition(0, back[1] + 0.02, back[2] - 0.17);
      rigid.push({ geometry: front, matrix: at, colour, joint: joint("Spine1") }, { geometry: front, matrix: at.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI)), colour, joint: joint("Spine1") });
    }
  }

  // Index order is [closed eyes][everything else][open eyes], so a blink only moves the draw range.
  const open = look.blink ? look.pieces.filter((p) => p.startsWith("eyes-")) : [];
  const names = [...(look.blink ? [look.blink] : []), ...look.pieces.filter((p) => !open.includes(p))];
  const paint = Object.fromEntries(Object.entries(look.paint).map(([slot, hex]) => [slot, new THREE.Color(hex)]));
  const geometry = assemble(kit, look.build, [...names, ...open], paint, rigid);
  const count = (list: string[]) => list.reduce((n, p) => n + (kit.pieces[`${look.build}:${p}`]?.ni ?? 0), 0);
  // Rigid extras are appended last; blinking hides them too unless the open eyes stay in place, so
  // only characters without extras (most of the street) blink.
  const shut = look.blink ? count([look.blink]) : 0, total = geometry.index!.count, canBlink = shut > 0 && rigid.length === 0, eyesOpen = count(open);
  const setBlink = (closed: boolean) => { if (canBlink && closed) geometry.setDrawRange(0, total - eyesOpen); else geometry.setDrawRange(shut, total - shut); };
  setBlink(false);
  const skeleton = buildSkeleton(kit, look.build);
  const mesh = new THREE.SkinnedMesh(geometry, sharedMaterial(scene));
  mesh.name = "person";
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.add(skeleton.bones[0]);
  mesh.bind(skeleton, new THREE.Matrix4());
  // One generous fixed sphere: no per-frame bounds work, and people off screen are skipped.
  mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2.4);
  const object = new THREE.Group();
  object.add(mesh);
  preparePoseAxes(object);

  const mixer = new THREE.AnimationMixer(object);
  const clips = kit.clipsFor(look.build);
  let current: THREE.AnimationAction | null = null, currentName = "idle", base = "idle", disposed = false, activityTime = Math.random() * 4, idleFor = 0, fidget = 7 + Math.random() * 8, blinkIn = 1 + Math.random() * 4;
  // Poses are layered on the clip's own result. The mixer skips bones whose value hasn't changed, so
  // the clip's pose is kept here and put back before each step; otherwise the turns would add up.
  const clean = new Float32Array(skeleton.bones.length * 4);
  let posed = false;
  const unpose = () => { if (posed) { skeleton.bones.forEach((bone, i) => bone.quaternion.fromArray(clean, i * 4)); posed = false; } };
  const pose = (reduced: boolean) => {
    skeleton.bones.forEach((bone, i) => bone.quaternion.toArray(clean, i * 4));
    activityPose(object, currentName, activityTime, reduced);
    posed = true;
  };
  const start = (name: string, fade = 0.2) => {
    const clip = clips.get(name) ?? clips.get("idle")!;
    const action = mixer.clipAction(clip);
    if (action === current) return;
    const once = ONCE.has(name);
    action.reset().setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    action.clampWhenFinished = once;
    action.play();
    if (current) current.crossFadeTo(action, fade, false);
    current = action;
  };
  const play = (name: string) => {
    currentName = name;
    const wanted = ALIASES[name] ?? name.toLowerCase(), clip = clips.has(wanted) ? wanted : "idle";
    base = ONCE.has(clip) ? "idle" : clip;
    idleFor = 0;
    start(clip, 0.18);
  };
  // A one-off clip (jump, look around) eases back into whatever the character was doing.
  const finished = () => { if (!disposed) start(currentName === "jump" ? "jump-loop" : base, 0.3); };
  mixer.addEventListener("finished", finished);
  play("idle");
  mixer.update(0);

  const brand = accessories ? BRANDS[a.brand] : undefined, employer = workplaceLogo ? logoFor(workplaceLogo) : null, emblem = accessories ? look.emblem : null;
  if (employer || brand || emblem) {
    const chest = skeleton.bones[joint("Spine2")], at = rig.bindPos[joint("Spine2")];
    const anchor = new THREE.Group();
    anchor.quaternion.fromArray(rig.bindRot[joint("Spine2")]).invert();
    chest.add(anchor);
    const badge = emblem && !employer
      ? new THREE.Mesh(EMBLEM, badgeMaterial(`emblem:${emblem.letter}${emblem.bg}`, 128, 128, (g) => {
        g.fillStyle = emblem.fg; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
        g.fillStyle = emblem.bg; g.beginPath(); g.arc(64, 64, 52, 0, Math.PI * 2); g.fill();
        g.fillStyle = emblem.fg; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 70px system-ui"; g.fillText(emblem.letter, 64, 70);
      }))
      : new THREE.Mesh(BADGE, badgeMaterial(employer ? `logo:${workplaceLogo}` : `brand:${a.brand}`, 256, 128, (g) => {
        if (employer) {
          g.translate(64, 0); g.scale(2, 2); g.fillStyle = employer.bg; g.beginPath(); g.roundRect(0, 0, 64, 64, 12); g.fill();
          for (const s of employer.shapes) if (s.fill !== "none") { g.fillStyle = s.fill; g.fill(new Path2D(s.d)); }
        } else if (brand) {
          g.fillStyle = brand.bg; g.beginPath(); g.roundRect(0, 0, 256, 128, brand.shape === "square" ? 12 : 64); g.fill();
          g.fillStyle = brand.fg; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 54px system-ui"; g.fillText(brand.text, 128, 66);
        }
      }));
    badge.name = employer ? "uniform-workplace-logo" : emblem ? "hero-emblem" : "avatar-brand-badge";
    const [x, y] = emblem && !employer ? [0, 0.02] : [0.075, 0.02];
    badge.position.set(x - at[0], y, chestDepth(geometry, x, at[1] + y) - at[2] + 0.012);
    anchor.add(badge);
  }

  const targetHeight = height * 0.96, scale = targetHeight / (face.mid[1] + face.radius[1]);
  object.scale.setScalar(scale);
  const holder = new THREE.Group();
  holder.userData.characterModel = "people-kit";
  holder.add(object);
  const pet = accessories ? pet3d(a.pet) : null;
  if (pet) { pet.scale.setScalar(targetHeight / 1.15); pet.position.set(targetHeight * 0.5, 0, -targetHeight * 0.15); holder.add(pet); }
  const walkSpeed = ((rig.clips.walk as { s?: number }).s ?? 1) * scale, runSpeed = ((rig.clips.run as { s?: number }).s ?? 2) * scale;

  return {
    object: holder, mixer, play,
    update: (dt, reduced = false, motion) => {
      if (disposed) return;
      const step = Math.min(0.1, Math.max(0, dt));
      // On foot the game asks for "walk"; pick walk or run from the real ground speed and keep the
      // stride in step with it, so feet don't slide. (Speeds are in tiles a second.)
      if (motion && (base === "walk" || base === "run")) {
        const gait = motion.speed > (base === "run" ? 1.3 : 1.6) ? "run" : "walk";
        if (gait !== base && motion.speed > 0.05) { base = gait; start(gait, 0.25); }
        if (current) current.timeScale = THREE.MathUtils.clamp(motion.speed / (gait === "run" ? runSpeed : walkSpeed), 0.6, 1.9);
      } else if (current) current.timeScale = 1;
      // Standing still for a while: glance around now and then.
      if (base === "idle" && currentName === "idle" && !reduced) {
        idleFor += step;
        if (idleFor > fidget) { idleFor = 0; fidget = 9 + Math.random() * 10; start(Math.random() < 0.7 ? "look" : "relaxed", 0.35); }
      }
      if (canBlink && !reduced) {
        blinkIn -= step;
        if (blinkIn < 0) { setBlink(false); blinkIn = 2 + Math.random() * 4; } else if (blinkIn < 0.13) setBlink(true);
      }
      unpose();
      mixer.update(reduced && currentName === "idle" ? 0 : step);
      activityTime += step;
      if (currentName !== "idle" && currentName !== "walk" && currentName !== "run") pose(reduced);
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      mixer.removeEventListener("finished", finished);
      mixer.stopAllAction(); mixer.uncacheRoot(object);
      skeleton.dispose(); geometry.dispose();
      pet?.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      holder.removeFromParent(); holder.clear();
    },
  };
}

const HAT_FALLBACK = "#8d93a0";
const outfitHat = (a: Avatar) => outfitColours(a).top || HAT_FALLBACK;

/** How far forward the chest is at a point, so badges sit on the cloth of any top and build. */
function chestDepth(geometry: THREE.BufferGeometry, x: number, y: number) {
  const p = geometry.getAttribute("position");
  let best = 0.12;
  for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) - x) < 0.07 && Math.abs(p.getY(i) - y) < 0.06) best = Math.max(best, p.getZ(i));
  return best;
}
