import * as THREE from "three";

import type { RoomKit } from "./kit";
import { bin, bookcase, chair, counter, desk, floorLamp, officeChair, plant, sofa, wallClock } from "./props";

/** Colours a workplace is painted in, handed to every piece so shared furniture matches its room. */
export interface Look {
  name: string;
  /** Main and second accent. */
  a: string; b: string;
  wood: string; top: string; dark: string;
  sofa: string; cushion: string; chair: string;
  /** What the screens on ordinary desks show. */
  screen: string;
  /** Wooden chairs instead of swivel ones. */
  cafe?: boolean;
}
/** Draws a piece from its top-left corner on the floor, filling w by d tiles, facing the camera. */
export type Draw = (k: RoomKit, w: number, d: number, c: Look, opt: string) => void;
export type Pieces = Record<string, Draw>;

export const STEEL = "#b8c0ca", INK = "#2b3340", WHITE = "#f6f4ee", PAPER = "#fbf8ee", GLASS = "#bfe0ef", LEAF = "#5a9e5b";
export const BRIGHT = ["#e2574c", "#f0b63f", "#4b9ad4", "#5fae6b", "#9a6cc4", "#ef8b4e"];
export const LIT = { glow: true };

// ── Screens and moving lights ──
/** What a screen shows, drawn flat on the plane z: code, bars, line, candles, map, dash, ecg, net, ui, text. */
export function screen(k: RoomKit, kind: string, x0: number, y0: number, x1: number, y1: number, z: number, hue = "#5ec8f0", seed = 0) {
  const w = x1 - x0, h = y1 - y0;
  const put = (c: string, a: number, b: number, a2: number, b2: number, up = 0) => k.box(c, x0 + a * w, y0 + b * h, z, x0 + a2 * w, y0 + b2 * h, z + 0.012 + up, LIT);
  const r = (i: number) => k.chance(i + seed * 3.7, seed + 1.3, i);
  k.box(kind === "ui" ? "#dfeaf0" : "#12283b", x0, y0, z - 0.02, x1, y1, z, LIT);
  const line = (c: string, f: (i: number) => number, n = 14, t = 0.05) => { for (let i = 0; i < n; i++) { const p = f(i), q = f(i + 1); put(c, 0.05 + (i / n) * 0.9, Math.min(p, q) - t / 2, 0.05 + ((i + 1) / n) * 0.9, Math.max(p, q) + t / 2); } };
  if (kind === "bars") for (let i = 0; i < 6; i++) put(i % 2 ? hue : "#f0b63f", 0.08 + i * 0.145, 0.1, 0.18 + i * 0.145, 0.25 + r(i) * 0.6);
  else if (kind === "line") { line(hue, (i) => 0.2 + i * 0.035 + r(i) * 0.18); line("#e2574c", (i) => 0.15 + r(i + 30) * 0.25); }
  else if (kind === "candles") { let y = 0.35; for (let i = 0; i < 10; i++) { const up = r(i) > 0.42, s = 0.08 + r(i + 9) * 0.16, c = up ? "#4fce86" : "#ea5b52"; const lo = up ? y : y - s; put(c, 0.075 + i * 0.09, lo, 0.13 + i * 0.09, lo + s); put(c, 0.095 + i * 0.09, lo - 0.05, 0.11 + i * 0.09, lo + s + 0.06); y = Math.min(0.75, Math.max(0.25, up ? y + s : y - s)); } }
  else if (kind === "code") for (let i = 0; i < 7; i++) { const s = 0.06 + [0, 1, 2, 2, 1, 2, 0][i] * 0.08, m = s + 0.1 + r(i) * 0.2; put(["#c792ea", "#82aaff", "#f0b63f"][i % 3], s, 0.84 - i * 0.12, m, 0.9 - i * 0.12); put(["#8fe3a8", "#cfd8e3"][i % 2], m + 0.03, 0.84 - i * 0.12, m + 0.12 + r(i + 7) * 0.3, 0.9 - i * 0.12); }
  else if (kind === "map") {
    for (const [a, b, a2, b2] of [[0.08, 0.55, 0.3, 0.85], [0.16, 0.42, 0.26, 0.56], [0.22, 0.12, 0.33, 0.42], [0.44, 0.58, 0.58, 0.84], [0.44, 0.2, 0.58, 0.54], [0.58, 0.5, 0.88, 0.86], [0.7, 0.38, 0.8, 0.5], [0.78, 0.14, 0.92, 0.3]]) put("#2f6f8d", a, b, a2, b2);
    for (let i = 0; i < 7; i++) { const a = 0.12 + r(i) * 0.76, b = 0.2 + r(i + 5) * 0.6; put(i % 3 ? hue : "#ff7a5c", a, b, a + 0.025, b + 0.06, 0.004); }
  } else if (kind === "dash") { for (let i = 0; i < 3; i++) put([hue, "#f0b63f", "#5fd08a"][i], 0.06, 0.68 - i * 0.24, 0.16 + r(i) * 0.3, 0.82 - i * 0.24); k.ring(hue, x0 + w * 0.74, y0 + h * 0.6, z + 0.01, Math.min(w, h) * 0.2, Math.min(w, h) * 0.055, false, LIT); for (let i = 0; i < 5; i++) put("#5fd08a", 0.56 + i * 0.075, 0.08, 0.61 + i * 0.075, 0.12 + r(i + 3) * 0.16); }
  else if (kind === "ecg") line(hue, (i) => [0.4, 0.4, 0.45, 0.4, 0.85, 0.15, 0.42, 0.5, 0.4, 0.4, 0.45, 0.4, 0.8, 0.2, 0.4][i], 14, 0.06);
  else if (kind === "net") { const pts = Array.from({ length: 9 }, (_, i) => [0.14 + (i % 3) * 0.36, 0.18 + Math.floor(i / 3) * 0.32]); for (const [i, [a, b]] of pts.entries()) { put(i % 2 ? hue : "#ffcf5a", a - 0.035, b - 0.06, a + 0.035, b + 0.06, 0.006); if (i % 3 < 2) put("#6f8ba4", a, b - 0.012, a + 0.36, b + 0.012); if (i < 6) put("#6f8ba4", a - 0.007, b, a + 0.007, b + 0.32); } }
  else if (kind === "ui") { put(hue, 0, 0.86, 1, 1); for (let i = 0; i < 6; i++) put(BRIGHT[(i + seed) % 6], 0.07 + (i % 3) * 0.31, 0.47 - Math.floor(i / 3) * 0.4, 0.31 + (i % 3) * 0.31, 0.77 - Math.floor(i / 3) * 0.4); }
  else for (let i = 0; i < 5; i++) put(i ? "#cfd8e3" : hue, 0.08, 0.78 - i * 0.16, 0.45 + r(i) * 0.45, 0.86 - i * 0.16);
}
/** A desktop monitor standing at height y, screen to the camera. */
export function monitor(k: RoomKit, x: number, y: number, z: number, kind: string, hue?: string, w = 0.52, h = 0.33, seed = 0) {
  k.box(INK, x - 0.1, y, z - 0.07, x + 0.1, y + 0.02, z + 0.07).box(INK, x - 0.02, y, z - 0.03, x + 0.02, y + 0.14, z).box(INK, x - w / 2, y + 0.1, z - 0.02, x + w / 2, y + 0.1 + h, z + 0.02);
  screen(k, kind, x - w / 2 + 0.025, y + 0.125, x + w / 2 - 0.025, y + 0.075 + h, z + 0.042, hue, seed);
}
/** A wall or stand screen with a bezel. */
export function bigScreen(k: RoomKit, kind: string, x: number, y: number, z: number, w: number, h: number, hue?: string, seed = 0) { k.box(INK, x, y, z, x + w, y + h, z + 0.07); screen(k, kind, x + 0.05, y + 0.05, x + w - 0.05, y + h - 0.05, z + 0.09, hue, seed); }
/** A running ticker of prices: triangles and dashes slide along inside a dark housing. */
export function ticker(k: RoomKit, x0: number, x1: number, y: number, z: number, h = 0.26) {
  const P = 1.2;
  k.box("#10161f", x0, y, z, x1, y + h, z + 0.06);
  k.moving(x0, y, z + 0.06, (m) => {
    for (let x = 0, i = 0; x < x1 - x0 - P; x += P, i++) {
      m.add(tri(0.07, 0.02).rotateZ(0).translate(x + 0.14, h * 0.5, 0.01), "#4fce86", LIT).box("#e8f3ea", x + 0.28, h * 0.34, 0, x + 0.42, h * 0.66, 0.02, LIT).box("#4fce86", x + 0.46, h * 0.34, 0, x + 0.56, h * 0.66, 0.02, LIT);
      m.add(tri(0.07, 0.02).rotateZ(Math.PI).translate(x + 0.76, h * 0.5, 0.01), "#ea5b52", LIT).box("#f7ead0", x + 0.88, h * 0.34, 0, x + 1.0, h * 0.66, 0.02, LIT).box("#ea5b52", x + 1.04, h * 0.34, 0, x + 1.1, h * 0.66, 0.02, LIT);
    }
  }, (o, t) => { o.position.x = x0 + P - ((t * 0.5) % P); });
  for (const x of [x0 - 0.04, x1 - P]) k.box("#232c38", x, y - 0.03, z, x === x1 - P ? x1 + 0.04 : x0 + P * 0.98, y + h + 0.03, z + 0.12);
}
/** A flat triangle standing up, pointing up. */
export const tri = (r: number, d: number) => new THREE.CylinderGeometry(r, r, d, 3).rotateX(Math.PI / 2).rotateZ(Math.PI);
/** A round thing with its axis towards the camera (wheels, dials, vault doors). */
export const disc = (r: number, d: number, seg = 20, r2 = r) => new THREE.CylinderGeometry(r2, r, d, seg).rotateX(Math.PI / 2);
/** A round thing lying on its side, axis left to right (rollers, barrels, car wheels seen from the front). */
export const roll = (r: number, len: number, seg = 14, r2 = r) => new THREE.CylinderGeometry(r2, r, len, seg).rotateZ(Math.PI / 2);
/** Small lights that take turns: half of `spots` blink out of step with the other half. */
export function blink(k: RoomKit, spots: [number, number, number][], colours: string[], speed = 2.4, size = 0.035) {
  for (const half of [0, 1]) k.moving(0, 0, 0, (m) => spots.forEach(([x, y, z], i) => { if (i % 2 === half) m.box(colours[i % colours.length], x - size, y - size * 0.6, z, x + size, y + size * 0.6, z + 0.02, LIT); }), (o, t) => { o.visible = Math.sin(t * speed + half * 2.1) + Math.sin(t * speed * 2.7 + half) * 0.5 > -0.35; });
}
export function mug(k: RoomKit, x: number, y: number, z: number, colour = "#e2574c") { k.cyl(colour, x, z, y, y + 0.1, 0.045, 0.05, undefined, 8).cyl("#5a3a28", x, z, y + 0.1, y + 0.103, 0.04, 0.04, undefined, 8); }
export function papers(k: RoomKit, x: number, y: number, z: number, colour = "#4b9ad4") { k.box(PAPER, x - 0.12, y, z - 0.15, x + 0.12, y + 0.015, z + 0.15).box(PAPER, x - 0.02, y + 0.015, z - 0.12, x + 0.2, y + 0.028, z + 0.17); for (let i = 0; i < 4; i++) k.box(i ? "#aab4be" : colour, x + 0.01, y + 0.028, z - 0.08 + i * 0.055, x + (i ? 0.17 : 0.1), y + 0.031, z - 0.055 + i * 0.055); }
export function books(k: RoomKit, x: number, y: number, z: number, n = 3, colours = BRIGHT) { for (let i = 0; i < n; i++) k.box(colours[i % colours.length], x - 0.14 + (i % 2) * 0.02, y + i * 0.055, z - 0.1, x + 0.14, y + 0.05 + i * 0.055, z + 0.1).box(PAPER, x - 0.12, y + 0.01 + i * 0.055, z + 0.1, x + 0.13, y + 0.04 + i * 0.055, z + 0.102); }
export function bankersLamp(k: RoomKit, x: number, y: number, z: number, shade = "#2f7d57") { k.cyl("#c9a24e", x, z, y, y + 0.03, 0.08).cyl("#c9a24e", x, z, y, y + 0.27, 0.015).add(roll(0.075, 0.3, 10).translate(x, y + 0.3, z), shade).box("#fff1c4", x - 0.13, y + 0.225, z - 0.05, x + 0.13, y + 0.235, z + 0.05, LIT); }
export function cone(k: RoomKit, x: number, z: number) { k.box("#e8642c", x - 0.18, 0, z - 0.18, x + 0.18, 0.04, z + 0.18).cyl("#f0783c", x, z, 0.04, 0.52, 0.13, 0.03).cyl(WHITE, x, z, 0.22, 0.34, 0.095, 0.067); }
export function crate(k: RoomKit, x: number, y: number, z: number, s = 0.5, colour = "#c99a62") { k.box(colour, x, y, z, x + s, y + s * 0.8, z + s).box("#e9dcc0", x + s * 0.42, y, z - 0.005, x + s * 0.58, y + s * 0.805, z + s + 0.005).box(WHITE, x + s * 0.08, y + s * 0.42, z + s, x + s * 0.32, y + s * 0.66, z + s + 0.006); }
export function person(k: RoomKit, x: number, z: number, y: number, colour: string, s = 1) { k.cyl(colour, x, z, y, y + 0.5 * s, 0.13 * s, 0.09 * s).ball("#e2b48e", x, y + 0.6 * s, z, 0.12 * s); }
export function wheel(k: RoomKit, x: number, y: number, z: number, r = 0.2, w = 0.12, side = false, hub = STEEL) { const g = side ? roll : disc; k.add(g(r, w, 14).translate(x, y, z), "#23272e").add(g(r * 0.5, w + 0.03, 10).translate(x, y, z), hub); }
export function cup(k: RoomKit, x: number, y: number, z: number) { k.cyl(WHITE, x, z, y, y + 0.12, 0.035, 0.05, undefined, 8); }

/** What stands on a desk, by the kind of work done there. */
function deskTop(k: RoomKit, w: number, c: Look, opt: string) {
  const Y = 0.62, kind = c.screen;
  const seed = Math.round(k.chance(w, 1) * 9);
  if (opt === "trade") {
    for (let i = 0; i < Math.round(w / 0.62); i++) for (const y of [Y, Y + 0.36]) monitor(k, 0.34 + i * 0.58, y, 0.34, i % 3 === 1 ? "line" : i % 3 ? "candles" : "bars", i % 2 ? "#5ec8f0" : "#ffcf5a", 0.54, 0.35, i + y * 9);
    k.box("#e8ebef", 0.4, Y, 0.62, 0.9, Y + 0.02, 0.78).box("#e2574c", 1.1, Y, 0.62, 1.22, Y + 0.05, 0.76); if (w > 1.5) { mug(k, w - 0.25, Y, 0.7, c.a); papers(k, w - 0.6, Y, 0.7); }
    return;
  }
  if (opt === "law") { bankersLamp(k, 0.3, Y, 0.36); papers(k, w / 2, Y, 0.56, c.a); books(k, w - 0.32, Y, 0.42, 4, ["#7c2f2b", "#2f4d3c", "#8a6a34", "#33425e"]); k.bar("#2b3340", [w / 2 + 0.3, Y + 0.02, 0.5], [w / 2 + 0.42, Y + 0.02, 0.72], 0.012); return; }
  if (opt === "laptop") { for (let x = 0.5; x < w; x += 1.1) { k.box("#c5ccd4", x - 0.2, Y, 0.42, x + 0.2, Y + 0.02, 0.7).box("#c5ccd4", x - 0.2, Y, 0.38, x + 0.2, Y + 0.27, 0.41); screen(k, kind, x - 0.18, Y + 0.03, x + 0.18, Y + 0.25, 0.42, c.a, x); } mug(k, w - 0.2, Y, 0.6, c.b); return; }
  if (opt === "plan") { k.box(WHITE, 0.25, Y, 0.2, w - 0.6, Y + 0.012, 0.86).box("#3f79b5", 0.3, Y + 0.012, 0.25, w - 0.65, Y + 0.018, 0.81); for (let i = 0; i < 4; i++) k.box("#dcebf7", 0.4 + i * 0.3, Y + 0.018, 0.32, 0.42 + i * 0.3, Y + 0.022, 0.74); k.box("#dcebf7", 0.38, Y + 0.018, 0.5, w - 0.75, Y + 0.022, 0.52).add(roll(0.045, 0.5).rotateY(0.5).translate(w - 0.32, Y + 0.05, 0.4), PAPER).add(roll(0.045, 0.5).rotateY(0.7).translate(w - 0.3, Y + 0.05, 0.62), "#cfe0ee"); mug(k, 0.16, Y, 0.3, c.b); return; }
  const step = opt === "dual" ? 1.5 : 2;
  for (let x = Math.min(0.75, w / 2); x < w - 0.2; x += step) {
    if (opt === "dual") { k.at(x - 0.27, 0.36, () => monitor(k, 0, 0, 0, kind, c.a, 0.5, 0.33, seed + x), 0.18, Y); k.at(x + 0.27, 0.36, () => monitor(k, 0, 0, 0, "dash", c.b, 0.5, 0.33, seed + 2), -0.18, Y); }
    else monitor(k, x, Y, 0.36, kind, c.a, 0.6, 0.38, seed + x);
    k.box("#e8ebef", x - 0.2, Y, 0.6, x + 0.2, Y + 0.02, 0.74).box("#e8ebef", x + 0.26, Y, 0.62, x + 0.32, Y + 0.03, 0.72);
  }
  if (w > 1.4) { mug(k, w - 0.22, Y, 0.62, c.b); papers(k, w - 0.55, Y, 0.55, c.a); }
  if (w > 2.4) { k.cyl(c.b, 0.2, 0.36, Y, Y + 0.12, 0.05); for (let i = 0; i < 3; i++) k.bar(BRIGHT[i], [0.18 + i * 0.02, Y + 0.05, 0.36], [0.15 + i * 0.05, Y + 0.22, 0.35], 0.008); }
}

export const COMMON: Pieces = {
  /** The front desk, with the company's name across it. */
  rcpt(k, w, d, c) {
    counter(k, w, d, c.a, c.top, 0.76);
    k.box(c.wood, 0.1, 0.12, 0.92, w - 0.1, 0.2, 0.95).box(c.b, 0.04, 0.66, 0.92, w - 0.04, 0.72, 0.95);
    k.sign(c.name, w / 2, 0.43, 0.965, { bg: c.dark, fg: "#ffffff", w: Math.min(w - 0.5, 3), h: 0.34 });
    monitor(k, 0.75, 0.83, 0.4, "ui", c.a); k.cyl("#d6b36a", w / 2, 0.6, 0.83, 0.86, 0.08).ball("#d6b36a", w / 2, 0.86, 0.6, 0.07, 0.7);
    k.box(c.wood, w - 1.2, 0.83, 0.35, w - 0.75, 0.86, 0.6); for (let i = 0; i < 3; i++) k.box(BRIGHT[i], w - 1.17 + i * 0.14, 0.86, 0.38, w - 1.06 + i * 0.14, 1.06, 0.42);
    k.cyl(c.b, w - 0.32, 0.45, 0.83, 1.03, 0.07, 0.09); for (let i = 0; i < 5; i++) k.ball(i % 2 ? "#f7efe2" : c.b, w - 0.32 + Math.cos(i * 1.26) * 0.1, 1.16 + (i % 2) * 0.07, 0.45 + Math.sin(i * 1.26) * 0.1, 0.07);
  },
  desk(k, w, d, c, opt) { desk(k, w, d, opt === "law" ? c.wood : opt === "trade" ? c.dark : c.top === "#ffffff" ? "#eef1f3" : c.wood, c.dark); k.box(c.a, 0.12, 0.3, 0.13, w - 0.12, 0.54, 0.17); deskTop(k, w, c, opt); },
  chair(k, _w, _d, c, opt) { k.at(0.5, 0.5, () => (c.cafe ? chair(k, c.wood, c.chair) : officeChair(k, c.chair)), { n: 0, s: Math.PI, e: -Math.PI / 2, w: Math.PI / 2 }[opt] ?? 0); },
  plant(k, _w, _d, c, opt) { k.at(0.5, 0.5, () => plant(k, opt === "b" ? c.b : c.a, opt === "tall" ? 1.6 : 1.25)); if (opt === "tall") k.cyl("#7a5238", 0.5, 0.5, 0.3, 0.85, 0.045); },
  lamp(k) { k.at(0.5, 0.5, () => floorLamp(k)); },
  bin(k, _w, _d, c) { k.at(0.5, 0.5, () => bin(k, c.a)); },
  sofa(k, w, _d, c) { sofa(k, w, c.sofa, c.cushion); k.at(0.62, 0.42, () => k.soft(c.b, -0.16, 0, -0.06, 0.16, 0.3, 0.06), 0.3, 0.44); k.at(w - 0.62, 0.42, () => k.soft(c.a, -0.16, 0, -0.06, 0.16, 0.3, 0.06), -0.3, 0.44); },
  armchair(k, _w, _d, c, opt) { k.at(0.5, 0.5, () => { k.soft(c.sofa, -0.42, 0.1, -0.38, 0.42, 0.36, 0.42).soft(c.sofa, -0.42, 0.3, -0.42, 0.42, 0.86, -0.18).soft(c.cushion, -0.26, 0.34, -0.2, 0.26, 0.47, 0.4); for (const x of [-0.44, 0.28]) k.soft(c.sofa, x, 0.2, -0.36, x + 0.16, 0.58, 0.42); }, { s: 0, e: Math.PI / 2, w: -Math.PI / 2, n: Math.PI }[opt] ?? 0); },
  coffee(k, w, d, c) { k.soft(c.wood, 0.1, 0.32, 0.14, w - 0.1, 0.4, d - 0.14).box(c.dark, 0.2, 0, 0.26, 0.27, 0.32, d - 0.26).box(c.dark, w - 0.27, 0, 0.26, w - 0.2, 0.32, d - 0.26); k.box(c.a, 0.24, 0.4, 0.3, 0.5, 0.42, 0.62).box(PAPER, 0.3, 0.42, 0.36, 0.56, 0.44, 0.7); mug(k, w - 0.35, 0.4, 0.4, c.b); if (w > 1.5) k.cyl(c.b, w / 2 + 0.2, 0.5, 0.4, 0.54, 0.06).ball(LEAF, w / 2 + 0.2, 0.63, 0.5, 0.12); },
  shelf(k, w, _d, c) { bookcase(k, w, c.wood, 1.8); k.ball(LEAF, w - 0.3, 1.9, 0.36, 0.14).cyl(c.a, 0.35, 0.36, 1.8, 1.98, 0.08, 0.1); },
  /** A big meeting table with laptops, papers and a jug of water. */
  meet(k, w, d, c, opt) {
    k.soft(opt === "round" ? c.top : c.wood, 0.05, 0.56, 0.05, w - 0.05, 0.66, d - 0.05, 0.28); k.box(c.dark, 0.5, 0, d / 2 - 0.25, 0.65, 0.56, d / 2 + 0.25).box(c.dark, w - 0.65, 0, d / 2 - 0.25, w - 0.5, 0.56, d / 2 + 0.25).box(c.dark, w / 2 - 0.3, 0.655, d / 2 - 0.08, w / 2 + 0.3, 0.675, d / 2 + 0.08);
    for (let x = 0.55, i = 0; x < w - 0.3; x += 1, i++) { if (i % 2) papers(k, x, 0.66, d - 0.36, c.a); else { k.box("#c5ccd4", x - 0.18, 0.66, d - 0.42, x + 0.18, 0.68, d - 0.16).box("#c5ccd4", x - 0.18, 0.66, d - 0.45, x + 0.18, 0.9, d - 0.42); screen(k, c.screen, x - 0.16, 0.69, x + 0.16, 0.88, d - 0.41, c.a, i); } if (d > 1.4) papers(k, x, 0.66, 0.32, c.b); }
    k.cyl(GLASS, w / 2 + 0.55, d / 2, 0.66, 0.9, 0.06).cyl(GLASS, w / 2 + 0.75, d / 2 + 0.06, 0.66, 0.77, 0.035);
  },
  /** A whiteboard on wheels with notes, arrows and a chart. */
  board(k, w, _d, c, opt) {
    for (const x of [0.12, w - 0.18]) k.box(STEEL, x, 0, 0.42, x + 0.06, 0.55, 0.48).box(STEEL, x - 0.02, 0.04, 0.2, x + 0.08, 0.09, 0.72);
    k.box(STEEL, 0.05, 0.52, 0.4, w - 0.05, 1.78, 0.48).box("#ffffff", 0.1, 0.57, 0.48, w - 0.1, 1.73, 0.5);
    if (opt === "maths") { for (let i = 0; i < Math.floor(w * 5); i++) for (let r = 0; r < 3; r++) if (k.chance(i, r, 5) > 0.25) k.box(["#33507a", "#a5433b"][r % 2], 0.25 + i * 0.18, 1.45 - r * 0.32, 0.5, 0.25 + i * 0.18 + 0.05 + k.chance(i, r) * 0.08, 1.45 - r * 0.32 + 0.03 + k.chance(r, i) * 0.12, 0.51); return; }
    for (let i = 0; i < Math.floor((w - 0.3) / 0.3); i++) for (let r = 0; r < 3; r++) if (k.chance(i, r, w) > 0.35) k.box(BRIGHT[(i * 2 + r) % 6], 0.2 + i * 0.3, 1.42 - r * 0.32, 0.5, 0.4 + i * 0.3, 1.62 - r * 0.32, 0.515);
  },
  /** A run of framed glass: you see over and through it, with a coloured band and glints. */
  glass(k, w, d, c) {
    const long = w >= d, n = Math.max(w, d);
    k.at(long ? 0 : 0.5, long ? 0.5 : n, () => {
      k.box(STEEL, 0, 0, -0.05, n, 0.1, 0.05).box(STEEL, 0, 1.86, -0.04, n, 1.94, 0.04);
      for (let i = 0; i <= n; i++) k.box(STEEL, Math.min(i, n - 0.05), 0, -0.04, Math.min(i, n - 0.05) + 0.05, 1.9, 0.04);
      k.box("#a9d3e6", 0.05, 0.1, -0.015, n - 0.05, 0.55, 0.015).box(c.a, 0.05, 0.55, -0.02, n - 0.05, 0.62, 0.02);
      for (let i = 0; i < n; i++) k.bar("#e4f4fb", [i + 0.25, 0.8, 0], [i + 0.6, 1.55, 0], 0.012).bar("#e4f4fb", [i + 0.42, 0.8, 0], [i + 0.68, 1.35, 0], 0.008);
    }, long ? 0 : Math.PI / 2);
  },
  cooler(k, _w, _d, c) { k.soft(WHITE, 0.28, 0, 0.25, 0.72, 0.85, 0.7).cyl("#7cc4e6", 0.5, 0.47, 0.88, 1.25, 0.16).cyl("#a9dcf2", 0.5, 0.47, 1.25, 1.3, 0.16, 0.1).box(c.a, 0.42, 0.6, 0.7, 0.48, 0.66, 0.74).box("#e2574c", 0.52, 0.6, 0.7, 0.58, 0.66, 0.74); cup(k, 0.5, 0.42, 0.72); },
  printer(k, _w, _d, c) { k.box(c.wood, 0.1, 0, 0.15, 0.9, 0.45, 0.85).soft("#e6e9ec", 0.14, 0.45, 0.18, 0.86, 0.85, 0.82).box(INK, 0.22, 0.6, 0.82, 0.78, 0.66, 0.84).box(PAPER, 0.28, 0.6, 0.8, 0.72, 0.62, 1).box("#5fd08a", 0.7, 0.86, 0.66, 0.78, 0.87, 0.74, LIT).box(PAPER, 0.3, 0.85, 0.25, 0.7, 0.92, 0.55); },
  /** Coffee bar: machine, cups, cakes under a dome. */
  bar(k, w, d, c) {
    counter(k, w, d, c.wood, c.top); k.box(c.a, 0.1, 0.3, 0.92, w - 0.1, 0.5, 0.94);
    k.soft("#c9d0d8", 0.2, 0.85, 0.25, 0.85, 1.3, 0.72, 0.04).box(INK, 0.28, 0.92, 0.72, 0.77, 1.08, 0.74).box("#e2574c", 0.3, 1.18, 0.72, 0.36, 1.23, 0.74, LIT); cup(k, 0.42, 0.88, 0.8); cup(k, 0.62, 0.88, 0.8);
    if (w > 1.6) { k.cyl(WHITE, 1.35, 0.5, 0.85, 0.89, 0.22).cyl("#8a4e2c", 1.35, 0.5, 0.89, 1.0, 0.16).cyl("#f7dfe5", 1.35, 0.5, 1.0, 1.04, 0.165).ball("#e2574c", 1.35, 1.08, 0.5, 0.04); }
    for (let x = 1.9; x < w - 0.2; x += 0.28) k.cyl(BRIGHT[Math.round(x * 4) % 6], x, 0.45, 0.85, 1.05, 0.07).cyl(WHITE, x, 0.45, 1.05, 1.08, 0.075);
  },
  beanbag(k, _w, _d, c, opt) { const col = opt ? `#${opt}` : c.a; k.at(0.5, 0.52, () => k.cyl(col, 0, 0.02, 0, 0.2, 0.36, 0.45, undefined, 12).cyl(col, 0, 0.02, 0.2, 0.34, 0.45, 0.36, undefined, 12).add(new THREE.CylinderGeometry(0.27, 0.42, 0.5, 12).rotateX(-0.5).translate(0, 0.42, -0.16), col).add(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 12).translate(0, 0.35, 0.1), col)); },
  // ── On the wall (behind the camera-facing back wall line, z = 0) ──
  wscreen(k, w, d, c, opt) { bigScreen(k, opt || "dash", 0.08, 1.15, 0, w - 0.16, Math.max(1.05, d), c.a, w); },
  ticker(k, w) { ticker(k, 0.05, w - 0.05, 2.28, 0, 0.3); },
  clock(k) { wallClock(k, 0.5, 2.25, 0); },
  frame(k, w, _d, c, opt) { k.box(c.wood, 0.1, 1.3, 0, w - 0.1, 2.3, 0.05).box(PAPER, 0.16, 1.36, 0.05, w - 0.16, 2.24, 0.06); for (let i = 0; i < 4; i++) k.box(opt === "b" ? c.b : BRIGHT[(i + w) % 6], 0.24 + i * ((w - 0.5) / 4), 1.44, 0.06, 0.24 + (i + 0.85) * ((w - 0.5) / 4), 1.7 + k.chance(i, w) * 0.45, 0.07); },
  rug(k, w, d, c, opt) { k.rug(opt === "b" ? c.b : c.a, 0.1, 0.1, w - 0.1, d - 0.1, 0.018).rug(opt === "b" ? c.a : c.b, 0.3, 0.3, w - 0.3, d - 0.3, 0.022).rug(opt === "b" ? c.b : c.a, 0.38, 0.38, w - 0.38, d - 0.38, 0.026); },
};
