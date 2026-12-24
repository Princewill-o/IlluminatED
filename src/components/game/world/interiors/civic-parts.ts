import * as THREE from "three";

import type { RoomKit } from "./kit";
import { PALETTE } from "./props";

/** Pieces shared by the civic rooms: low inner walls, cell bars, lettering, benches, beds. */
const { INK, STEEL, WHITE } = PALETTE;

// ── Lettering ── chunky 5-high letters built into the room mesh, so plaques cost no extra draws.
const GLYPHS: Record<string, string> = {
  A: "010 101 111 101 101", B: "110 101 110 101 110", C: "111 100 100 100 111", D: "110 101 101 101 110", E: "111 100 110 100 111", F: "111 100 110 100 100", G: "111 100 101 101 111",
  H: "101 101 111 101 101", I: "1 1 1 1 1", J: "001 001 001 101 111", K: "101 101 110 101 101", L: "100 100 100 100 111", M: "10001 11011 10101 10001 10001", N: "1001 1101 1011 1001 1001",
  O: "111 101 101 101 111", P: "111 101 111 100 100", Q: "111 101 101 111 001", R: "110 101 110 101 101", S: "111 100 111 001 111", T: "111 010 010 010 010", U: "101 101 101 101 111", V: "101 101 101 101 010",
  W: "10001 10001 10101 11011 10001", X: "101 101 010 101 101", Y: "101 101 010 010 010", Z: "111 001 010 100 111", "0": "111 101 101 101 111", "1": "1 1 1 1 1", "2": "111 001 111 100 111", "3": "111 001 011 001 111",
  "4": "101 101 111 001 001", "5": "111 100 111 001 111", "6": "111 100 111 101 111", "7": "111 001 001 010 010", "8": "111 101 111 101 111", "9": "111 101 111 001 111",
  "&": "010 101 010 101 011", ".": "0 0 0 0 1", "-": "000 000 111 000 000", "+": "000 010 111 010 000", "%": "101 001 010 100 101", "£": "011 010 111 010 111", "?": "111 001 011 000 010", "=": "000 111 000 111 000", "/": "001 001 010 100 100", "'": "1 1 0 0 0", "’": "1 1 0 0 0", " ": "00 00 00 00 00",
};
/** Words centred at (x, y), standing proud of the surface at z, h tall. */
export function letters(k: RoomKit, text: string, x: number, y: number, z: number, h: number, colour = WHITE, glow = false, depth = 0.015) {
  const p = h / 5, glyphs = [...text.toUpperCase()].map((c) => (GLYPHS[c] ?? GLYPHS[" "]).split(" "));
  let at = x - (glyphs.reduce((s, g) => s + g[0].length + 1, -1) * p) / 2;
  for (const g of glyphs) {
    g.forEach((row, r) => { for (const m of row.matchAll(/1+/g)) k.box(colour, at + m.index * p, y + h / 2 - (r + 1) * p, z, at + (m.index + m[0].length) * p, y + h / 2 - r * p, z + depth, { glow }); });
    at += (g[0].length + 1) * p;
  }
}
/** A plaque with letters on it, facing the camera. */
export function plaque(k: RoomKit, text: string, x: number, y: number, z: number, h: number, bg: string, fg = WHITE, w?: number) {
  const width = w ?? [...text.toUpperCase()].reduce((s, c) => s + (GLYPHS[c] ?? "00").split(" ")[0].length + 1, 2) * (h / 5);
  k.box(bg, x - width / 2, y - h * 0.85, z - 0.05, x + width / 2, y + h * 0.85, z);
  letters(k, text, x, y, z, h, fg);
}

// ── Inner walls ── Low and cut away (tile X), so you can see over them into the next room.
export interface Partition { colour: string; cap: string; h?: number; lower?: string; thick?: number }
export function partitions(k: RoomKit, look: (x: number, z: number) => Partition | null) {
  const { cols, rows } = k.map, solid = (x: number, z: number) => k.tile(x, z) === "X" ? look(x, z) !== null : "#W".includes(k.tile(x, z));
  for (let z = 0; z < rows; z++) for (let x = 0; x < cols; x++) {
    const p = k.tile(x, z) === "X" ? look(x, z) : null;
    if (!p) continue;
    const h = p.h ?? 1.2, t = (p.thick ?? 0.36) / 2, west = solid(x - 1, z), east = solid(x + 1, z), north = solid(x, z - 1), south = solid(x, z + 1);
    const part = (x0: number, z0: number, x1: number, z1: number) => {
      k.box(p.colour, x0, 0, z0, x1, h, z1).box(p.cap, x0 - 0.03, h, z0 - 0.03, x1 + 0.03, h + 0.07, z1 + 0.03);
      if (p.lower) k.box(p.lower, x0 - 0.012, 0, z0 - 0.012, x1 + 0.012, h * 0.5, z1 + 0.012);
    };
    const cx = x + 0.5, cz = z + 0.5;
    if (west || east) part(west ? x : cx - t, cz - t, east ? x + 1 : cx + t, cz + t);
    if (north) part(cx - t, z, cx + t, west || east ? cz - t : cz + t);
    if (south) part(cx - t, west || east ? cz + t : cz - t, cx + t, z + 1);
    if (!(west || east || north || south)) part(cx - t, cz - t, cx + t, cz + t);
  }
}

/** Cell bars from x0 to x1 along z, with rails top and bottom. */
export function bars(k: RoomKit, x0: number, x1: number, z: number, h = 2, colour = "#4d5563", step = 0.2) {
  for (const y of [0.04, h * 0.5, h]) k.box(colour, x0, y - 0.04, z - 0.05, x1, y + 0.04, z + 0.05);
  const n = Math.max(1, Math.round((x1 - x0) / step));
  for (let i = 0; i <= n; i++) k.cyl(colour, x0 + ((x1 - x0) * i) / n, z, 0, h, 0.032, 0.032, undefined, 5);
}

/** A round plate facing the camera. */
export function disc(k: RoomKit, colour: string, x: number, y: number, z: number, r: number, d = 0.03, glow = false, seg = 16) {
  k.add(new THREE.CylinderGeometry(r, r, d, seg).rotateX(Math.PI / 2).translate(x, y, z), colour, { glow });
}
/** A cylinder lying along x. */
export function roll(k: RoomKit, colour: string, x0: number, x1: number, y: number, z: number, r: number, seg = 10) {
  k.add(new THREE.CylinderGeometry(r, r, x1 - x0, seg).rotateZ(Math.PI / 2).translate((x0 + x1) / 2, y, z), colour);
}
/** A cone or dome standing up. */
export function dome(k: RoomKit, colour: string, x: number, y: number, z: number, r: number, squash = 1, glow = false) {
  k.add(new THREE.SphereGeometry(r, 16, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, squash, 1).translate(x, y, z), colour, { glow });
}
/** A flat upright shape facing the camera, from points [x, y]. */
export function panel(k: RoomKit, colour: string, points: [number, number][], z: number, d = 0.04, glow = false) {
  k.add(new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), { depth: d, bevelEnabled: false }).translate(0, 0, z), colour, { glow });
}
/** A jagged line of little bars: graphs, heart traces, string between pins. */
export function trace(k: RoomKit, colour: string, points: [number, number][], z: number, r = 0.012, glow = true) {
  for (let i = 1; i < points.length; i++) k.bar(colour, [...points[i - 1], z], [...points[i], z], r, { glow });
}

// ── Furniture ──
/** A row of waiting chairs from the tile's corner, facing the camera (turned: facing away). */
export function seatRow(k: RoomKit, w: number, seat = "#3f8f8a", frame = STEEL, away = false) {
  k.at(w / 2, 0.5, () => {
    k.box(frame, -w / 2 + 0.1, 0.3, -0.05, w / 2 - 0.1, 0.35, 0.05);
    for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) k.box(frame, x - 0.03, 0, -0.22, x + 0.03, 0.32, 0.22);
    for (let i = 0; i < w; i++) { const x = -w / 2 + i; k.soft(seat, x + 0.08, 0.35, -0.24, x + 0.92, 0.45, 0.3, 0.04).soft(seat, x + 0.08, 0.45, -0.34, x + 0.92, 0.88, -0.24, 0.03); }
  }, away ? Math.PI : 0);
}
/** A church-like bench facing away from the camera. */
export function pew(k: RoomKit, w: number, wood: string, cushion: string) {
  k.box(wood, 0.04, 0.34, 0.16, w - 0.04, 0.42, 0.74).soft(cushion, 0.12, 0.42, 0.18, w - 0.12, 0.47, 0.68, 0.02).box(wood, 0.04, 0.05, 0.74, w - 0.04, 0.92, 0.82).box(wood, 0, 0.9, 0.71, w, 0.96, 0.86);
  for (const x of [0.02, w - 0.1]) k.box(wood, x, 0, 0.12, x + 0.08, 0.62, 0.8).box(wood, x - 0.02, 0.6, 0.1, x + 0.1, 0.66, 0.84);
  for (let x = 0.5; x < w - 0.2; x += 0.5) k.box("#2b1c12", x, 0.12, 0.819, x + 0.012, 0.84, 0.826);
}
/** A flask, beaker or bottle on a bench. */
export function flask(k: RoomKit, x: number, y: number, z: number, liquid: string, s = 1) {
  k.cyl(liquid, x, z, y, y + 0.12 * s, 0.09 * s, 0.045 * s, { glow: true }).cyl("#dff1f5", x, z, y + 0.12 * s, y + 0.22 * s, 0.03 * s).cyl("#dff1f5", x, z, y + 0.22 * s, y + 0.235 * s, 0.045 * s);
}
export function microscope(k: RoomKit) {
  k.box(INK, -0.1, 0, -0.1, 0.1, 0.03, 0.12).box(WHITE, -0.03, 0.03, -0.09, 0.03, 0.3, -0.04).box(INK, -0.08, 0.13, -0.04, 0.08, 0.15, 0.1).bar(WHITE, [0, 0.2, 0.05], [0, 0.4, -0.06], 0.035).bar(INK, [0, 0.38, -0.05], [0, 0.46, -0.1], 0.03);
}
export function laptop(k: RoomKit, screen = "#9ad8f5") {
  k.box(STEEL, -0.2, 0, -0.02, 0.2, 0.02, 0.26).box(INK, -0.17, 0.02, 0.02, 0.17, 0.024, 0.16).box(STEEL, -0.2, 0.01, -0.06, 0.2, 0.29, -0.035).box(screen, -0.18, 0.035, -0.035, 0.18, 0.27, -0.03, { glow: true });
}
/** A stack of books, taller with n. */
export function books(k: RoomKit, n: number, s = 1, salt = 0) {
  const C = ["#c8503f", "#e0b04c", "#3f77a5", "#5f9a6b", "#8a6bb0", "#d9825b"];
  let y = 0;
  for (let i = 0; i < n; i++) { const c = C[(i + salt) % 6], w = (0.32 + ((i * 7 + salt) % 4) * 0.03) * s, d = 0.24 * s, h = 0.065 * s; const o = ((i * 5 + salt) % 3 - 1) * 0.025 * s; k.box(c, o - w / 2, y, -d / 2, o + w / 2, y + h, d / 2).box("#f7f0df", o - w / 2 + 0.02 * s, y + h * 0.18, -d / 2 + 0.01, o + w / 2 + 0.004, y + h * 0.82, d / 2 + 0.004); y += h; }
}
export function globe(k: RoomKit, r = 0.3, stand = "#8a5c38") {
  k.cyl(stand, 0, 0, 0, 0.05, r * 0.7, r * 0.5).cyl(stand, 0, 0, 0.05, 0.16, 0.03);
  k.ring("#d6b36a", 0, 0.16 + r, 0, r * 1.12, 0.018);
  k.ball("#4c9fc9", 0, 0.16 + r, 0, r);
  for (const [a, b, c] of [[0.4, 0.5, 0.75], [-0.55, 0.2, 0.8], [0.1, -0.5, 0.82], [-0.2, 0.8, 0.5]]) k.ball("#74b06a", a * r * 0.75, 0.16 + r + b * r * 0.75, c * r * 0.75, r * 0.38);
}
/** Tall leaning ladder. */
export function ladder(k: RoomKit, h: number, colour = "#a9774a", w = 0.4, lean = 0.35) {
  for (const x of [-w / 2, w / 2]) k.bar(colour, [x, 0, lean], [x, h, 0], 0.025);
  for (let y = 0.2; y < h - 0.05; y += 0.25) k.bar(colour, [-w / 2, y, lean * (1 - y / h)], [w / 2, y, lean * (1 - y / h)], 0.018);
}
/** A classical column. */
export function column(k: RoomKit, x: number, z: number, y0: number, y1: number, r: number, colour: string) {
  k.box(colour, x - r * 1.35, y0, z - r * 1.35, x + r * 1.35, y0 + 0.1, z + r * 1.35).cyl(colour, x, z, y0 + 0.1, y0 + 0.17, r * 1.2, r).cyl(colour, x, z, y0 + 0.17, y1 - 0.16, r, r * 0.86, undefined, 12).cyl(colour, x, z, y1 - 0.16, y1 - 0.08, r * 0.86, r * 1.2).box(colour, x - r * 1.35, y1 - 0.08, z - r * 1.35, x + r * 1.35, y1, z + r * 1.35);
}
/** A doormat and low posts marking the way out where the room has no door in its front wall. */
export function wayOut(k: RoomKit, x: number, z: number, w: number, colour: string) {
  k.rug(INK, x, z, x + w, z + 0.95, 0.025).rug(colour, x + 0.08, z + 0.08, x + w - 0.08, z + 0.87, 0.03);
  for (const p of [x - 0.12, x + w + 0.02]) k.box(colour, p, 0, z + 0.86, p + 0.1, 1.15, z + 0.98).ball("#ffe9b0", p + 0.05, 1.22, z + 0.92, 0.1, 1, { glow: true });
}
