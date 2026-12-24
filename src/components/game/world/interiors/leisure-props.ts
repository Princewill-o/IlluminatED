import * as THREE from "three";

import type { RoomKit, Tick } from "./kit";
import { PALETTE } from "./props";

/** Things that shops, restaurants, hotels, stations and the airport share. Same conventions as props.ts. */
const { INK, STEEL, WHITE, WOOD } = PALETTE;
const TAU = Math.PI * 2;
export const pick = <T>(list: readonly T[], n: number): T => list[Math.floor(n * 997) % list.length];

// ── Small lettering ── drawn as part of the room mesh, so prices, menus and labels cost no extra draws.
const FONT: Record<string, string> = {
  A: "7E1111117E", B: "7F49494936", C: "3E41414122", D: "7F4141221C", E: "7F49494941", F: "7F09090901", G: "3E4149497A", H: "7F0808087F", I: "00417F4100", J: "2040413F01",
  K: "7F08142241", L: "7F40404040", M: "7F020C027F", N: "7F0408107F", O: "3E4141413E", P: "7F09090906", Q: "3E4151215E", R: "7F09192946", S: "4649494931", T: "01017F0101",
  U: "3F4040403F", V: "1F2040201F", W: "3F4038403F", X: "6314081463", Y: "0708700807", Z: "6151494543", 0: "3E5149453E", 1: "00427F4000", 2: "4261514946", 3: "2141454B31",
  4: "1814127F10", 5: "2745454539", 6: "3C4A494930", 7: "0171090503", 8: "3649494936", 9: "064949291E", ".": "0060600000", ",": "0050300000", "-": "0808080808", "!": "00005F0000",
  "&": "3649552250", "'": "0005030000", "/": "2010080402", ":": "0036360000", "+": "08083E0808", "£": "487E494942", "%": "2313086462", ">": "0041221408", "<": "0814224100", "?": "0201510906",
};
export interface TextLook { glow?: boolean; align?: "left" | "centre" | "right"; /** Lying on the floor, read from the south. */ flat?: boolean }
export const textWidth = (words: string, h: number) => (words.length * 6 - 1) * (h / 7);
/** Letters `h` tall, centred on (x, y) by default, just in front of z. */
export function text(k: RoomKit, words: string, x: number, y: number, z: number, h: number, colour: string, look: TextLook = {}) {
  const u = h / 7, total = textWidth(words, h), x0 = x - (look.align === "left" ? 0 : look.align === "right" ? total : total / 2), p: number[] = [];
  [...words.toUpperCase()].forEach((letter, i) => {
    const columns = FONT[letter];
    if (!columns) return;
    for (let c = 0; c < 5; c++) {
      const bits = parseInt(columns.slice(c * 2, c * 2 + 2), 16), a = x0 + (i * 6 + c) * u, b = a + u * 1.04;
      for (let r = 0; r < 7; r++) {
        if (!(bits >> r & 1)) continue;
        let e = r; while (e < 6 && bits >> (e + 1) & 1) e++;
        const top = h / 2 - r * u, low = h / 2 - (e + 1) * u;
        p.push(a, low, 0, b, low, 0, b, top, 0, a, low, 0, b, top, 0, a, top, 0); r = e;
      }
    }
  });
  if (!p.length) return;
  const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  if (look.flat) g.rotateX(-Math.PI / 2);
  k.add(g.translate(0, y, z), colour, look);
}

// ── Movement ──
/** Moves a part from where it was placed: `move` gets offsets to add. */
export const from = (move: (o: THREE.Group, home: THREE.Vector3, t: number, near: number) => void): Tick => {
  let home: THREE.Vector3 | null = null;
  return (o, t, _dt, near) => { home ??= o.position.clone(); move(o, home, t, near); };
};
export const spin = (speed = 0.8): Tick => (o, t) => { o.rotation.y = t * speed; };
export const sway = (amount = 0.05, speed = 1.6): Tick => (o, t) => { o.rotation.z = Math.sin(t * speed) * amount; };
/** A belt's load, sliding one `gap` and starting again; hide both ends. */
export const conveyor = (gap: number, speed = 0.35): Tick => from((o, home, t) => { o.position.x = home.x + ((t * speed) % gap); });
/** Steam or smoke: puffs that rise, swell and vanish. */
export function steam(k: RoomKit, x: number, y: number, z: number, size = 1, colour = "#ffffff") {
  k.moving(x, y, z, (m) => { m.ball(colour, 0, 0, 0, 0.055 * size).ball(colour, 0.05 * size, 0.1 * size, 0.01, 0.045 * size).ball(colour, -0.03 * size, 0.19 * size, 0, 0.035 * size); }, from((o, home, t) => {
    const p = (t * 0.45 + x * 0.37) % 1; o.position.y = home.y + p * 0.42 * size; o.position.x = home.x + Math.sin(t * 2 + x) * 0.03; o.scale.setScalar(Math.max(0.01, Math.sin(p * Math.PI)));
  }));
}
/** Flames that lick about. */
export function flames(k: RoomKit, x: number, y: number, z: number, w = 0.7, h = 0.5) {
  k.moving(x, y, z, (m) => {
    for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * w; m.cyl("#ff8a2b", a, 0, 0, h * (0.7 + ((i * 3) % 4) * 0.12), 0.11, 0.005, { glow: true }, 6); m.cyl("#ffd75e", a, 0.05, 0, h * (0.38 + ((i * 3) % 4) * 0.08), 0.065, 0.005, { glow: true }, 6); }
  }, (o, t) => { o.scale.y = 0.85 + Math.sin(t * 9) * 0.12 + Math.sin(t * 14.3) * 0.08; o.rotation.z = Math.sin(t * 5) * 0.05; });
}

// ── Food and drink ── each sits on y = 0
export function burger(k: RoomKit, s = 1) {
  k.cyl("#d99a4e", 0, 0, 0, 0.05 * s, 0.13 * s, 0.14 * s).cyl("#6e3f26", 0, 0, 0.05 * s, 0.095 * s, 0.145 * s).box("#ffc93c", -0.13 * s, 0.095 * s, -0.13 * s, 0.13 * s, 0.108 * s, 0.13 * s);
  k.cyl("#7dbb4a", 0, 0, 0.108 * s, 0.13 * s, 0.155 * s).cyl("#dd4a35", 0, 0, 0.13 * s, 0.15 * s, 0.135 * s).cyl("#e3a758", 0, 0, 0.15 * s, 0.2 * s, 0.145 * s, 0.13 * s).cyl("#e9b266", 0, 0, 0.2 * s, 0.25 * s, 0.13 * s, 0.07 * s);
  for (let i = 0; i < 7; i++) k.box("#fff3d6", Math.cos(i * 2.4) * 0.08 * s - 0.008 * s, 0.215 * s, Math.sin(i * 2.4) * 0.08 * s - 0.008 * s, Math.cos(i * 2.4) * 0.08 * s + 0.012 * s, 0.242 * s, Math.sin(i * 2.4) * 0.08 * s + 0.008 * s);
}
export function fries(k: RoomKit, box = "#2f8f8a", s = 1) {
  k.cyl(box, 0, 0, 0, 0.13 * s, 0.05 * s, 0.085 * s, undefined, 4);
  for (let i = 0; i < 9; i++) { const a = (i % 3 - 1) * 0.034 * s, b = (Math.floor(i / 3) - 1) * 0.03 * s; k.box("#ffd257", a - 0.011 * s, 0.09 * s, b - 0.011 * s, a + 0.011 * s, (0.2 + ((i * 5) % 4) * 0.022) * s, b + 0.011 * s); }
}
export function cup(k: RoomKit, colour = "#dd4a35", s = 1, lid = WHITE) { k.cyl(colour, 0, 0, 0, 0.17 * s, 0.045 * s, 0.062 * s).cyl(lid, 0, 0, 0.17 * s, 0.19 * s, 0.068 * s).cyl("#f6f4ee", 0.02 * s, 0, 0.19 * s, 0.27 * s, 0.008 * s, 0.008 * s, undefined, 5); }
export function mug(k: RoomKit, colour = WHITE) { k.cyl(colour, 0, 0, 0, 0.018, 0.1).cyl(colour, 0, 0, 0.018, 0.11, 0.045, 0.06).cyl("#6b4126", 0, 0, 0.11, 0.114, 0.05); }
export function plate(k: RoomKit) { k.cyl(WHITE, 0, 0, 0, 0.02, 0.1, 0.15); }
export function pizza(k: RoomKit, r = 0.3, tray = "#c9ced6") {
  k.cyl(tray, 0, 0, 0, 0.012, r * 1.12, r * 1.12, undefined, 16).cyl("#d99a4e", 0, 0, 0.012, 0.045, r, r * 0.97, undefined, 16).cyl("#e2553a", 0, 0, 0.045, 0.05, r * 0.86, r * 0.86, undefined, 16).cyl("#ffdc7a", 0, 0, 0.05, 0.056, r * 0.78, r * 0.78, undefined, 14);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, d = r * (0.2 + (i % 4) * 0.15); if (i % 3 === 2) k.box("#4f9a45", Math.cos(a) * d - 0.02, 0.056, Math.sin(a) * d - 0.012, Math.cos(a) * d + 0.02, 0.066, Math.sin(a) * d + 0.012); else k.cyl("#c23a2b", Math.cos(a) * d, Math.sin(a) * d, 0.056, 0.066, r * 0.11, r * 0.11, undefined, 8); }
}
export function drumstick(k: RoomKit, s = 1) { k.bar("#f7ecd6", [-0.02 * s, 0.05 * s, 0], [-0.22 * s, 0.05 * s, 0], 0.022 * s).ball("#f7ecd6", -0.22 * s, 0.07 * s, 0, 0.03 * s).ball("#f7ecd6", -0.22 * s, 0.03 * s, 0, 0.03 * s).ball("#c87930", 0.06 * s, 0.075 * s, 0, 0.1 * s, 0.8).ball("#d98b3c", -0.02 * s, 0.065 * s, 0, 0.065 * s, 0.85); }
export function croissant(k: RoomKit) { for (let i = -2; i <= 2; i++) k.ball(i % 2 ? "#d18a3c" : "#e09c4a", i * 0.045, 0.045 - Math.abs(i) * 0.006, Math.abs(i) * 0.02, 0.05 - Math.abs(i) * 0.01); }
export function cake(k: RoomKit, icing = "#f3a6b8", sponge = "#8a5232", r = 0.13) { k.cyl(WHITE, 0, 0, 0, 0.1, 0.03).cyl(WHITE, 0, 0, 0.1, 0.115, r * 1.25).cyl(sponge, 0, 0, 0.115, 0.2, r).cyl(icing, 0, 0, 0.2, 0.235, r * 1.05, r); for (let i = 0; i < 6; i++) k.ball("#d6343f", Math.cos(i * TAU / 6) * r * 0.75, 0.25, Math.sin(i * TAU / 6) * r * 0.75, 0.024); }
/** A tray meal. `meal` draws the main thing. */
export function tray(k: RoomKit, colour: string, meal: () => void, drink = "#2f8f8a") { k.box(colour, -0.24, 0, -0.16, 0.24, 0.02, 0.16).box(WHITE, -0.2, 0.02, -0.12, 0.2, 0.024, 0.12); k.at(-0.09, 0.01, meal, 0, 0.024); k.at(0.15, -0.04, () => cup(k, drink), 0, 0.024); }

// ── Dining furniture ── from the top-left corner of its tiles
export interface Dining { seat: string; back: string; top: string; edge?: string; /** Puts food or decorations on a table: index says which. */ lay?: (k: RoomKit, index: number) => void }
/** Two facing benches and a table in a 2 by 2 space. */
export function booth(k: RoomKit, d: Dining, w = 2, depth = 2) {
  for (const side of [0, 1]) k.at(side ? w : 0, side ? depth : 0, () => {
    k.soft(d.back, 0.03, 0.05, 0.1, 0.24, 1.02, depth - 0.1, 0.07).box(INK, 0.1, 0, 0.16, 0.56, 0.1, depth - 0.16).soft(d.seat, 0.2, 0.1, 0.12, 0.62, 0.42, depth - 0.12, 0.07);
    for (let i = 1; i < 4; i++) k.box(d.edge ?? WHITE, 0.236, 0.5, 0.1 + i * (depth - 0.2) / 4 - 0.012, 0.246, 0.94, 0.1 + i * (depth - 0.2) / 4 + 0.012);
  }, side ? Math.PI : 0);
  k.cyl(INK, w / 2, depth / 2, 0, 0.04, 0.24).cyl(STEEL, w / 2, depth / 2, 0.04, 0.6, 0.05).soft(d.top, w / 2 - 0.36, 0.6, 0.2, w / 2 + 0.36, 0.66, depth - 0.2, 0.05).box(d.edge ?? WHITE, w / 2 - 0.37, 0.61, 0.24, w / 2 + 0.37, 0.635, depth - 0.24);
  k.at(w / 2, 0.62, () => d.lay?.(k, 0), 0, 0.665); k.at(w / 2, depth - 0.62, () => d.lay?.(k, 1), 0, 0.665);
}
export function diningChair(k: RoomKit, frame: string, seat: string) {
  for (const x of [-0.15, 0.15]) for (const z of [-0.13, 0.15]) k.box(frame, x - 0.02, 0, z - 0.02, x + 0.02, 0.38, z + 0.02);
  k.soft(seat, -0.2, 0.36, -0.18, 0.2, 0.44, 0.2, 0.05).soft(seat, -0.19, 0.54, 0.15, 0.19, 0.86, 0.21, 0.05);
  for (const x of [-0.13, 0.13]) k.box(frame, x - 0.015, 0.42, 0.165, x + 0.015, 0.6, 0.19);
}
/** A square table for four with its chairs in a 2 by 2 space. */
export function tableForFour(k: RoomKit, d: Dining, round = false) {
  for (const x of [0.64, 1.36]) { k.at(x, 0.3, () => diningChair(k, d.back, d.seat), Math.PI); k.at(x, 1.7, () => diningChair(k, d.back, d.seat)); }
  k.cyl(INK, 1, 1, 0, 0.04, 0.3).cyl(STEEL, 1, 1, 0.04, 0.6, 0.05);
  if (round) k.cyl(d.top, 1, 1, 0.6, 0.66, 0.62, 0.62, undefined, 18); else k.soft(d.top, 0.3, 0.6, 0.52, 1.7, 0.66, 1.48, 0.06).box(d.edge ?? WHITE, 0.29, 0.61, 0.57, 1.71, 0.635, 1.43);
  k.at(0.66, 1, () => d.lay?.(k, 0), 0, 0.665); k.at(1.34, 1, () => d.lay?.(k, 1), 0, 0.665);
}
/** A window bar with its stools standing on the row behind it. `w` tiles wide; the stools take the first row, the bar the second. */
export function windowBar(k: RoomKit, w: number, top: string, front: string, seat: string) {
  for (let i = 0; i < w; i++) k.cyl(INK, i + 0.5, 0.55, 0, 0.04, 0.2).cyl(STEEL, i + 0.5, 0.55, 0.04, 0.6, 0.035).cyl(seat, i + 0.5, 0.55, 0.6, 0.69, 0.22, 0.2).ring(STEEL, i + 0.5, 0.22, 0.55, 0.14, 0.014, true);
  k.box(front, 0.08, 0, 1.3, w - 0.08, 0.82, 1.7).soft(top, 0, 0.82, 1.08, w, 0.9, 1.9, 0.05).box(INK, 0.1, 0, 1.26, w - 0.1, 0.08, 1.74);
  for (let i = 0; i < w; i++) k.box(top, i + 0.44, 0.14, 1.7, i + 0.56, 0.78, 1.71);
}

// ── Shop fittings ──
const GOODS = ["#e0503f", "#f2b53a", "#3f86c6", "#58a65c", "#8f67b8", "#f08a3c", "#f3ead4", "#2f8f8a", "#d9608c"];
export type Stock = "boxes" | "tins" | "bottles" | "bags" | "mixed";
/** A shelf's worth of packets from x0 to x1 standing at height y between z0 and z1. Blocks of one product, like a real shelf. */
export function goods(k: RoomKit, seed: number, x0: number, x1: number, y: number, z0: number, z1: number, max = 0.34, stock: Stock = "mixed", colours: readonly string[] = GOODS) {
  for (let x = x0 + 0.02, n = 0; x < x1 - 0.08; n++) {
    const r = k.chance(seed, n), colour = pick(colours, r), kind = stock === "mixed" ? pick(["boxes", "tins", "bottles", "bags"] as const, k.chance(seed, n, 3)) : stock;
    const w = kind === "boxes" ? 0.12 + r * 0.06 : kind === "bags" ? 0.17 : 0.1, h = max * (0.62 + k.chance(seed, n, 5) * 0.34);
    for (let i = 0; i < 2 + Math.floor(r * 2.9) && x + w < x1; i++, x += w + 0.012) {
      const cx = x + w / 2, cz = z1 - 0.07;
      const label = (x0: number, x1: number, y0: number, y1: number) => k.add(new THREE.PlaneGeometry(x1 - x0, y1 - y0).translate((x0 + x1) / 2, (y0 + y1) / 2, z1 + 0.004), WHITE);
      if (kind === "boxes") { k.box(colour, x, y, z0, x + w, y + h, z1); label(x + w * 0.2, x + w * 0.8, y + h * 0.35, y + h * 0.7); }
      else if (kind === "bags") { k.soft(colour, x, y, z0, x + w, y + h * 0.9, z1, 0.05); label(x + w * 0.25, x + w * 0.75, y + h * 0.3, y + h * 0.55); }
      else if (kind === "tins") k.cyl(colour, cx, cz, y, y + max * 0.4, 0.046, 0.046, undefined, 6).cyl(colour, cx, cz, y + max * 0.43, y + max * 0.82, 0.046, 0.046, undefined, 6);
      else k.cyl(colour, cx, cz, y, y + h * 0.8, 0.045, 0.032, undefined, 6).cyl(WHITE, cx, cz, y + h * 0.8, y + h * 0.95, 0.02, 0.02, undefined, 4);
    }
    x += 0.025;
  }
}
/** Shop shelving `w` wide and one tile deep. The front carries every packet; the back, which you rarely see, plain blocks. */
export function shelfUnit(k: RoomKit, w: number, o: { h?: number; frame?: string; strip?: string; stock?: Stock; colours?: readonly string[]; both?: boolean; seed?: number; rows?: number } = {}) {
  const h = o.h ?? 1.45, frame = o.frame ?? "#e7ebef", strip = o.strip ?? "#f2b53a", rows = o.rows ?? 3, both = o.both ?? true, mid = both ? 0.5 : 0.18, gap = (h - 0.14) / rows, seed = o.seed ?? 1;
  k.box(frame, 0.03, 0.1, mid - 0.03, w - 0.03, h, mid + 0.03).box("#8f99a6", 0.04, 0, both ? 0.1 : 0.12, w - 0.04, 0.1, 0.9);
  for (const x of [0.02, w - 0.08]) k.box(frame, x, 0, both ? 0.12 : 0.14, x + 0.06, h, 0.88);
  for (let s = 0; s < rows; s++) {
    const y = 0.12 + s * gap;
    k.box("#fbfcfd", 0.05, y - 0.03, both ? 0.08 : 0.16, w - 0.05, y, 0.92).box(strip, 0.05, y - 0.05, 0.92, w - 0.05, y + 0.005, 0.935);
    for (let i = 0.3; i < w - 0.2; i += 0.55) k.box(WHITE, i, y - 0.042, 0.935, i + 0.12, y - 0.004, 0.94);
    goods(k, seed + s * 7, 0.1, w - 0.1, y, mid + 0.06, 0.88, gap * 0.92, o.stock, o.colours);
    if (both) { k.box(strip, 0.05, y - 0.05, 0.065, w - 0.05, y + 0.005, 0.08); for (let x = 0.12; x < w - 0.3; x += 0.36) k.box(pick(o.colours ?? GOODS, k.chance(seed + s, x)), x, y, 0.12, x + 0.32, y + gap * 0.7, 0.42); }
  }
  k.box(frame, 0.01, h, both ? 0.1 : 0.12, w - 0.01, h + 0.04, both ? 0.9 : 0.6);
}
/** A lit drinks or dairy cabinet with glass-look doors, against the back wall. */
export function fridge(k: RoomKit, w: number, frame = "#3b4654", o: { seed?: number; stock?: Stock; colours?: readonly string[]; h?: number } = {}) {
  const h = o.h ?? 1.95, seed = o.seed ?? 4;
  k.box(frame, 0.02, 0, 0.02, w - 0.02, h, 0.3).box(frame, 0.02, 0, 0.3, w - 0.02, 0.22, 0.86).box(frame, 0.02, h - 0.2, 0.3, w - 0.02, h, 0.86).box("#d8f3ff", 0.06, 0.22, 0.3, w - 0.06, h - 0.2, 0.32, { glow: true });
  for (let s = 0; s < 3; s++) { const y = 0.24 + s * ((h - 0.44) / 3); k.box("#c6d3dc", 0.06, y - 0.02, 0.32, w - 0.06, y, 0.78); goods(k, seed + s * 5, 0.1, w - 0.1, y, 0.4, 0.74, (h - 0.44) / 3 * 0.86, o.stock ?? "bottles", o.colours); }
  for (let x = 0; x <= w + 0.01; x += w / Math.max(1, Math.round(w))) { const a = Math.min(w - 0.07, Math.max(0.02, x - 0.025)); k.box(frame, a, 0.2, 0.8, a + 0.05, h, 0.88); if (x < w - 0.1) k.box(STEEL, a + 0.12, 0.75, 0.88, a + 0.15, 1.3, 0.92); }
  k.box("#eafaff", 0.06, h - 0.24, 0.72, w - 0.06, h - 0.2, 0.78, { glow: true });
}
/** An open chest full of frozen food. */
export function freezerChest(k: RoomKit, w: number, d = 1, body = "#dfe8ef", trim = "#3f86c6", seed = 9) {
  k.soft(body, 0.03, 0.04, 0.05, w - 0.03, 0.62, d - 0.05, 0.05).box(trim, 0.03, 0.3, d - 0.052, w - 0.03, 0.42, d - 0.04).box("#c8f0ff", 0.12, 0.56, 0.14, w - 0.12, 0.625, d - 0.14, { glow: true });
  for (let x = 0.16, i = 0; x < w - 0.3; x += 0.26, i++) for (let z = 0.18, j = 0; z < d - 0.3; z += 0.24, j++) k.soft(pick(GOODS, k.chance(i, j, seed)), x, 0.6, z, x + 0.22, 0.68 + k.chance(i, j, 2) * 0.06, z + 0.2, 0.03);
  k.box(WHITE, 0.03, 0.62, 0.05, w - 0.03, 0.7, 0.13).box(WHITE, 0.03, 0.62, d - 0.13, w - 0.03, 0.7, d - 0.05).box(WHITE, 0.03, 0.62, 0.05, 0.11, 0.7, d - 0.05).box(WHITE, w - 0.11, 0.62, 0.05, w - 0.03, 0.7, d - 0.05);
}
/** Till with a screen, keys and card reader on y = 0. */
export function till(k: RoomKit, colour = INK, screen = "#8ff0c8") {
  k.soft(colour, -0.2, 0, -0.14, 0.2, 0.1, 0.18, 0.03).box(colour, -0.03, 0.08, -0.1, 0.03, 0.22, -0.05).soft(colour, -0.19, 0.18, -0.1, 0.19, 0.42, -0.04, 0.02).box(screen, -0.16, 0.21, -0.042, 0.16, 0.39, -0.035, { glow: true });
  for (let i = 0; i < 9; i++) k.box(i === 8 ? "#58a65c" : WHITE, -0.14 + (i % 3) * 0.07, 0.1, 0.0 + Math.floor(i / 3) * 0.05, -0.09 + (i % 3) * 0.07, 0.112, 0.035 + Math.floor(i / 3) * 0.05);
  k.soft(INK, 0.1, 0.1, 0.02, 0.17, 0.14, 0.15, 0.01);
}
/** A checkout with a moving belt, scanner, till and packing end. */
export function checkout(k: RoomKit, w: number, colour: string, number: string, o: { z?: number; load?: boolean } = {}) {
  const h = 0.68, beltEnd = w * 0.58;
  k.box(colour, 0.04, 0.06, 0.1, w - 0.04, h, 0.9).box(INK, 0.08, 0, 0.16, w - 0.08, 0.06, 0.84).box("#dfe4ea", 0.02, h, 0.06, w - 0.02, h + 0.05, 0.94);
  k.box(WHITE, 0.2, 0.2, 0.9, w - 0.2, 0.26, 0.91).box("#23272e", 0.1, h + 0.05, 0.2, beltEnd, h + 0.075, 0.8);
  k.box("#4a525e", beltEnd, h + 0.05, 0.2, beltEnd + 0.36, h + 0.06, 0.8).box("#ff5a4d", beltEnd + 0.08, h + 0.06, 0.4, beltEnd + 0.28, h + 0.068, 0.6, { glow: true });
  k.at(beltEnd + 0.24, 0.2, () => till(k), 0, h + 0.05);
  k.soft("#cfe0ea", w - 0.62, h + 0.05, 0.3, w - 0.36, h + 0.3, 0.62, 0.04).soft("#e8d3a4", w - 0.34, h + 0.05, 0.36, w - 0.1, h + 0.34, 0.66, 0.02);
  k.cyl(STEEL, 0.14, 0.14, h, 1.5, 0.025).soft("#58c06a", 0.0, 1.42, 0.04, 0.34, 1.72, 0.16, 0.03, { glow: true }); text(k, number, 0.17, 1.56, 0.17, 0.18, WHITE, { glow: true });
  if (o.load !== false) k.moving(0, h + 0.075, 0, (m) => {
    for (let i = 0; i * 0.9 < beltEnd - 0.95; i++) m.at(0.16 + i * 0.9, 0.5, () => { m.cyl("#58a65c", 0.08, -0.08, 0, 0.2, 0.05).box("#f2b53a", 0.2, 0, -0.14, 0.34, 0.19, 0.02).ball("#e0503f", 0.44, 0.05, 0.08, 0.055).ball("#e0503f", 0.54, 0.05, 0.04, 0.055).box(WHITE, 0.62, 0, -0.18, 0.72, 0.24, -0.06); });
    for (let x = 0.1; x < beltEnd - 0.24; x += 0.18) m.box("#3a414b", x, 0, -0.3 + 0.5, x + 0.03, 0.004, 0.3 + 0.5);
  }, conveyor(0.18, 0.12));
}
/** Slatted crate of fruit or veg, heaped, tilted up at the back. */
export function produceCrate(k: RoomKit, x: number, y: number, z: number, w: number, d: number, colour: string, shape: "round" | "long" | "leaf", crate = "#c89b62") {
  k.box(crate, x, y, z, x + w, y + 0.05, z + d);
  for (const [a, b, c, e] of [[x, z, x + 0.03, z + d], [x + w - 0.03, z, x + w, z + d], [x, z, x + w, z + 0.03], [x, z + d - 0.03, x + w, z + d]]) k.box(crate, a, y, b, c, y + 0.15, e);
  const nx = Math.max(2, Math.round(w / 0.16)), nz = Math.max(2, Math.round(d / 0.16));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const a = x + (i + 0.5) * w / nx, b = z + (j + 0.5) * d / nz, lift = y + 0.13 + 0.05 * Math.sin((i + 0.5) / nx * Math.PI) + k.chance(a, b) * 0.02, shade = new THREE.Color(colour).offsetHSL(0, 0, (k.chance(a, b, 2) - 0.5) * 0.1).getStyle();
    if (shape === "round") k.add(new THREE.IcosahedronGeometry(0.085, 0).translate(a, lift, b), shade);
    else if (shape === "long") k.box(shade, a - 0.03, lift - 0.03, b - 0.1, a + 0.03, lift + 0.03, b + 0.1);
    else k.add(new THREE.IcosahedronGeometry(0.1, 0).scale(1, 0.7, 1).translate(a, lift, b), shade).box("#7fcf5b", a - 0.03, lift + 0.05, b - 0.03, a + 0.03, lift + 0.1, b + 0.03);
  }
}
export function trolley(k: RoomKit, colour = "#3f86c6") {
  for (const x of [-0.18, 0.18]) for (const z of [-0.26, 0.26]) k.cyl(INK, x, z, 0, 0.09, 0.045);
  k.box(STEEL, -0.2, 0.12, -0.3, 0.2, 0.15, 0.3);
  for (const x of [-0.24, 0.22]) { k.box(STEEL, x, 0.36, -0.34, x + 0.02, 0.4, 0.34).box(STEEL, x, 0.62, -0.34, x + 0.02, 0.66, 0.34); for (let i = 0; i < 6; i++) k.box(STEEL, x, 0.36, -0.34 + i * 0.13, x + 0.02, 0.64, -0.32 + i * 0.13); }
  for (let i = 0; i < 5; i++) { k.box(STEEL, -0.24 + i * 0.115, 0.36, -0.34, -0.22 + i * 0.115, 0.64, -0.32); k.box(STEEL, -0.24 + i * 0.115, 0.36, 0.32, -0.22 + i * 0.115, 0.64, 0.34); }
  k.box("#d5dbe2", -0.23, 0.34, -0.33, 0.23, 0.36, 0.33).bar(colour, [-0.26, 0.84, 0.4], [0.26, 0.84, 0.4], 0.032).bar(STEEL, [-0.23, 0.64, 0.32], [-0.24, 0.84, 0.4], 0.018).bar(STEEL, [0.23, 0.64, 0.32], [0.24, 0.84, 0.4], 0.018);
}
/** A lit screen on the wall with a heading and lines: menus, boards, price lists. Its face is at z + 0.06. */
export function board(k: RoomKit, x: number, y: number, z: number, w: number, h: number, o: { bg: string; fg: string; head?: string; title?: string; lines?: [string, string?][]; frame?: string; size?: number }) {
  k.box(o.frame ?? INK, x - w / 2 - 0.04, y - h / 2 - 0.04, z, x + w / 2 + 0.04, y + h / 2 + 0.04, z + 0.05).box(o.bg, x - w / 2, y - h / 2, z + 0.05, x + w / 2, y + h / 2, z + 0.06, { glow: true });
  const s = o.size ?? 0.1; let top = y + h / 2 - s * 1.3;
  if (o.title) { text(k, o.title, x, top, z + 0.066, Math.min(s * 1.35, w * 0.9 / textWidth(o.title, 1)), o.head ?? o.fg, { glow: true }); top -= s * 2; }
  for (const [a, b] of o.lines ?? []) { text(k, a, x - w / 2 + 0.07, top, z + 0.066, s, o.fg, { glow: true, align: "left" }); if (b) text(k, b, x + w / 2 - 0.07, top, z + 0.066, s, o.head ?? o.fg, { glow: true, align: "right" }); top -= s * 1.6; }
}
/** A window high on the back wall, for the floor above a mezzanine: sky and rooftops. */
export function upperWindow(k: RoomKit, x0: number, x1: number, y0 = 1.98, y1 = 2.82, frame = WHITE) {
  k.box(frame, x0, y0, 1, x1, y1, 1.05).box("#a6daf4", x0 + 0.07, y0 + 0.07, 1.05, x1 - 0.07, y1 - 0.07, 1.06, { glow: true });
  for (let x = x0 + 0.07, i = 0; x < x1 - 0.2; x += 0.3, i++) k.box(["#7d95ad", "#93a9bd", "#6f879f"][i % 3], x, y0 + 0.07, 1.06, Math.min(x1 - 0.07, x + 0.28), y0 + 0.2 + k.chance(x, i) * 0.3, 1.064);
  k.box(frame, (x0 + x1) / 2 - 0.025, y0, 1.06, (x0 + x1) / 2 + 0.025, y1, 1.075);
}
/** A picture: framed shapes on the wall facing the camera. */
export function poster(k: RoomKit, x: number, y: number, z: number, w: number, h: number, bg: string, draw?: (k: RoomKit) => void, frame = INK) {
  k.box(frame, x - w / 2 - 0.035, y - h / 2 - 0.035, z, x + w / 2 + 0.035, y + h / 2 + 0.035, z + 0.03).box(bg, x - w / 2, y - h / 2, z + 0.03, x + w / 2, y + h / 2, z + 0.036);
  if (draw) k.at(x, z + 0.037, () => draw(k), 0, y);
}
/** A flat disc or bar on a poster (drawn facing the camera around the poster's centre). */
export const disc = (k: RoomKit, colour: string, x: number, y: number, r: number, z = 0.004, seg = 14) => k.add(new THREE.CircleGeometry(r, seg).translate(x, y, z), colour);
export const strip = (k: RoomKit, colour: string, x0: number, y0: number, x1: number, y1: number, z = 0.003) => k.box(colour, x0, y0, 0, x1, y1, z);
/** Bulbs on a drooping cable between two points. */
export function festoon(k: RoomKit, a: [number, number, number], b: [number, number, number], n: number, colours: readonly string[] = ["#ffe3a0"], sag = 0.3) {
  const spot = (i: number): [number, number, number] => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag, a[2] + (b[2] - a[2]) * u]; };
  for (let i = 0; i < n; i++) k.bar(INK, spot(i), spot(i + 1), 0.01);
  for (let i = 1; i < n; i++) { const [x, y, z] = spot(i); k.add(new THREE.IcosahedronGeometry(0.055, 0).translate(x, y - 0.06, z), colours[i % colours.length], { glow: true }); }
}
export function suitcase(k: RoomKit, colour: string, s = 1) { k.soft(colour, -0.2 * s, 0.05 * s, -0.11 * s, 0.2 * s, 0.56 * s, 0.11 * s, 0.05 * s).box(INK, -0.17 * s, 0, -0.08 * s, -0.11 * s, 0.06 * s, 0.08 * s).box(INK, 0.11 * s, 0, -0.08 * s, 0.17 * s, 0.06 * s, 0.08 * s).box(WHITE, -0.2 * s, 0.2 * s, 0.111 * s, 0.2 * s, 0.215 * s, 0.116 * s).box(WHITE, -0.2 * s, 0.38 * s, 0.111 * s, 0.2 * s, 0.395 * s, 0.116 * s).bar(STEEL, [-0.08 * s, 0.56 * s, 0], [-0.08 * s, 0.72 * s, 0], 0.012 * s).bar(STEEL, [0.08 * s, 0.56 * s, 0], [0.08 * s, 0.72 * s, 0], 0.012 * s).bar(INK, [-0.1 * s, 0.72 * s, 0], [0.1 * s, 0.72 * s, 0], 0.02 * s); }
export function armchair(k: RoomKit, colour: string, cushion: string) {
  k.soft(colour, -0.4, 0.1, -0.34, 0.4, 0.34, 0.4, 0.08).soft(colour, -0.4, 0.3, 0.18, 0.4, 0.92, 0.42, 0.1).soft(colour, -0.44, 0.2, -0.34, -0.28, 0.58, 0.4, 0.07).soft(colour, 0.28, 0.2, -0.34, 0.44, 0.58, 0.4, 0.07).soft(cushion, -0.26, 0.34, -0.32, 0.26, 0.46, 0.18, 0.06);
  for (const x of [-0.32, 0.32]) for (const z of [-0.26, 0.32]) k.cyl(WOOD, x, z, 0, 0.12, 0.035);
}
