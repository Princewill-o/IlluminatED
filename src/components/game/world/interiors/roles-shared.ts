import * as THREE from "three";

import type { RoomDesign, RoomKit } from "./kit";
import { PALETTE, plant, wallSign } from "./props";

import { clientJob, roleStationSpots } from "@/game/core/client-jobs";
import type { WorldMap } from "@/game/core/world";

/**
 * Pieces shared by the training workplaces. Unless it says otherwise a piece stands around its own
 * middle, facing the camera (+z), about one tile deep: place it with `kit.at` or `place`.
 */
export type Draw = () => void;
export type RoleDesign = (map: WorldMap) => RoomDesign;
export type Point = [number, number, number];
export const { WOOD, INK, STEEL, WHITE } = PALETTE;
export const CARD = "#c99a63", GLASS = "#a9d8ea", CREAM = "#f4ecdd";

/** Draws each station of the job on its own tile, turned to face where the player stands, and the two plants by the door. */
export function stations(k: RoomKit, map: WorldMap, draw: Record<string, Draw>, pot = "#d9825b") {
  for (const x of [1, 16]) if (k.tile(x, 11) === "p") k.at(x + 0.5, 11.5, () => plant(k, pot, 1.2));
  const def = clientJob(map.id.replace(/^role-/, ""));
  if (!def) return;
  for (const s of roleStationSpots(def)) k.at(s.fx + 0.5, s.fy + 0.5, draw[s.id], s.fx < 2 ? Math.PI / 2 : s.fx > 15 ? -Math.PI / 2 : 0);
}
/** Stands a piece in the middle of a rectangle of tiles. */
export const place = (k: RoomKit, x: number, z: number, w: number, d: number, draw: Draw, turn = 0) => k.at(x + w / 2, z + d / 2, draw, turn);
/** The two halves of the service counter, each three tiles wide. */
export function serviceCounter(k: RoomKit, front: string, top: string, left: Draw, right: Draw, face?: (w: number) => void) {
  for (const [x, draw] of [[7.5, left], [11.5, right]] as const) k.at(x, 9.5, () => { cabinet(k, 3, front, top); face?.(3); k.at(0, 0, draw, 0, 0.85); });
}
export function title(k: RoomKit, text: string, x: number, bg: string, fg: string, w = 4.2, frame = INK, z = 1) { wallSign(k, text, x, 2.72, z, { bg, fg, w, h: 0.42 }, frame); }

// ── Shapes ──
/** A round thing lying on its side: "x" rolls across the room, "z" faces the camera. */
export function drum(k: RoomKit, colour: string, x: number, y: number, z: number, r: number, thick: number, axis: "x" | "z" = "z", glow = false, seg = 16) {
  const g = new THREE.CylinderGeometry(r, r, thick, seg);
  if (axis === "z") g.rotateX(Math.PI / 2); else g.rotateZ(Math.PI / 2);
  k.add(g.translate(x, y, z), colour, { glow });
}
/** Half a ball, flat side down (`up`) or a bowl. */
export function dome(k: RoomKit, colour: string, x: number, y: number, z: number, r: number, squash = 1, look?: { glow?: boolean }) {
  k.add(new THREE.SphereGeometry(r, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, squash, 1).translate(x, y, z), colour, look);
}
/** An upright shape cut from a sheet, drawn as [x, y] points facing the camera. */
export function cutout(k: RoomKit, colour: string, points: [number, number][], z: number, thick = 0.04, look?: { glow?: boolean }) {
  k.add(new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), { depth: thick, bevelEnabled: false }).translate(0, 0, z), colour, look);
}
/** A hose, rope or cable through some points. */
export function hose(k: RoomKit, colour: string, points: Point[], r = 0.03) { for (let i = 1; i < points.length; i++) k.bar(colour, points[i - 1], points[i], r); }
/** Black and yellow edging on the floor round a rectangle. */
export function hazard(k: RoomKit, x0: number, z0: number, x1: number, z1: number, a = "#f2c230", b = INK) {
  const line = (ax: number, az: number, bx: number, bz: number) => { const n = Math.max(1, Math.round(Math.max(bx - ax, bz - az) / 0.3)); for (let i = 0; i < n; i++) { const flat = bx - ax > bz - az, p = i / n, q = (i + 1) / n; k.rug(i % 2 ? a : b, flat ? ax + (bx - ax) * p : ax, flat ? az : az + (bz - az) * p, flat ? ax + (bx - ax) * q : bx, flat ? bz : az + (bz - az) * q); } };
  line(x0, z0, x1, z0 + 0.12); line(x0, z1 - 0.12, x1, z1); line(x0, z0 + 0.12, x0 + 0.12, z1 - 0.12); line(x1 - 0.12, z0 + 0.12, x1, z1 - 0.12);
}
export function stripes(k: RoomKit, a: string, b: string, x0: number, y0: number, x1: number, y1: number, z: number, n: number) { for (let i = 0; i < n; i++) k.box(i % 2 ? a : b, x0 + ((x1 - x0) * i) / n, y0, z, x0 + ((x1 - x0) * (i + 1)) / n, y1, z + 0.015); }

// ── Furniture ──
export function cabinet(k: RoomKit, w: number, front: string, top: string, h = 0.78, d = 0.86, handles = "#d8dde3") {
  const a = w / 2 - 0.03, z = d / 2;
  k.box(INK, -a + 0.05, 0, -z + 0.05, a - 0.05, 0.08, z - 0.08).box(front, -a, 0.08, -z, a, h, z - 0.04).soft(top, -a - 0.03, h, -z, a + 0.03, h + 0.07, z, 0.03);
  const n = Math.max(1, Math.round(w / 0.75));
  for (let i = 0; i < n; i++) { const x = -a + (2 * a * i) / n; if (i) k.box(INK, x - 0.008, 0.12, z - 0.041, x + 0.008, h - 0.04, z - 0.032); k.box(handles, x + a / n - 0.09, h - 0.14, z - 0.04, x + a / n + 0.09, h - 0.105, z - 0.005); }
}
export function table(k: RoomKit, w: number, top = WOOD, leg = INK, h = 0.7, d = 0.84) {
  const a = w / 2 - 0.04, z = d / 2;
  k.soft(top, -a, h, -z, a, h + 0.08, z, 0.03).box(leg, -a + 0.08, 0.2, -z + 0.1, a - 0.08, 0.25, z - 0.1);
  for (const x of [-a + 0.08, a - 0.15]) for (const q of [-z + 0.07, z - 0.14]) k.box(leg, x, 0, q, x + 0.07, h, q + 0.07);
}
/** Open shelving. `fill` puts something at each spot: x along the shelf, y the shelf top, which shelf, and a steady 0..1. */
export function shelves(k: RoomKit, w: number, h: number, levels: number, frame: string, board: string, fill?: (x: number, y: number, level: number, r: number) => void, step = 0.32, d = 0.78, back = true) {
  const a = w / 2 - 0.04, z = d / 2;
  for (const x of [-a, a - 0.07]) for (const q of [-z, z - 0.07]) k.box(frame, x, 0, q, x + 0.07, h, q + 0.07);
  if (back) k.box(board, -a, 0.1, -z, a, h - 0.04, -z + 0.03);
  const n = Math.max(1, Math.floor((2 * a - 0.12) / step));
  for (let l = 0; l < levels; l++) {
    const y = 0.14 + (l * (h - 0.16)) / levels;
    k.box(board, -a, y - 0.05, -z + 0.01, a, y, z - 0.01).box(frame, -a, y - 0.07, z - 0.03, a, y + 0.01, z + 0.005);
    if (fill) for (let i = 0; i < n; i++) fill((i - (n - 1) / 2) * step, y, l, k.chance(i * 3.1 + w, l * 5.7 + h));
  }
  k.box(board, -a, h - 0.03, -z, a, h, z);
}
/** A glass-fronted fridge, lit inside. */
export function fridge(k: RoomKit, w: number, colour: string, fill: (x: number, y: number, level: number, r: number) => void, h = 1.85, levels = 4, step = 0.2) {
  const a = w / 2 - 0.04;
  k.box(colour, -a, 0, -0.42, a, 0.2, 0.4).box(colour, -a, h - 0.22, -0.42, a, h, 0.42).box(colour, -a, 0.2, -0.42, -a + 0.06, h - 0.2, 0.4).box(colour, a - 0.06, 0.2, -0.42, a, h - 0.2, 0.4);
  k.box("#e4f6fc", -a + 0.06, 0.2, -0.42, a - 0.06, h - 0.22, -0.38, { glow: true });
  const n = Math.max(1, Math.floor((2 * a - 0.14) / step));
  for (let l = 0; l < levels; l++) { const y = 0.24 + (l * (h - 0.48)) / levels; k.box("#cfd9df", -a + 0.06, y - 0.03, -0.38, a - 0.06, y, 0.3); for (let i = 0; i < n; i++) fill((i - (n - 1) / 2) * step, y, l, k.chance(i * 2.3 + w, l * 3.3)); }
  for (let x = -a; x < a - 0.1; x += w > 1.2 ? (2 * a) / Math.round(w) : 2 * a) k.box("#f4f8fa", x + 0.09, 0.8, 0.4, x + 0.13, 1.25, 0.46);
}
/** A screen on its own foot, picture facing the camera. */
export function monitor(k: RoomKit, w = 0.56, h = 0.38, picture = "#8fd0f2", y = 0.12, draw?: Draw) {
  k.box(INK, -0.12, 0, -0.08, 0.12, 0.02, 0.08).box(INK, -0.025, 0, -0.03, 0.025, y + 0.05, 0.01).soft(INK, -w / 2, y, -0.03, w / 2, y + h, 0.04, 0.02).box(picture, -w / 2 + 0.03, y + 0.03, 0.04, w / 2 - 0.03, y + h - 0.03, 0.046, { glow: true });
  if (draw) k.at(0, 0.047, draw, 0, y + h / 2);
}
export function keyboard(k: RoomKit, x = 0, z = 0.24) { k.box("#e8ebef", x - 0.2, 0, z - 0.07, x + 0.2, 0.025, z + 0.07); for (let i = 0; i < 3; i++) k.box("#aeb6c0", x - 0.17, 0.025, z - 0.05 + i * 0.04, x + 0.17, 0.03, z - 0.025 + i * 0.04); k.box("#e8ebef", x + 0.26, 0, z - 0.04, x + 0.33, 0.03, z + 0.05); }
/** A shop till: screen, keys and drawer. */
export function till(k: RoomKit, colour = INK) {
  k.box(colour, -0.26, 0, -0.24, 0.26, 0.15, 0.22).box(STEEL, -0.22, 0.03, 0.22, 0.22, 0.12, 0.23).box(INK, -0.03, 0.05, 0.23, 0.03, 0.08, 0.24);
  k.at(0, -0.05, () => { k.box(colour, -0.2, 0, -0.03, 0.2, 0.3, 0.03).box("#9fe0c4", -0.17, 0.05, 0.03, 0.17, 0.27, 0.035, { glow: true }); }, 0, 0.17);
  for (let i = 0; i < 9; i++) k.box(i === 8 ? "#5fb36a" : "#f6f4ee", -0.13 + (i % 3) * 0.1, 0.15, 0.04 + Math.floor(i / 3) * 0.06, -0.06 + (i % 3) * 0.1, 0.175, 0.08 + Math.floor(i / 3) * 0.06);
}
/** A lamp on a cable from the ceiling. */
export function lamp(k: RoomKit, x: number, z: number, colour: string, drop = 2.1, r = 0.26) { k.at(x, z, () => { k.bar(INK, [0, 3, 0], [0, drop + 0.2, 0], 0.012).cyl(colour, 0, 0, drop, drop + 0.2, r, 0.08).ball("#fff1c4", 0, drop, 0, 0.1, 1, { glow: true }); }); }

// ── Things ──
export function parcel(k: RoomKit, w: number, h: number, d: number, colour = CARD, x = 0, y = 0, z = 0) {
  k.box(colour, x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2).box("#e9d3a8", x - w * 0.09, y + h, z - d / 2, x + w * 0.09, y + h + 0.006, z + d / 2).box("#e9d3a8", x - w * 0.09, y + h * 0.6, z + d / 2, x + w * 0.09, y + h, z + d / 2 + 0.006).box(WHITE, x + w * 0.16, y + h * 0.2, z + d / 2, x + w * 0.4, y + h * 0.5, z + d / 2 + 0.006);
}
export function tyre(k: RoomKit, x: number, y: number, z: number, r = 0.3, axis: "x" | "z" = "z", hub = "#cfd6de", t = 0.2) {
  drum(k, "#2a2d34", x, y, z, r, t, axis); drum(k, "#3c414b", x, y, z, r * 0.74, t + 0.02, axis); drum(k, hub, x, y, z, r * 0.56, t + 0.035, axis, false, 10); drum(k, INK, x, y, z, r * 0.16, t + 0.05, axis, false, 8);
}
export function bucket(k: RoomKit, colour: string, x = 0, z = 0, y = 0, r = 0.17, inside = "#8ecbe0") { k.cyl(colour, x, z, y, y + 0.3, r * 0.8, r).cyl(inside, x, z, y + 0.3, y + 0.305, r * 0.88).bar(STEEL, [x - r, y + 0.3, z], [x, y + 0.46, z], 0.012).bar(STEEL, [x + r, y + 0.3, z], [x, y + 0.46, z], 0.012); }
export function bottle(k: RoomKit, colour: string, x: number, y: number, z: number, h = 0.26, cap = WHITE, r = 0.05) { k.cyl(colour, x, z, y, y + h * 0.65, r, r, undefined, 7).cyl(colour, x, z, y + h * 0.65, y + h * 0.85, r, r * 0.4, undefined, 7).cyl(cap, x, z, y + h * 0.85, y + h, r * 0.45, r * 0.45, undefined, 6); }
export function crate(k: RoomKit, w: number, h: number, d: number, colour = WOOD, x = 0, y = 0, z = 0) {
  k.box("#6d4b33", x - w / 2 + 0.03, y + 0.02, z - d / 2 + 0.03, x + w / 2 - 0.03, y + h * 0.75, z + d / 2 - 0.03);
  for (let i = 0; i < 3; i++) { const q = y + 0.02 + (i * h) / 3; k.box(colour, x - w / 2, q, z + d / 2 - 0.03, x + w / 2, q + h / 3 - 0.04, z + d / 2).box(colour, x - w / 2, q, z - d / 2, x + w / 2, q + h / 3 - 0.04, z - d / 2 + 0.03).box(colour, x - w / 2, q, z - d / 2, x - w / 2 + 0.03, q + h / 3 - 0.04, z + d / 2).box(colour, x + w / 2 - 0.03, q, z - d / 2, x + w / 2, q + h / 3 - 0.04, z + d / 2); }
}
export function pallet(k: RoomKit, w = 0.94, d = 0.9) { for (const z of [-d / 2 + 0.05, 0, d / 2 - 0.05]) k.box("#a67c50", -w / 2, 0, z - 0.05, w / 2, 0.08, z + 0.05); for (let i = 0; i < 5; i++) k.box("#c39a68", -w / 2 + (i * w) / 5 + 0.01, 0.08, -d / 2, -w / 2 + ((i + 1) * w) / 5 - 0.02, 0.12, d / 2); }
export function cone(k: RoomKit, x: number, z: number, s = 1, y = 0) { k.box("#e8622c", x - 0.16 * s, y, z - 0.16 * s, x + 0.16 * s, y + 0.03, z + 0.16 * s).cyl("#e8622c", x, z, y, y + 0.42 * s, 0.12 * s, 0.025 * s).cyl(WHITE, x, z, y + 0.15 * s, y + 0.26 * s, 0.089 * s, 0.063 * s); }
export function clipboard(k: RoomKit, x = 0, z = 0, turn = 0, y = 0) { k.at(x, z, () => { k.box("#9b6b40", -0.14, 0, -0.19, 0.14, 0.02, 0.19).box(WHITE, -0.12, 0.02, -0.15, 0.12, 0.03, 0.17).box(STEEL, -0.06, 0.02, -0.2, 0.06, 0.05, -0.14); for (let i = 0; i < 5; i++) k.box("#8791a0", -0.09, 0.03, -0.09 + i * 0.05, 0.08 - (i % 2) * 0.05, 0.034, -0.075 + i * 0.05); }, turn, y); }
export function mug(k: RoomKit, colour: string, x: number, z: number, y = 0) { k.cyl(colour, x, z, y, y + 0.12, 0.05, 0.055).cyl("#5b3a26", x, z, y + 0.12, y + 0.122, 0.045).ring(colour, x + 0.065, y + 0.06, z, 0.03, 0.01); }
export function papers(k: RoomKit, x: number, z: number, y = 0, tint = WHITE) { for (let i = 0; i < 3; i++) k.at(x, z, () => k.box(i === 2 ? tint : "#dfe3e8", -0.12, 0, -0.16, 0.12, 0.015, 0.16), i * 0.14, y + i * 0.015); }
/** Fruit or any pile of round things in a dish. */
export function heap(k: RoomKit, colour: string, x: number, y: number, z: number, r: number, size = 0.05, second = colour) { for (let i = 0; i < 12; i++) { const a = i * 2.4, q = r * Math.sqrt(i / 12) * 0.85; k.ball(i % 3 ? colour : second, x + Math.cos(a) * q, y + size * 0.6 + (1 - i / 12) * size * 1.2, z + Math.sin(a) * q, size); } }

// ── Vehicles ── along x, nose to the right, standing on y = 0
export interface CarLook { paint: string; trim?: string; stripe?: string; wheels?: boolean; extra?: Draw }
export function car(k: RoomKit, { paint, trim = "#39424f", stripe, wheels = true, extra }: CarLook) {
  k.soft(paint, -1.5, 0.3, -0.64, 1.5, 0.74, 0.64, 0.14).box(trim, -1.42, 0.2, -0.6, 1.42, 0.32, 0.6);
  k.soft("#35506a", -1.0, 0.72, -0.56, 0.62, 1.14, 0.56, 0.18).soft(paint, -0.86, 1.1, -0.5, 0.46, 1.2, 0.5, 0.08);
  for (const z of [-0.56, 0.56]) for (const x of [-0.24]) k.box(paint, x - 0.04, 0.72, z - 0.02, x + 0.04, 1.12, z + 0.02);
  for (const z of [0.64]) { k.box(trim, -0.26, 0.36, z, -0.24, 0.72, z + 0.008).box(trim, 0.56, 0.36, z, 0.58, 0.72, z + 0.008).box(STEEL, -0.02, 0.6, z, 0.14, 0.63, z + 0.02).box(STEEL, -0.8, 0.6, z, -0.64, 0.63, z + 0.02); if (stripe) k.box(stripe, -1.3, 0.44, z, 1.3, 0.52, z + 0.012); }
  for (const z of [-0.42, 0.42]) k.box("#fff3c9", 1.46, 0.5, z - 0.13, 1.515, 0.63, z + 0.13, { glow: true }).box("#d43c34", -1.515, 0.5, z - 0.12, -1.46, 0.63, z + 0.12, { glow: true });
  k.box(trim, 1.49, 0.36, -0.24, 1.515, 0.58, 0.24).box(WHITE, 1.51, 0.38, -0.17, 1.525, 0.46, 0.17).box("#f2c230", -1.525, 0.38, -0.17, -1.51, 0.46, 0.17);
  for (const z of [-0.72, 0.6]) k.box(paint, 0.44, 0.74, z, 0.6, 0.86, z + 0.12);
  if (wheels) for (const x of [-0.92, 0.92]) for (const z of [-0.56, 0.56]) tyre(k, x, 0.28, z, 0.28, "z", "#cfd6de", 0.2);
  extra?.();
}
/** A delivery van, side on, with its load door towards the camera. */
export function van(k: RoomKit, paint: string, stripe: string) {
  k.soft(paint, -1.5, 0.3, -0.7, 0.75, 1.75, 0.7, 0.1).soft(paint, 0.6, 0.3, -0.68, 1.5, 0.95, 0.68, 0.14).soft("#35506a", 0.6, 0.9, -0.62, 1.2, 1.5, 0.62, 0.16).soft(paint, 0.55, 1.46, -0.62, 1.05, 1.62, 0.62, 0.08).box("#39424f", -1.42, 0.2, -0.62, 1.42, 0.32, 0.62);
  k.box(stripe, -1.45, 0.78, 0.7, 0.7, 0.98, 0.712).box(stripe, 0.7, 0.62, 0.68, 1.4, 0.74, 0.69).box("#39424f", 0.68, 0.4, 0.7, 0.7, 1.6, 0.71);
  for (const z of [-0.45, 0.45]) k.box("#fff3c9", 1.47, 0.55, z - 0.13, 1.515, 0.7, z + 0.13, { glow: true });
  for (const x of [-0.95, 0.95]) for (const z of [-0.6, 0.62]) tyre(k, x, 0.29, z, 0.29);
}
