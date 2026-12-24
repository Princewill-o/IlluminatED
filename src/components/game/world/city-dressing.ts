import * as THREE from "three";

import { SURFACE_CODE } from "./city-material";

import { buildLondon, type Thing } from "@/game/core/london";
import { AREA_COLOURS, areaAt, cityAreas } from "@/game/core/map-guide";
import type { WorldMap } from "@/game/core/world";

/**
 * What makes the streets feel lived in and easy to read: district banners and finger signs on the
 * lamp posts, bunting over Fountain Square, boats on the river, birds, and a pair of balloons.
 * It adds no obstacles: everything hangs from a post that was already solid, or is out of reach.
 */
type Sign = (text: string, o: { bg: string; fg: string; w: number; h: number }) => THREE.Object3D;

class Paint {
  position: number[] = []; colour: number[] = []; index: number[] = [];
  private c = new THREE.Color();
  corner(x: number, y: number, z: number, hex: string, code: number) {
    this.c.set(hex);
    this.position.push(x, y, z); this.colour.push(this.c.r, this.c.g, this.c.b, code);
    return this.position.length / 3 - 1;
  }
  face(points: [number, number, number][], hex: string, code: number = SURFACE_CODE.plain) {
    const ids = points.map((p) => this.corner(...p, hex, code));
    for (let i = 1; i + 1 < ids.length; i++) this.index.push(ids[0], ids[i], ids[i + 1]);
  }
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, hex: string, code?: number) {
    this.face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], hex, code); this.face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], hex, code);
    this.face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], hex, code); this.face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], hex, code);
    this.face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], hex, code);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.position, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.colour, 4));
    g.setIndex(this.index); g.computeBoundingSphere();
    return g;
  }
}

const lampPosts = (map: WorldMap) => buildLondon().things.filter((t): t is Extract<Thing, { x: number }> & { kind: "lamp" } => t.kind === "lamp" && map.tiles[t.y]?.[t.x] === "L");
const ARROWS = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];
/** The arrow for a heading on screen (north is up). */
export const arrowTo = (dx: number, dy: number) => ARROWS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];

/** Which posts carry finger signs, and what each board says. */
export function signposts(map: WorldMap) {
  const posts = lampPosts(map), areas = cityAreas(), taken = new Set<string>();
  const out: { x: number; y: number; boards: { name: string; text: string }[] }[] = [];
  const board = (post: { x: number; y: number }, area: (typeof areas)[number]) => {
    const dx = area.x - post.x, dy = area.y - post.y;
    return { name: area.name, text: `${arrowTo(dx, dy)} ${area.name} · ${Math.round(Math.hypot(dx, dy) * 0.8) * 10} m` };
  };
  const add = (post: { id: string; x: number; y: number } | undefined, choose: (typeof areas)[number][]) => {
    if (!post || taken.has(post.id) || !choose.length) return;
    taken.add(post.id);
    out.push({ x: post.x, y: post.y, boards: choose.map((a) => board(post, a)) });
  };
  const pick = (...names: string[]) => names.map((n) => areas.find((a) => a.name === n)!).filter(Boolean);
  const at = (x: number, y: number) => posts.find((p) => p.x === x && p.y === y);
  // Arriving on Fountain Square: work and study to the west, parks and the wharf to the east.
  add(at(142, 92), pick("The City", "Study Quarter", "Riverside Campus"));
  add(at(152, 92), pick("Wharf Gardens", "Conservatory Quarter", "Lakeside Park"));
  for (const area of areas) {
    if (area.name === "Fountain Square") continue;
    const post = posts.filter((p) => !taken.has(p.id)).map((p) => ({ p, d: Math.hypot(p.x - area.x, p.y - area.y) })).sort((a, b) => a.d - b.d)[0];
    if (!post || post.d > 26) continue;
    if (areaAt(post.p.x, post.p.y) === "Fountain Square") continue;
    const near = areas.filter((a) => a.name !== area.name && a.name !== "Fountain Square").sort((a, b) => Math.hypot(a.x - post.p.x, a.y - post.p.y) - Math.hypot(b.x - post.p.x, b.y - post.p.y)).slice(0, 2);
    add(post.p, [...pick("Fountain Square"), ...near]);
  }
  return out;
}

/** Stretches of open river between bridges, for the boats. */
export function boatRuns(map: WorldMap) {
  const river = buildLondon().river, runs: { from: number; to: number }[] = [];
  const centre = (x: number) => {
    const i = Math.min(river.length - 1, Math.max(1, river.findIndex((p) => p[0] >= x)));
    const [x0, y0] = river[i - 1], [x1, y1] = river[i];
    return y0 + ((y1 - y0) * (x - x0)) / Math.max(1, x1 - x0);
  };
  let from = -1;
  const last = river[river.length - 1][0];
  for (let x = 0; x <= last; x++) {
    const y = Math.floor(centre(x));
    const open = x < last && [-2, -1, 0, 1].every((d) => map.tiles[y + d]?.[x] === "w");
    if (open && from < 0) from = x;
    if (!open && from >= 0) { if (x - from >= 9) runs.push({ from: from + 1.8, to: x - 1.8 }); from = -1; }
  }
  return { runs, centre };
}

export function dressCity(world: THREE.Group, map: WorldMap, h: { material: THREE.Material; cloth: THREE.Material; sign: Sign }) {
  // ── Still things: folded into the city batches ──
  const still = new Paint(), cloth = new Paint();
  const finger = signposts(map), fingered = new Set(finger.map((p) => `${p.x},${p.y}`));
  for (const post of finger) {
    const x = post.x + 0.5, z = post.y + 0.5;
    still.box(x - 0.045, 0.1, z + 0.16, x + 0.045, 2.62, z + 0.25, "#2f3e4e");
    still.box(x - 0.09, 2.62, z + 0.115, x + 0.09, 2.78, z + 0.295, "#e8b84a");
    post.boards.forEach((b, i) => {
      const y = 2.42 - i * 0.37, w = Math.min(2.5, 0.6 + b.text.length * 0.066);
      still.box(x - w / 2 - 0.03, y - 0.165, z + 0.25, x + w / 2 + 0.03, y + 0.165, z + 0.3, "#ffffff");
      const face = h.sign(b.text, { bg: AREA_COLOURS[b.name] ?? "#2457cb", fg: "#ffffff", w, h: 0.285 });
      face.position.set(x, y, z + 0.306);
      world.add(face);
    });
  }
  for (const lamp of lampPosts(map)) {
    if (fingered.has(`${lamp.x},${lamp.y}`)) continue;
    const hex = AREA_COLOURS[areaAt(lamp.x, lamp.y) ?? "Fountain Square"] ?? AREA_COLOURS["Fountain Square"];
    const x = lamp.x + 0.62, z = lamp.y + 0.56;
    still.box(x - 0.12, 2.22, z - 0.02, x + 0.52, 2.27, z + 0.02, "#2f3e4e");
    // A swallow-tailed banner with a pale band and a gold hem.
    const panel = (a: number, b: number, top: number, low: number, colour: string, dz: number) => cloth.face([[x + a, low, z + dz], [x + b, low, z + dz], [x + b, top, z + dz], [x + a, top, z + dz]], colour, SURFACE_CODE.leaves);
    panel(0, 0.48, 2.22, 1.3, hex, 0);
    cloth.face([[x, 1.3, z], [x, 1.08, z], [x + 0.24, 1.3, z]], hex, SURFACE_CODE.leaves);
    cloth.face([[x + 0.24, 1.3, z], [x + 0.48, 1.08, z], [x + 0.48, 1.3, z]], hex, SURFACE_CODE.leaves);
    panel(0, 0.48, 1.98, 1.86, "#fff3d6", 0.006);
    panel(0.17, 0.31, 1.76, 1.62, "#ffd15c", 0.006);
  }
  // Bunting looped between the lamps on the square.
  const FLAGS = ["#e4506a", "#ffc94d", "#3aa6dd", "#ffffff", "#5cba6a", "#f08a3c"];
  for (const [ax, az, bx, bz] of [[142, 92, 144, 86], [144, 86, 150, 86], [150, 86, 152, 92], [136, 85, 144, 86], [150, 86, 157, 85]]) {
    const length = Math.hypot(bx - ax, bz - az), n = Math.max(4, Math.round(length / 0.42)), ux = (bx - ax) / length, uz = (bz - az) / length;
    const at = (t: number): [number, number, number] => [ax + 0.5 + (bx - ax) * t, 3.02 - Math.sin(Math.PI * t) * Math.min(0.7, length * 0.08), az + 0.5 + (bz - az) * t];
    for (let i = 0; i < n; i++) {
      const a = at(i / n), b = at((i + 1) / n), m = at((i + 0.5) / n), w = 0.15;
      cloth.face([[a[0], a[1] - 0.012, a[2]], [b[0], b[1] - 0.012, b[2]], [b[0], b[1] + 0.012, b[2]], [a[0], a[1] + 0.012, a[2]]], "#f7f0e0", SURFACE_CODE.leaves);
      cloth.face([[m[0] - ux * w, m[1], m[2] - uz * w], [m[0], m[1] - 0.36, m[2]], [m[0] + ux * w, m[1], m[2] + uz * w]], FLAGS[i % FLAGS.length], SURFACE_CODE.leaves);
    }
  }
  for (const [paint, material, cast] of [[still, h.material, true], [cloth, h.cloth, false]] as const) {
    const mesh = new THREE.Mesh(paint.build(), material);
    mesh.name = "Street dressing"; mesh.castShadow = cast; mesh.receiveShadow = true;
    world.add(mesh);
  }

  // ── Moving things: three draw calls between them ──
  const moving = new THREE.Group();
  moving.name = "Boats, birds and balloons"; moving.userData.keep = true;
  world.add(moving);
  const dummy = new THREE.Object3D(), tint = new THREE.Color();

  const hull = new Paint();
  const deck: [number, number, number][] = [[-1.5, 0.34, 0.5], [0.8, 0.34, 0.5], [1.75, 0.4, 0], [0.8, 0.34, -0.5], [-1.5, 0.34, -0.5]];
  const keel: [number, number, number][] = [[-1.35, -0.1, 0.36], [0.75, -0.1, 0.36], [1.4, -0.1, 0], [0.75, -0.1, -0.36], [-1.35, -0.1, -0.36]];
  for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; hull.face([keel[i], keel[j], deck[j], deck[i]], "#ffffff"); }
  hull.face(deck, "#f3dcae");
  hull.box(-1.05, 0.34, -0.33, 0.35, 0.78, 0.33, "#fdf7ea"); hull.box(-0.98, 0.5, -0.345, 0.28, 0.68, 0.345, "#7fb6d2", SURFACE_CODE.window);
  hull.box(-1.15, 0.78, -0.4, 0.45, 0.85, 0.4, "#ffffff"); hull.box(-0.75, 0.85, -0.12, -0.45, 1.16, 0.12, "#f2c14e");
  const { runs, centre } = boatRuns(map), boatGeometry = hull.build();
  const boats = new THREE.InstancedMesh(boatGeometry, h.material, Math.max(1, runs.length));
  runs.forEach((_, i) => boats.setColorAt(i, tint.set(["#e85a5a", "#4d8fe0", "#f0a53c", "#55b08a", "#ffffff"][i % 5])));

  const wing = new Paint();
  wing.face([[0, 0, -0.16], [0, 0, 0.12], [0.5, 0.18, 0.02]], "#ffffff"); wing.face([[0, 0, 0.12], [0, 0, -0.16], [-0.5, 0.18, 0.02]], "#e8eef4");
  const birdGeometry = wing.build(), BIRDS = 16;
  const birds = new THREE.InstancedMesh(birdGeometry, h.cloth, BIRDS);

  const bag = new Paint(), STRIPES = ["#ff6b6b", "#ffd166", "#ffffff", "#4d96ff"];
  const ring = [[0, 0.32], [0.9, 0.9], [1.9, 1.35], [2.9, 1.3], [3.7, 0.85], [4.1, 0.02]];
  for (let s = 0; s < 12; s++) for (let r = 0; r + 1 < ring.length; r++) {
    const p = (k: number, ang: number): [number, number, number] => [Math.cos(ang) * ring[k][1], ring[k][0], Math.sin(ang) * ring[k][1]];
    const a0 = (s / 12) * Math.PI * 2, a1 = ((s + 1) / 12) * Math.PI * 2;
    bag.face([p(r, a1), p(r, a0), p(r + 1, a0), p(r + 1, a1)], STRIPES[Math.floor(s / 1) % 4]);
  }
  bag.box(-0.24, -0.95, -0.24, 0.24, -0.6, 0.24, "#a8723f");
  for (const [x, z] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) bag.box(x - 0.015, -0.6, z - 0.015, x + 0.015, 0.05, z + 0.015, "#6b4a35");
  const balloonGeometry = bag.build(), BALLOONS = [[136, 64, 11.5], [163, 70, 13], [58, 44, 12], [118, 50, 13.5]];
  const balloons = new THREE.InstancedMesh(balloonGeometry, h.cloth, BALLOONS.length);
  for (const mesh of [boats, birds, balloons]) { mesh.frustumCulled = false; mesh.castShadow = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); moving.add(mesh); }

  const flock = new THREE.Vector2(147, 90);
  return {
    update(seconds: number, dt: number, x: number, z: number) {
      runs.forEach((run, i) => {
        // Up and down the reach at a stroll, easing round at each end.
        const span = run.to - run.from, t = (seconds * 0.75 + i * 7.3) / span, there = Math.floor(t) % 2 === 0, k = t - Math.floor(t);
        const at = run.from + span * (there ? k : 1 - k), turn = Math.min(1, Math.min(k, 1 - k) * span / 1.6);
        const swing = (1 - turn) * (Math.PI / 2) * (k < 0.5 ? 1 : -1);
        dummy.position.set(at, -0.2 + Math.sin(seconds * 1.4 + i) * 0.035, centre(at) + (there ? 0.8 : -0.8) * turn + (i % 2) * 0.3);
        dummy.rotation.set(Math.sin(seconds * 1.1 + i * 2) * 0.03, (there ? 0 : Math.PI) + swing, Math.sin(seconds * 0.9 + i) * 0.02);
        dummy.scale.setScalar(1); dummy.updateMatrix(); boats.setMatrixAt(i, dummy.matrix);
      });
      boats.instanceMatrix.needsUpdate = true;
      // Two loose flocks wheel over wherever you are, catching up lazily as you walk.
      flock.x += (x - flock.x) * Math.min(1, dt * 0.25); flock.y += (z - 9 - flock.y) * Math.min(1, dt * 0.25);
      for (let i = 0; i < BIRDS; i++) {
        const side = i % 2 ? 1 : -1, a = seconds * (0.22 + side * 0.03) * side + (i >> 1) * 0.16 + (side > 0 ? 0 : 2), r = 9 + side * 3 + Math.sin(i * 5.1) * 0.9;
        dummy.position.set(flock.x + Math.cos(a) * r, 6.6 + side * 0.9 + Math.sin(i * 2.7 + seconds * 0.5) * 0.4, flock.y + Math.sin(a) * r * 0.7);
        dummy.rotation.set(0, -a + (side > 0 ? 0 : Math.PI), 0.12 * side);
        const beat = Math.sin(seconds * 7 + i * 1.3) * Math.max(0.15, Math.sin(seconds * 0.6 + i));
        dummy.scale.set(0.62, 0.62 * (0.3 + beat * 1.6), 0.62); dummy.updateMatrix(); birds.setMatrixAt(i, dummy.matrix);
      }
      birds.instanceMatrix.needsUpdate = true;
      BALLOONS.forEach(([bx, bz, by], i) => {
        dummy.position.set(bx + Math.sin(seconds * 0.05 + i * 2) * 3, by + Math.sin(seconds * 0.35 + i) * 0.5, bz + Math.cos(seconds * 0.04 + i) * 2);
        dummy.rotation.set(0, seconds * 0.06 + i, Math.sin(seconds * 0.4 + i) * 0.03); dummy.scale.setScalar(0.95); dummy.updateMatrix(); balloons.setMatrixAt(i, dummy.matrix);
      });
      balloons.instanceMatrix.needsUpdate = true;
    },
    dispose() { for (const g of [boatGeometry, birdGeometry, balloonGeometry]) g.dispose(); for (const m of [boats, birds, balloons]) m.dispose(); },
  };
}
