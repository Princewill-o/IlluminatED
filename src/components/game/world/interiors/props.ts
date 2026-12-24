import * as THREE from "three";

import type { RoomKit, SignOptions } from "./kit";

/**
 * Furniture shared by many rooms. Each stands on its own origin at floor level facing the camera (+z),
 * unless it takes a run of tiles. Place with `kit.at(x, z, () => plant(kit), turn)`.
 */
const WOOD = "#b98a5a", INK = "#2b3340", STEEL = "#b8c0ca", WHITE = "#f6f4ee";

export function plant(k: RoomKit, pot = "#d9825b", tall = 1) {
  k.cyl(pot, 0, 0, 0, 0.32, 0.17, 0.23).cyl("#5b4030", 0, 0, 0.3, 0.33, 0.2);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, r = 0.14; k.ball(i % 2 ? "#4f9458" : "#65ad63", Math.cos(a) * r, 0.52 * tall + (i % 3) * 0.12, Math.sin(a) * r, 0.17); }
  k.ball("#74bd6c", 0, 0.86 * tall, 0, 0.18);
}
export function officeChair(k: RoomKit, colour = "#3f5f8f") {
  k.cyl(INK, 0, 0, 0.04, 0.09, 0.22, 0.18).cyl(STEEL, 0, 0, 0.09, 0.34, 0.035).soft(colour, -0.22, 0.34, -0.2, 0.22, 0.43, 0.22).soft(colour, -0.2, 0.46, 0.17, 0.2, 0.9, 0.25);
}
export function chair(k: RoomKit, colour = WOOD, seat = colour) {
  for (const x of [-0.17, 0.17]) for (const z of [-0.15, 0.17]) k.box(colour, x - 0.025, 0, z - 0.025, x + 0.025, z > 0 ? 0.85 : 0.36, z + 0.025);
  k.box(seat, -0.21, 0.36, -0.19, 0.21, 0.42, 0.2).box(colour, -0.2, 0.62, 0.15, 0.2, 0.85, 0.19);
}
export function stool(k: RoomKit, colour = "#c8503f", h = 0.52) { k.cyl(INK, 0, 0, 0, 0.04, 0.18).cyl(STEEL, 0, 0, 0.04, h, 0.03).cyl(colour, 0, 0, h, h + 0.07, 0.19, 0.17); }
/** A computer: screen towards -z's sitter by default, so turn it to face its chair. */
export function computer(k: RoomKit, screen = "#8fd0f2") {
  k.box(INK, -0.1, 0, -0.06, 0.1, 0.02, 0.06).box(INK, -0.02, 0.02, -0.02, 0.02, 0.14, 0.02).soft(INK, -0.25, 0.12, -0.02, 0.25, 0.46, 0.03, 0.02).box(screen, -0.22, 0.15, 0.03, 0.22, 0.43, 0.036, { glow: true });
  k.box("#e8ebef", -0.18, 0, 0.14, 0.18, 0.02, 0.26).box("#e8ebef", 0.23, 0, 0.16, 0.29, 0.025, 0.25);
}
/** A desk filling a run of tiles, from its top-left corner. */
export function desk(k: RoomKit, w: number, d = 1, top = WOOD, frame = INK) {
  k.box(top, 0.05, 0.56, 0.1, w - 0.05, 0.62, d - 0.08);
  for (const x of [0.12, w - 0.18]) k.box(frame, x, 0, 0.16, x + 0.06, 0.56, d - 0.16);
  k.box(frame, 0.12, 0.3, 0.14, w - 0.12, 0.54, 0.17).box(WHITE, w - 0.5, 0.1, 0.2, w - 0.2, 0.54, d - 0.16).box(STEEL, w - 0.42, 0.42, d - 0.16, w - 0.28, 0.44, d - 0.14);
}
export function counter(k: RoomKit, w: number, d = 1, front = "#496f86", top = "#efe7d8", h = 0.78) {
  k.box(front, 0.04, 0.08, 0.1, w - 0.04, h, d - 0.08).box(INK, 0.08, 0, 0.16, w - 0.08, 0.08, d - 0.14).soft(top, -0.01, h, 0.03, w + 0.01, h + 0.07, d, 0.03);
}
export function sofa(k: RoomKit, w: number, colour = "#4c7d8c", cushion = "#6d9daa") {
  k.soft(colour, 0.04, 0.1, 0.12, w - 0.04, 0.36, 0.9).soft(colour, 0.04, 0.3, 0.06, w - 0.04, 0.8, 0.3);
  for (const x of [0.04, w - 0.2]) k.soft(colour, x, 0.2, 0.1, x + 0.16, 0.56, 0.9);
  const seats = Math.max(1, Math.round(w - 0.3));
  for (let i = 0; i < seats; i++) { const s = (w - 0.44) / seats; k.soft(cushion, 0.22 + i * s, 0.34, 0.3, 0.2 + (i + 1) * s, 0.45, 0.88); }
}
export function bookcase(k: RoomKit, w: number, wood = "#8f6644", h = 1.8) {
  k.box(wood, 0.03, 0, 0.08, w - 0.03, h, 0.2);
  for (const x of [0.03, w - 0.09]) k.box(wood, x, 0, 0.1, x + 0.06, h, 0.6);
  const COLOURS = ["#c8503f", "#e0b04c", "#4b7fa8", "#5f9a6b", "#8a6bb0", "#efe6d3", "#d9825b"];
  for (let s = 0; s < 4; s++) {
    const y = 0.06 + s * ((h - 0.1) / 4);
    k.box(wood, 0.05, y - 0.05, 0.1, w - 0.05, y, 0.6);
    for (let x = 0.13; x < w - 0.2;) { const r = k.chance(x * 9, s, w), t = 0.05 + r * 0.05; if (r > 0.12) k.box(COLOURS[Math.floor(r * 97) % 7], x, y, 0.24, x + t, y + 0.24 + r * 0.09, 0.52); x += t + 0.008; }
  }
  k.box(wood, 0.02, h - 0.05, 0.08, w - 0.02, h, 0.62);
}
export function roundTable(k: RoomKit, r = 0.42, top = WOOD, h = 0.56) { k.cyl(INK, 0, 0, 0, 0.04, r * 0.55).cyl(INK, 0, 0, 0.04, h, 0.04).cyl(top, 0, 0, h, h + 0.05, r, r, undefined, 14); }
export function pendant(k: RoomKit, shade = "#e0b04c", drop = 2.2) { k.bar(INK, [0, 3, 0], [0, drop + 0.2, 0], 0.012).cyl(shade, 0, 0, drop, drop + 0.2, 0.24, 0.07).ball("#fff1c4", 0, drop, 0, 0.09, 1, { glow: true }); }
export function floorLamp(k: RoomKit, shade = "#f2ddb0") { k.cyl(INK, 0, 0, 0, 0.04, 0.17).cyl(INK, 0, 0, 0.04, 1.35, 0.02).cyl(shade, 0, 0, 1.3, 1.62, 0.22, 0.15, { glow: true }); }
export function bin(k: RoomKit, colour = "#5b6675") { k.cyl(colour, 0, 0, 0, 0.42, 0.14, 0.18).cyl(INK, 0, 0, 0.42, 0.46, 0.19); }
/** A framed board on the back wall at tile row `z` (the wall's face), with a border. */
export function wallSign(k: RoomKit, text: string, x: number, y: number, z: number, o: SignOptions, frame = INK) { k.box(frame, x - o.w / 2 - 0.05, y - o.h / 2 - 0.05, z, x + o.w / 2 + 0.05, y + o.h / 2 + 0.05, z + 0.04); k.sign(text, x, y, z + 0.05, o); }
/** A wall clock with hands that move. */
export function wallClock(k: RoomKit, x: number, y: number, z: number, rim = INK) {
  k.at(x, z, () => { k.add(turned(0.24, 0.05), rim).add(turned(0.205, 0.07), WHITE); }, 0, y);
  k.moving(x, y, z + 0.045, (m) => m.box(INK, -0.012, 0, 0, 0.012, 0.17, 0.012), (o, t) => { o.rotation.z = -t * 0.1; });
}
const turned = (r: number, d: number) => new THREE.CylinderGeometry(r, r, d, 18).rotateX(Math.PI / 2);
/** People sitting or standing are placed by the game, not here. */
export const PALETTE = { WOOD, INK, STEEL, WHITE };
