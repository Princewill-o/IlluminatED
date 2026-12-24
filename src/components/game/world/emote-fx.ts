import * as THREE from "three";

import type { Fx } from "@/game/core/emotes";

/**
 * Motion graphics for emotes and moves: flat, bold paper-cut shapes that pop in past full size,
 * hang, and snap away. Every shape is one instanced mesh, so a room full of people celebrating
 * costs about a dozen draws, and nothing at all when nobody is.
 */
type ShapeName = "heart" | "star" | "note" | "bolt" | "square" | "dot" | "streak" | "drop" | "zed" | "petal" | "mic" | "puff" | "ha" | "question" | "cross";
const PER_SHAPE = 220, RINGS = 14;

interface Bit {
  shape: ShapeName; colour: number;
  x: number; y: number; z: number; vx: number; vy: number; vz: number;
  gravity: number; drag: number; size: number; stretch: number; turn: number; spin: number; sway: number;
  age: number; life: number; wait: number;
  /** Turns end over end like paper instead of always facing you. */
  tumble: boolean;
}

const shape = (draw: (s: THREE.Shape) => void, holes: THREE.Path[] = []) => { const s = new THREE.Shape(); draw(s); s.holes.push(...holes); return new THREE.ShapeGeometry(s, 5); };
const polygon = (points: [number, number][]) => shape((s) => { s.moveTo(...points[0]); for (const p of points.slice(1)) s.lineTo(...p); s.closePath(); });
const joined = (parts: THREE.BufferGeometry[]) => {
  const position: number[] = [];
  for (const g of parts) { const flat = g.index ? g.toNonIndexed() : g; position.push(...flat.getAttribute("position").array); g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.Float32BufferAttribute(position, 3)); return out;
};
const plank = (x: number, y: number, w: number, h: number, a = 0) => new THREE.PlaneGeometry(w, h).rotateZ(a).translate(x, y, 0);
const SHAPES: Record<ShapeName, () => THREE.BufferGeometry> = {
  heart: () => shape((s) => { s.moveTo(0, -0.5); s.bezierCurveTo(-0.62, -0.05, -0.55, 0.46, -0.24, 0.46); s.bezierCurveTo(-0.08, 0.46, 0, 0.32, 0, 0.22); s.bezierCurveTo(0, 0.32, 0.08, 0.46, 0.24, 0.46); s.bezierCurveTo(0.55, 0.46, 0.62, -0.05, 0, -0.5); }),
  star: () => polygon(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.24 : 0.52, a = Math.PI / 2 + (i * Math.PI) / 5; return [Math.cos(a) * r, Math.sin(a) * r]; })),
  note: () => joined([new THREE.CircleGeometry(0.17, 10).scale(1.2, 0.9, 1).translate(-0.12, -0.36, 0), plank(0.05, 0.02, 0.08, 0.76), polygon([[0.01, 0.42], [0.36, 0.2], [0.36, 0.02], [0.09, 0.2]])]),
  bolt: () => polygon([[0.12, 0.55], [-0.3, -0.06], [-0.04, -0.06], [-0.14, -0.55], [0.3, 0.1], [0.04, 0.1]]),
  square: () => new THREE.PlaneGeometry(0.7, 1),
  dot: () => new THREE.CircleGeometry(0.5, 12),
  streak: () => polygon([[-0.5, 0], [0.1, 0.5], [0.5, 0], [0.1, -0.5]]),
  drop: () => shape((s) => { s.moveTo(0, 0.55); s.bezierCurveTo(0.12, 0.2, 0.34, 0.05, 0.34, -0.18); s.absarc(0, -0.18, 0.34, 0, -Math.PI, true); s.bezierCurveTo(-0.34, 0.05, -0.12, 0.2, 0, 0.55); }),
  zed: () => joined([plank(0, 0.36, 0.72, 0.17), plank(0, -0.36, 0.72, 0.17), plank(0, 0, 0.86, 0.17, 0.82)]),
  petal: () => shape((s) => { s.moveTo(0, 0.5); s.quadraticCurveTo(0.42, 0.05, 0, -0.5); s.quadraticCurveTo(-0.42, 0.05, 0, 0.5); }),
  mic: () => joined([new THREE.CircleGeometry(0.24, 12).translate(0, 0.3, 0), polygon([[-0.15, 0.1], [0.15, 0.1], [0.09, -0.55], [-0.09, -0.55]])]),
  puff: () => joined([new THREE.CircleGeometry(0.3, 9).translate(-0.2, -0.05, 0), new THREE.CircleGeometry(0.36, 10).translate(0.08, 0.06, 0), new THREE.CircleGeometry(0.24, 9).translate(0.34, -0.08, 0)]),
  ha: () => joined([plank(-0.5, 0, 0.13, 0.7), plank(-0.16, 0, 0.13, 0.7), plank(-0.33, 0, 0.3, 0.13), plank(0.2, 0, 0.13, 0.74, -0.24), plank(0.5, 0, 0.13, 0.74, 0.24), plank(0.35, -0.12, 0.3, 0.12)]),
  question: () => joined([new THREE.RingGeometry(0.16, 0.32, 14, 1, -Math.PI * 0.42, Math.PI * 1.42).translate(0, 0.24, 0), plank(0, -0.13, 0.16, 0.26), new THREE.CircleGeometry(0.11, 10).translate(0, -0.44, 0)]),
  cross: () => polygon([[0, 0.55], [0.1, 0.1], [0.55, 0], [0.1, -0.1], [0, -0.55], [-0.1, -0.1], [-0.55, 0], [-0.1, 0.1]]),
};
const PARTY = ["#ffcf4a", "#ff5d73", "#3fa7ff", "#39d49a", "#a87bff", "#ff8a3d"], LOVE = ["#ff4f78", "#ff7f9f", "#ffb3c5"], GOLD = ["#ffd54a", "#fff0a8", "#ffab2e"], COOL = ["#4fd8ff", "#a8f0ff", "#ffffff"];

export interface EmoteFx {
  root: THREE.Group;
  /** Sets off an effect at a spot on the ground, `height` tiles up. */
  play: (kind: Fx, x: number, ground: number, z: number, height?: number) => void;
  update: (dt: number, camera: THREE.Camera) => void;
  dispose: () => void;
}

export function createEmoteFx(prepare: (m: THREE.Material) => void = () => {}): EmoteFx {
  const root = new THREE.Group(); root.name = "emote-fx";
  const bits: Bit[] = [], meshes = new Map<ShapeName, THREE.InstancedMesh>();
  const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
  prepare(material);
  const meshFor = (name: ShapeName) => {
    let mesh = meshes.get(name);
    if (!mesh) {
      mesh = new THREE.InstancedMesh(SHAPES[name](), material, PER_SHAPE);
      mesh.setColorAt(0, new THREE.Color()); mesh.frustumCulled = false; mesh.count = 0; mesh.renderOrder = 5;
      meshes.set(name, mesh); root.add(mesh);
    }
    return mesh;
  };
  const ringShape = new THREE.RingGeometry(0.8, 1, 40).rotateX(-Math.PI / 2);
  const rings: { mesh: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>; age: number; life: number; size: number }[] = [];
  const ring = (x: number, y: number, z: number, size: number, colour: string, wait = 0) => {
    let r = rings.find((r) => r.age >= r.life);
    if (!r) {
      if (rings.length >= RINGS) return;
      const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }); prepare(m);
      r = { mesh: new THREE.Mesh(ringShape, m), age: 0, life: 0, size: 1 }; r.mesh.frustumCulled = false; r.mesh.renderOrder = 4; rings.push(r); root.add(r.mesh);
    }
    r.mesh.position.set(x, y, z); r.mesh.material.color.set(colour); r.age = -wait; r.life = 0.55; r.size = size; r.mesh.visible = false;
  };
  const rand = (a: number, b: number) => a + Math.random() * (b - a), pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
  const colour = new THREE.Color();
  const add = (name: ShapeName, hex: string, at: Partial<Bit>) => {
    if (bits.length > 900) return;
    bits.push({ shape: name, colour: colour.set(hex).getHex(), x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gravity: 0, drag: 0, size: 0.2, stretch: 1, turn: 0, spin: 0, sway: 0, age: 0, life: 1, wait: 0, tumble: false, ...at });
  };
  /** Pops shapes out of a point like a champagne cork. */
  const pop = (n: number, x: number, y: number, z: number, speed: number, make: (i: number) => [ShapeName, string, Partial<Bit>]) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand(-0.3, 0.3), up = rand(0.5, 1), [s, c, more] = make(i);
      add(s, c, { x, y, z, vx: Math.cos(a) * speed * rand(0.5, 1), vz: Math.sin(a) * speed * rand(0.5, 1), vy: speed * up, ...more });
    }
  };
  /** Rays shooting outwards, facing the camera: turned with the view in update (vx = how far, vy = angle). */
  const rays = (n: number, x: number, y: number, z: number, from: number, colours: string[], life = 0.42, size = 0.5) => {
    for (let i = 0; i < n; i++) add("streak", colours[i % colours.length], { x, y, z, turn: (i / n) * Math.PI * 2, sway: from, size, stretch: 0.16, life, drag: -1 });
  };

  const play: EmoteFx["play"] = (kind, x, ground, z, height = 1.55) => {
    const y = ground + height;
    switch (kind) {
      case "hearts": for (let i = 0; i < 7; i++) add("heart", pick(LOVE), { x: x + rand(-0.35, 0.35), y: y - 0.1, z: z + rand(-0.1, 0.35), vy: rand(0.7, 1.3), size: rand(0.16, 0.34), sway: rand(0.2, 0.5), life: rand(1.1, 1.7), wait: i * 0.07, spin: rand(-0.4, 0.4) }); break;
      case "stars": pop(7, x, y, z, 1.7, () => ["star", pick(GOLD), { gravity: 2.6, size: rand(0.14, 0.28), spin: rand(-5, 5), life: rand(0.8, 1.2) }]); break;
      case "notes": for (let i = 0; i < 4; i++) add("note", pick(PARTY), { x: x + (i % 2 ? 0.45 : -0.45) + rand(-0.1, 0.1), y: y - 0.35, z: z + 0.1, vx: (i % 2 ? 1 : -1) * rand(0.1, 0.3), vy: rand(0.6, 1), size: rand(0.26, 0.36), sway: 0.35, life: rand(1.1, 1.5), wait: i * 0.14, turn: rand(-0.3, 0.3) }); break;
      case "confetti": pop(46, x, y, z, 3.1, () => ["square", pick(PARTY), { gravity: 3.4, drag: 1.7, size: rand(0.09, 0.15), spin: rand(-9, 9), turn: rand(0, 6), tumble: true, life: rand(1.5, 2.4) }]); break;
      case "burst": rays(10, x, y - (height > 1.4 ? 0.35 : 0), z, 0.5, ["#ffd54a", "#ffffff"]); break;
      case "rays": rays(14, x, y, z, 0.75, ["#ffd54a", "#ff8a3d", "#ffffff"], 0.7, 0.62); break;
      case "ring": ring(x, y, z, 1.25, "#ffffff"); ring(x, y + 0.01, z, 0.9, "#7fd6ff", 0.08); break;
      case "dust": for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; add("puff", i % 2 ? "#ffffff" : "#e7e2d6", { x: x + Math.cos(a) * 0.2, y, z: z + Math.sin(a) * 0.2, vx: Math.cos(a) * 1.3, vz: Math.sin(a) * 1.3, vy: 0.35, drag: 3, size: rand(0.16, 0.26), life: rand(0.4, 0.6) }); } break;
      case "heel": add("puff", "#ffffff", { x: x + rand(-0.1, 0.1), y, z: z + rand(-0.05, 0.05), vy: 0.4, vx: rand(-0.3, 0.3), drag: 2, size: rand(0.12, 0.2), life: 0.36 }); break;
      case "firework": {
        const fx = x + rand(-1, 1), fz = z + rand(-0.6, 0.2), top = ground + rand(2.3, 2.9), hue = pick(PARTY);
        for (let i = 0; i < 6; i++) add("dot", "#fff3c4", { x: x + (fx - x) * (i / 6), y: ground + 1.5 + (top - ground - 1.5) * (i / 6), z: z + (fz - z) * (i / 6), size: 0.07, life: 0.22, wait: i * 0.035 });
        for (let i = 0; i < 26; i++) { const a = i * 2.4, v = 1 - (2 * (i + 0.5)) / 26, r = Math.sqrt(1 - v * v); add(i % 3 ? "dot" : "star", i % 4 ? hue : "#ffffff", { x: fx, y: top, z: fz, vx: Math.cos(a) * r * 2.6, vy: v * 2.6 + 0.4, vz: Math.sin(a) * r * 2.6, drag: 2.4, gravity: 1.5, size: i % 3 ? 0.09 : 0.18, spin: 4, life: rand(0.8, 1.15), wait: 0.24 }); }
        break;
      }
      case "bolts": for (let i = 0; i < 4; i++) { const side = i % 2 ? 1 : -1; add("bolt", i < 2 ? "#ffd54a" : "#4fd8ff", { x: x + side * rand(0.4, 0.55), y: y - rand(0.1, 0.8), z: z + 0.1, vx: side * 0.6, vy: 0.25, drag: 2, turn: side * -0.35, size: rand(0.26, 0.4), life: 0.45, wait: i * 0.06 }); } break;
      case "sparkle": for (let i = 0; i < 5; i++) add("cross", pick(COOL.concat(GOLD)), { x: x + rand(-0.5, 0.5), y: y + rand(-0.25, 0.25), z: z + rand(0, 0.3), size: rand(0.14, 0.3), spin: 1.4, life: rand(0.45, 0.75), wait: i * 0.06 }); break;
      case "drops": for (const side of [-1, 1, -1]) add("drop", "#5cc8ff", { x: x + side * 0.28, y: y - 0.05, z: z + 0.15, vx: side * rand(0.6, 1), vy: rand(1, 1.5), gravity: 5, size: rand(0.12, 0.18), turn: side * -0.6, life: 0.6, wait: rand(0, 0.15) }); break;
      case "zzz": for (let i = 0; i < 3; i++) add("zed", i % 2 ? "#cfe3ff" : "#8db8ff", { x: x + 0.3, y: y - 0.1, z, vx: 0.22, vy: 0.5, size: 0.16 + i * 0.07, sway: 0.25, life: 1.4, wait: i * 0.32, turn: 0.15 }); break;
      case "petals": for (let i = 0; i < 16; i++) add("petal", pick(["#ff8fb0", "#ffd0dc", "#e8384f"]), { x: x + rand(-0.8, 0.8), y: y + rand(0.2, 0.9), z: z + rand(-0.5, 0.6), vy: -0.35, vx: rand(-0.3, 0.3), sway: 0.7, size: rand(0.12, 0.2), spin: rand(-2.5, 2.5), turn: rand(0, 6), tumble: true, life: rand(1.5, 2.2), wait: rand(0, 0.4) }); break;
      case "mic": add("mic", "#1d2433", { x: x - 0.18, y, z: z + 0.42, vy: 0.4, gravity: 7, size: 0.34, spin: 5, life: 0.62 }); break;
      case "ha": for (let i = 0; i < 3; i++) add("ha", ["#ffcf4a", "#ff8a3d", "#ffffff"][i], { x: x + (i - 1) * 0.4, y: y - 0.05 + (i % 2) * 0.12, z: z + 0.1, vy: 0.75, vx: (i - 1) * 0.25, size: 0.2 + i * 0.03, turn: (1 - i) * 0.22, life: 0.8, wait: i * 0.12 }); break;
      case "question": for (let i = 0; i < 3; i++) add("question", ["#3fa7ff", "#ffcf4a", "#a87bff"][i], { x: x + (i - 1) * 0.34, y: y + 0.05 + (i === 1 ? 0.12 : 0), z: z + 0.05, vy: 0.22, size: i === 1 ? 0.36 : 0.25, turn: (1 - i) * 0.25, life: 1.2, wait: i * 0.12, sway: 0.08 }); break;
    }
  };

  const matrix = new THREE.Matrix4(), at = new THREE.Vector3(), quat = new THREE.Quaternion(), twist = new THREE.Quaternion(), scale = new THREE.Vector3(), forward = new THREE.Vector3(0, 0, 1), right = new THREE.Vector3(), up = new THREE.Vector3(), euler = new THREE.Euler();
  const update = (dt: number, camera: THREE.Camera) => {
    if (!bits.length && !rings.some((r) => r.age < r.life)) { for (const m of meshes.values()) m.count = 0; root.visible = false; return; }
    root.visible = true;
    const step = Math.min(dt, 0.05), counts = new Map<ShapeName, number>();
    right.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1);
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      if (b.wait > 0) { b.wait -= step; continue; }
      b.age += step;
      if (b.age >= b.life) { bits[i] = bits[bits.length - 1]; bits.pop(); continue; }
      const mesh = meshFor(b.shape), n = counts.get(b.shape) ?? 0;
      if (n >= PER_SHAPE) continue;
      counts.set(b.shape, n + 1);
      const u = b.age / b.life;
      if (b.drag === -1) {
        // A ray: grows out from the middle, then its tail catches up.
        const head = 1 - (1 - u) ** 3, tail = u * u, far = b.sway + head * b.size, near = b.sway + tail * b.size, mid = (far + near) / 2, c = Math.cos(b.turn), s = Math.sin(b.turn);
        at.set(b.x, b.y, b.z).addScaledVector(right, c * mid).addScaledVector(up, s * mid);
        quat.copy(camera.quaternion).multiply(twist.setFromAxisAngle(forward, b.turn));
        scale.set(Math.max(0.001, far - near), b.stretch * (1 - u) * b.size * 1.4 + 0.004, 1);
      } else {
        const drag = Math.exp(-b.drag * step);
        b.vx *= drag; b.vz *= drag; b.vy = b.vy * drag - b.gravity * step;
        b.x += b.vx * step; b.y += b.vy * step; b.z += b.vz * step; b.turn += b.spin * step;
        // Pops to a fifth over full size, settles, and shrinks away at the end.
        const grow = u < 0.12 ? (u / 0.12) * 1.2 : u < 0.22 ? 1.2 - ((u - 0.12) / 0.1) * 0.2 : u > 0.72 ? 1 - ((u - 0.72) / 0.28) ** 2 : 1;
        at.set(b.x, b.y, b.z).addScaledVector(right, Math.sin(b.age * 3.2 + b.life * 9) * b.sway * u);
        if (b.tumble) quat.setFromEuler(euler.set(b.turn, b.turn * 0.7, b.turn * 0.4)); else quat.copy(camera.quaternion).multiply(twist.setFromAxisAngle(forward, b.turn));
        scale.setScalar(Math.max(0.001, b.size * grow));
      }
      mesh.setMatrixAt(n, matrix.compose(at, quat, scale)); mesh.setColorAt(n, colour.setHex(b.colour));
    }
    for (const [name, mesh] of meshes) { mesh.count = counts.get(name) ?? 0; if (mesh.count) { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor!.needsUpdate = true; } }
    for (const r of rings) {
      if (r.age >= r.life) { r.mesh.visible = false; continue; }
      r.age += step;
      const u = THREE.MathUtils.clamp(r.age / r.life, 0, 1);
      r.mesh.visible = r.age > 0 && u < 1;
      r.mesh.scale.setScalar(0.15 + (1 - (1 - u) ** 3) * r.size); r.mesh.material.opacity = (1 - u) ** 1.4;
    }
  };
  return { root, play, update, dispose: () => { root.removeFromParent(); for (const m of meshes.values()) { m.geometry.dispose(); m.dispose(); } material.dispose(); ringShape.dispose(); for (const r of rings) r.mesh.material.dispose(); bits.length = 0; } };
}
