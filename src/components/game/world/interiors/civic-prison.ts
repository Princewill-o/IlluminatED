import * as THREE from "three";

import { hospitalBed } from "./civic-health";
import { bars, disc, globe, laptop, letters, partitions, plaque, roll } from "./civic-parts";
import { cellBunk, cellToilet, lockers } from "./civic-police";
import type { RoomDesign, RoomKit } from "./kit";
import { bin, bookcase, chair, computer, counter, desk, officeChair, plant, stool } from "./props";

import type { WorldMap } from "@/game/core/world";

const GREEN = "#6f9484", DARK = "#3e5650", CREAM = "#e9e4d2", BAR = "#48515e", STEEL = "#b8c0ca", INK = "#2b3340", WHITE = "#f6f4ee", ORANGE = "#e98a1f", YELLOW = "#f1c232", BRICK = "#a9644a", WOOD = "#b98a5a";
type Zone = "cell" | "landing" | "canteen" | "library" | "gym" | "showers" | "laundry" | "yard" | "office" | "infirmary" | "corridor" | "solitary" | "workshop" | "gate";
const zoneAt = (x: number, z: number): Zone => x < 26 ? (z < 8 ? "cell" : z < 11 ? "landing" : z < 18 ? (x < 12 ? "canteen" : "library") : z < 24 ? (x < 9 ? "gym" : x < 16 ? "showers" : "laundry") : "yard")
  : z < 8 ? (x < 37 ? "office" : "infirmary") : z < 12 ? "corridor" : z < 18 ? (x < 37 ? "solitary" : "workshop") : "gate";
const FLOORS: Record<Zone, [string, string]> = { cell: ["#b9bdb8", "#b0b5b0"], landing: ["#cfcab9", "#c6c1b0"], canteen: ["#e2d9bd", "#c9bf9f"], library: ["#b58b5e", "#aa8155"], gym: ["#59616e", "#525a67"], showers: ["#cfe6ea", "#b7d5dc"], laundry: ["#d5dbe4", "#c8cfda"], yard: ["#8f9391", "#888c8a"], office: ["#74869c", "#6d7f95"], infirmary: ["#dcefe8", "#cfe5dc"], corridor: ["#b7bfc6", "#afb7be"], solitary: ["#8d8a86", "#85827e"], workshop: ["#c0a37b", "#b69971"], gate: ["#a3a8ad", "#9a9fa5"] };

function razorWire(k: RoomKit, x0: number, x1: number, y: number, z: number) { for (let x = x0; x < x1; x += 0.34) k.at(x + 0.17, z, () => k.add(new THREE.TorusGeometry(0.13, 0.014, 3, 8), STEEL), Math.PI / 2.6, y); }
/** Steel canteen table with stools fixed to it. */
function messTable(k: RoomKit, w: number) {
  k.soft("#c5ccd3", 0.04, 0.52, 0.2, w - 0.04, 0.58, 0.8, 0.03).box(BAR, 0.3, 0, 0.46, 0.38, 0.52, 0.54).box(BAR, w - 0.38, 0, 0.46, w - 0.3, 0.52, 0.54).box(BAR, 0.3, 0.12, 0.47, w - 0.3, 0.17, 0.53);
  for (let i = 0; i < w; i++) for (const z of [0.04, 0.96]) k.cyl(ORANGE, i + 0.5, z, 0.3, 0.35, 0.13).bar(BAR, [i + 0.5, 0.3, z], [i + 0.5, 0.14, 0.5], 0.02);
  for (let i = 0; i < w; i++) { const x = i + 0.32 + (i % 2) * 0.3; k.soft(["#8fb4de", "#e8b48c"][i % 2], x - 0.17, 0.58, 0.32, x + 0.17, 0.61, 0.6, 0.02).cyl(["#c8503f", "#5f9a6b", "#e0b04c"][i % 3], x - 0.05, 0.46, 0.61, 0.65, 0.07).box("#f0d7a4", x + 0.05, 0.61, 0.4, x + 0.13, 0.66, 0.5); }
}
/** Front-loading washing machine. */
function washer(k: RoomKit) {
  k.soft(WHITE, 0.05, 0, 0.12, 0.95, 0.95, 0.88, 0.03).box("#a9b8c8", 0.08, 0.78, 0.88, 0.92, 0.9, 0.89).box("#7ee0a8", 0.7, 0.81, 0.89, 0.86, 0.87, 0.9, { glow: true }); disc(k, INK, 0.2, 0.84, 0.9, 0.04);
  k.ring(STEEL, 0.5, 0.42, 0.88, 0.26, 0.04); disc(k, "#7db7d6", 0.5, 0.42, 0.87, 0.24, 0.03, true);
}
/** Weight bench with a loaded bar on its stand, along x. */
function weightBench(k: RoomKit) {
  k.soft("#c8503f", 0.5, 0.3, 0.34, 1.85, 0.42, 0.66, 0.03); for (const x of [0.7, 1.7]) k.box(BAR, x, 0, 0.4, x + 0.07, 0.3, 0.6);
  for (const z of [0.2, 0.8]) k.box(BAR, 0.4, 0, z - 0.04, 0.48, 0.78, z + 0.04); k.bar(STEEL, [0.44, 0.8, 0.0], [0.44, 0.8, 1.0], 0.025);
  k.at(0.44, 0.5, () => { for (const x of [-0.42, 0.42]) for (const [o, r] of [[0, 0.24], [Math.sign(x) * 0.07, 0.18]]) roll(k, INK, x + o - 0.03, x + o + 0.03, 0.8, 0, r, 14); }, Math.PI / 2);
}
function showerStall(k: RoomKit, east: boolean, i: number) {
  k.at(0.5, 0.5, () => {
    k.box("#8ec3cf", -0.5, 0, -0.49, 0.5, 1.45, -0.42).box(WHITE, -0.5, 0, -0.5, -0.42, 1.45, 0.5).box("#e9f5f7", -0.42, 0, -0.42, 0.45, 0.06, 0.45); for (let y = 0.2; y < 1.4; y += 0.24) k.box(WHITE, -0.42, y, -0.42, 0.5, y + 0.015, -0.412);
    k.bar(STEEL, [-0.4, 0.3, 0], [-0.4, 1.62, 0], 0.022).bar(STEEL, [-0.4, 1.62, 0], [-0.1, 1.66, 0], 0.022).cyl(STEEL, -0.08, 0, 1.58, 1.64, 0.13, 0.06).ball("#c8503f", -0.36, 0.8, 0.05, 0.045);
    k.bar(STEEL, [0.44, 1.42, -0.42], [0.44, 1.42, 0.5], 0.015); for (let j = 0; j < 3; j++) k.box(["#f2a65a", "#7fb7d8"][i % 2], 0.42 + (j % 2) * 0.03, 0.2, 0.18 + j * 0.1, 0.46 + (j % 2) * 0.03, 1.42, 0.28 + j * 0.1);
  }, east ? Math.PI : 0);
}
function prisonVan(k: RoomKit) { // 3 wide, 5 long, nose to the camera
  k.soft(WHITE, 0.3, 0.4, 0.1, 2.7, 2.35, 3.5, 0.12).soft(WHITE, 0.3, 0.4, 3.3, 2.7, 1.95, 4.35, 0.2).soft(WHITE, 0.34, 0.4, 4.2, 2.66, 1.15, 4.85, 0.16);
  k.box("#2b3f55", 0.5, 1.2, 4.3, 2.5, 1.8, 4.37).box(INK, 0.7, 0.62, 4.84, 2.3, 0.88, 4.87).box(INK, 0.3, 0.36, 4.78, 2.7, 0.56, 4.93).box(YELLOW, 1.15, 0.41, 4.93, 1.85, 0.53, 4.94);
  for (const x of [0.52, 2.18]) k.box("#fff1c4", x, 0.68, 4.84, x + 0.3, 0.88, 4.88, { glow: true });
  for (const x of [0.28, 2.7]) { k.box(ORANGE, x, 0.95, 0.15, x + 0.02, 1.15, 4.2); for (let i = 0; i < 4; i++) k.box("#2b3f55", x - 0.005, 1.5, 0.45 + i * 0.75, x + 0.025, 1.85, 0.85 + i * 0.75); }
  for (const x of [0.22, 2.5]) for (const z of [0.95, 3.9]) roll(k, INK, x, x + 0.28, 0.36, z, 0.36, 14);
  k.box("#d9dde2", 0.6, 2.35, 0.6, 2.4, 2.42, 3.0); for (let i = 0; i < 5; i++) k.box(GREEN, 0.75, 2.42, 0.8 + i * 0.42, 2.25, 2.45, 1.0 + i * 0.42);
  letters(k, "HMP", 1.5, 1.03, 4.855, 0.16, INK);
}

export function prison(map: WorldMap): RoomDesign {
  return {
    floor: (x, z) => FLOORS[zoneAt(x, z)][(x + z) % 2],
    wall: CREAM, skirting: DARK, dado: { colour: GREEN, height: 1.1, rail: DARK },
    furnish(k) {
      const barTile = (x: number, z: number) => (z === 7 && x < 26 && x % 5 !== 0 && !(x === 25)) || (z === 17 && x > 26 && x < 37 && x !== 29 && x !== 33);
      partitions(k, (x, z) => barTile(x, z) || (x > 24 && x < 27 && z < 8) ? null : x > 26 && zoneAt(x, z) === "solitary" ? { colour: "#a7a29a", cap: "#5f5b56", h: 1.35, lower: "#7f7a73", thick: 0.5 } : x < 26 && z > 17 && z < 23 && (x === 9 || x === 16) ? { colour: "#dcecee", cap: "#5f9fb0", h: 1.3, lower: "#8ec3cf" } : z === 23 && x < 26 ? { colour: BRICK, cap: "#6f4132", h: 1.3, thick: 0.5 } : { colour: CREAM, cap: DARK, h: z < 8 ? 1.5 : 1.15, lower: GREEN, thick: x === 26 || x === 25 ? 0.5 : 0.34 });

      k.box(CREAM, 25.15, 0, 1, 26.85, 1.5, 8).box(DARK, 25.1, 1.5, 1, 26.9, 1.57, 8.05).box(GREEN, 25.13, 0, 1, 26.87, 0.75, 8.02);
      // ── The cell block: five cells, and the landings of the wing rising behind them ──
      for (let c = 0; c < 5; c++) {
        const x = 1 + c * 5, own = c === 0, end = x + (c < 4 ? 4 : 3.85);
        bars(k, x, x + 1.95, 7.5, 1.95, BAR); bars(k, x + 3.05, end + (c < 4 ? 0.3 : 0.25), 7.5, 1.95, BAR); k.box(BAR, x - 0.3, 1.95, 7.36, end + 0.3, 2.12, 7.64);
        bars(k, x + 3.1, x + 4.05, 7.66, 1.8, "#5d6877", 0.19); // the door, slid open
        plaque(k, own ? "CELL 1 - YOU" : `CELL ${c + 1}`, x + 2.5, 2.34, 7.64, 0.18, own ? ORANGE : DARK, WHITE, own ? 2.3 : 1.4);
        // High barred window, ventilation grille, shelf, pictures and a poster over any digging.
        k.box("#5d6877", x + 0.5, 1.9, 1, x + 1.5, 2.6, 1.05).box("#bfe0ef", x + 0.56, 1.96, 1.05, x + 1.44, 2.54, 1.06, { glow: true }); for (let i = 1; i < 5; i++) k.box("#5d6877", x + 0.55 + i * 0.17, 1.96, 1.06, x + 0.59 + i * 0.17, 2.54, 1.09);
        k.box(BAR, x + 2.2, 1.75, 1, x + 2.85, 2.2, 1.05); for (let i = 0; i < 4; i++) k.box(STEEL, x + 2.26, 1.81 + i * 0.09, 1.05, x + 2.79, 1.85 + i * 0.09, 1.07);
        for (let i = 0; i < 3; i++) k.box(["#f2c14e", "#8fb4de", "#e8a08c"][(i + c) % 3], x + 1.35 + (i % 2) * 0.35, 1.2 + (i % 3) * 0.17, 1.03, x + 1.62 + (i % 2) * 0.35, 1.42 + (i % 3) * 0.17, 1.05);
        k.rug(own ? "#b5622f" : ["#7f8f6b", "#6b7f98", "#93718f", "#8a7a5c"][c - 1], x + 1.3, 3.1, x + 2.7, 5.2);
      }
      for (const s of k.runs("b").filter((r) => r.z === 1 && r.x < 26)) k.at(s.x, s.z, () => {
        cellBunk(k, 2, BAR, "#3d6fb4", ORANGE); // lower bunk, then the one above on posts
        for (const x of [0.08, 0.92]) for (const z of [0.1, 1.9]) k.bar(BAR, [x, 0, z], [x, 1.45, z], 0.035);
        k.box(BAR, 0.06, 1.05, 0.08, 0.94, 1.11, 1.92).soft("#3d6fb4", 0.1, 1.11, 0.1, 0.9, 1.22, 1.9, 0.04).soft(WHITE, 0.2, 1.22, 0.14, 0.8, 1.3, 0.46, 0.04).soft("#8d6c56", 0.09, 1.13, 1.1, 0.91, 1.25, 1.88, 0.03); for (let i = 0; i < 3; i++) k.bar(BAR, [0.96, 0.3 + i * 0.3, 1.4], [0.96, 0.3 + i * 0.3, 1.8], 0.018);
      });
      for (const s of k.runs("k").filter((r) => r.z === 1)) k.at(s.x, s.z, () => cellToilet(k));
      for (const s of k.runs("d").filter((r) => r.z === 5)) k.at(s.x, s.z, () => {
        k.box(WOOD, 0.06, 0.56, 0.1, 0.94, 0.62, 0.86).box(BAR, 0.1, 0, 0.14, 0.18, 0.56, 0.8).box(BAR, 0.82, 0, 0.14, 0.9, 0.56, 0.8).box(WOOD, 0.18, 0.36, 0.16, 0.82, 0.54, 0.8);
        k.box(WHITE, 0.2, 0.62, 0.36, 0.46, 0.63, 0.7).cyl("#e9eef2", 0.7, 0.3, 0.62, 0.74, 0.05); k.box(["#c8503f", "#3f77a5", "#5f9a6b", "#e0b04c"][s.x % 4], 0.56, 0.62, 0.48, 0.84, 0.69, 0.72); k.soft(INK, 0.16, 0.62, 0.14, 0.42, 0.78, 0.28, 0.02);
      });
      // Upper landings: two more tiers of cell doors with railings, stacked above the back wall.
      for (let tier = 0; tier < 2; tier++) {
        const y = 3 + tier * 1.75, z = -tier * 0.75;
        k.box("#d8d2bd", 0.4, y, z - 0.1, 26, y + 1.75, z + 0.1).box(GREEN, 0.4, y, z + 0.1, 26, y + 0.6, z + 0.12).box("#8a8f94", 0.4, y - 0.12, z, 26, y, z + 1.0).box(YELLOW, 0.4, y - 0.12, z + 1.0, 26, y - 0.04, z + 1.02);
        for (let i = 0; i < 12; i++) { const x = 1.3 + i * 2.05; k.box(BAR, x - 0.06, y, z + 0.1, x + 0.96, y + 1.42, z + 0.14).box(["#557a8f", "#4d7084"][i % 2], x, y, z + 0.14, x + 0.9, y + 1.36, z + 0.18).box(INK, x + 0.28, y + 0.92, z + 0.18, x + 0.62, y + 1.08, z + 0.2).box(STEEL, x + 0.76, y + 0.6, z + 0.18, x + 0.83, y + 0.76, z + 0.22); letters(k, `${(tier + 1) * 10 + i + (tier ? 2 : 0)}`, x + 0.45, y + 1.22, z + 0.18, 0.13, WHITE); }
        for (const h of [0.35, 0.68]) k.bar(STEEL, [0.4, y + h, z + 0.95], [26, y + h, z + 0.95], 0.025); for (let x = 0.4; x <= 26; x += 1.28) k.bar(STEEL, [x, y - 0.1, z + 0.95], [x, y + 0.7, z + 0.95], 0.028);
      }
      k.box(DARK, 0.3, 6.45, -0.95, 26.1, 6.6, 0.3);
      // Landing: roll-call marks, a clock of routine lights, names of the wing.
      k.rug(YELLOW, 1, 8.1, 26, 8.16, 0.018).rug(YELLOW, 1, 9.86, 26, 9.92, 0.018);
      for (let i = 0; i < 12; i++) { const x = 2 + i * 2; k.rug(WHITE, x - 0.3, 8.72, x + 0.3, 8.77, 0.018).rug(WHITE, x - 0.3, 9.23, x + 0.3, 9.28, 0.018).rug(WHITE, x - 0.3, 8.72, x - 0.25, 9.28, 0.018).rug(WHITE, x + 0.25, 8.72, x + 0.3, 9.28, 0.018); }
      k.moving(25.5, 1.75, 7.5, (m) => m.cyl(INK, 0, 0, -0.12, 0, 0.14).box("#ff7b4d", -0.14, 0.02, -0.05, 0.14, 0.17, 0.05, { glow: true }).ball("#ffc09a", 0, 0.1, 0, 0.11, 1, { glow: true }), (o, t) => { o.rotation.y = t * 3; });
      const wall = (text: string, x: number, z: number, bg = DARK) => plaque(k, text, x, 0.8, z + 0.72, 0.2, bg);
      wall("CANTEEN", 3, 10); wall("LIBRARY", 22, 10, "#8a5c38"); wall("GYM", 2.4, 17, "#b5442f");  wall("LAUNDRY", 24, 17, "#4b6f9e"); wall("YARD", 16, 23, "#6f4132");

      // ── Canteen ──
      for (const s of k.runs("k").filter((r) => r.z === 11)) k.at(s.x, s.z, () => {
        counter(k, s.w, 0.95, "#c0c7ce", "#dfe4e8", 0.74); k.bar(STEEL, [0.1, 0.62, 0.98], [s.w - 0.1, 0.62, 0.98], 0.03);
        for (let i = 0; i < 4; i++) { const c = ["#d9822b", "#5f9a6b", "#efe0b0", "#a8452f"][i]; k.box(INK, 0.12 + i * 0.97, 0.81, 0.2, 0.92 + i * 0.97, 0.84, 0.74).soft(c, 0.17 + i * 0.97, 0.83, 0.24, 0.87 + i * 0.97, 0.89, 0.7, 0.02); for (let j = 0; j < 5; j++) k.ball(c, 0.28 + i * 0.97 + (j % 3) * 0.2, 0.9, 0.36 + (j % 2) * 0.2, 0.08, 0.7); }
        for (const x of [0.06, s.w - 0.12]) k.bar(STEEL, [x + 0.03, 0.8, 0.3], [x + 0.03, 1.4, 0.3], 0.02); k.box("#a9d4e8", 0.09, 1.36, 0.22, s.w - 0.09, 1.4, 0.7); for (let i = 0; i < 4; i++) k.ball("#ffd9a0", 0.52 + i * 0.97, 1.33, 0.46, 0.06, 0.8, { glow: true });
      });
      k.moving(10, 1.0, 11.4, (m) => { for (let i = 0; i < 4; i++) m.ball("#ffffff", -1.45 + i * 0.97, (i % 2) * 0.14, 0, 0.07, 1.4, { glow: true }); }, (o, t) => { const u = (t * 0.45) % 1; o.position.y = 1.0 + u * 0.6; o.scale.setScalar(1 - u * 0.8); });
      for (const s of k.runs("t").filter((r) => r.z < 20)) k.at(s.x, s.z, () => messTable(k, s.w));
      k.at(1.5, 11.5, () => bin(k), 0, 0, 0.9);

      // ── Library ──
      k.rug("#8f3d3a", 14, 12.6, 25, 16.2).rug("#a54a45", 14.15, 12.75, 24.85, 16.05, 0.026);
      for (const s of k.runs("v").filter((r) => r.z === 11)) k.at(s.x, s.z, () => bookcase(k, s.w, "#8a5c38", 1.75));
      for (const s of k.runs("d").filter((r) => r.z === 14 && r.x < 26)) k.at(s.x, s.z, () => {
        desk(k, s.w, 1, "#b07f4f", "#5b3d28"); k.box("#f7f0df", 0.4, 0.62, 0.4, 0.74, 0.64, 0.66).box("#f7f0df", 0.76, 0.62, 0.4, 1.1, 0.645, 0.66).box("#c8503f", 0.38, 0.61, 0.38, 1.12, 0.622, 0.68);
        k.cyl("#d6b36a", 1.5, 0.34, 0.62, 0.64, 0.08).bar("#d6b36a", [1.5, 0.63, 0.34], [1.5, 0.88, 0.34], 0.013).soft("#3f8f62", 1.36, 0.86, 0.26, 1.64, 0.95, 0.42, 0.03, { glow: true });
        if (s.x < 18) k.at(2.3, 0.5, () => laptop(k), 0, 0.62); else for (let i = 0; i < 4; i++) k.box(["#4b7fa8", "#e0b04c", "#5f9a6b", "#c8503f"][i], 2.05, 0.62 + i * 0.07, 0.36, 2.45, 0.69 + i * 0.07, 0.66);
      });
      for (const s of k.runs("p").filter((r) => r.x < 26)) k.at(s.x, s.z, () => { // the job board
        for (const x of [0.1, 0.84]) k.box(INK, x, 0, 0.4, x + 0.06, 1.7, 0.48); k.box("#8a5c38", 0.02, 0.62, 0.4, 0.98, 1.72, 0.48).box("#c99b62", 0.08, 0.68, 0.48, 0.92, 1.42, 0.49); letters(k, "JOBS", 0.5, 1.56, 0.48, 0.17, WHITE);
        for (let i = 0; i < 6; i++) k.box(["#f7e08a", WHITE, "#bfe0f2"][i % 3], 0.13 + (i % 3) * 0.26, 0.74 + Math.floor(i / 3) * 0.34, 0.49, 0.34 + (i % 3) * 0.26, 1.02 + Math.floor(i / 3) * 0.34, 0.5);
      });
      k.at(13.5, 11.5, () => globe(k, 0.32));

      // ── Gym ──
      k.rug("#3a414d", 1.2, 18.4, 8.8, 21.9).rug("#c8503f", 1.2, 18.4, 8.8, 18.48, 0.024);
      for (const s of k.runs("s").filter((r) => r.z > 17 && r.z < 23)) k.at(s.x, s.z, () => weightBench(k));
      for (const s of k.runs("v").filter((r) => r.z === 22)) k.at(s.x, s.z, () => { for (const y of [0.3, 0.68]) { k.box(BAR, 0.06, y, 0.24 + (0.68 - y) * 0.4, s.w - 0.06, y + 0.05, 0.6 + (0.68 - y) * 0.4); for (let i = 0; i < 9; i++) { const x = 0.26 + i * 0.43, r = 0.07 + (i % 3) * 0.02; for (const o of [-0.09, 0.09]) roll(k, [INK, "#c8503f", "#3f77a5"][i % 3], x + o - 0.035, x + o + 0.035, y + 0.14, 0.42 + (0.68 - y) * 0.4, r, 8); roll(k, STEEL, x - 0.08, x + 0.08, y + 0.14, 0.42 + (0.68 - y) * 0.4, 0.025, 6); } } for (const x of [0.06, s.w - 0.14]) k.box(BAR, x, 0, 0.24, x + 0.08, 0.74, 0.76); });
      for (const s of k.runs("o").filter((r) => r.z === 21)) {
        k.at(s.x, s.z, () => k.box(BAR, 0.1, 0, 0.1, 0.9, 0.06, 0.9).box(BAR, 0.14, 0, 0.12, 0.22, 2.0, 0.2).box(BAR, 0.14, 1.94, 0.12, 0.22, 2.02, 0.6).box(BAR, 0.14, 1.94, 0.5, 0.58, 2.02, 0.58));
        k.moving(s.x + 0.52, 1.94, s.z + 0.54, (m) => m.cyl(STEEL, 0, 0, -0.28, 0, 0.012).cyl("#c8503f", 0, 0, -1.4, -0.28, 0.2, 0.18).cyl(INK, 0, 0, -0.62, -0.5, 0.205).cyl(INK, 0, 0, -1.3, -1.2, 0.207), (o, t) => { o.rotation.z = Math.sin(t * 2.1) * 0.12; o.rotation.x = Math.cos(t * 1.7) * 0.05; });
      }

      // ── Showers and laundry ──
      for (const s of k.runs("F").filter((r) => r.w === 1 && r.x < 16)) for (let i = 0; i < s.d; i++) k.at(s.x, s.z + i, () => showerStall(k, s.x > 12, i));
      k.moving(0, 1.4, 0, (m) => { for (const x of [10.42, 15.58]) for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j++) m.box("#bdeaf6", x - 0.07 + (j % 2) * 0.12, -0.22 * j, 18.42 + i + (j % 3) * 0.06, x - 0.055 + (j % 2) * 0.12, -0.22 * j + 0.13, 18.435 + i + (j % 3) * 0.06, { glow: true }); }, (o, t) => { o.position.y = 1.42 - ((t * 1.6) % 0.22); });
      for (const x of [11.95, 13.95]) k.box("#5f9fb0", x, 0, 17.42, x + 0.1, 1.75, 17.58); plaque(k, "SHOWERS", 13, 1.8, 17.6, 0.2, "#3f8798", WHITE, 2.1);
      k.rug("#8ec3cf", 12.2, 18.2, 13.8, 22.8, 0.016); for (const [x, z] of [[11.6, 19.5], [14.4, 21.2]]) k.at(x, z, () => k.cyl("#7f98a2", 0, 0, 0.011, 0.02, 0.14));
      for (const s of k.runs("F").filter((r) => r.x > 16)) for (let i = 0; i < Math.max(s.w, s.d); i++) k.at(s.x + (s.w > 1 ? i : 0) + 0.5, s.z + (s.w > 1 ? 0 : i) + 0.5, () => k.at(-0.5, -0.5, () => { washer(k); if (i % 2) k.soft("#f2a65a", 0.2, 0.95, 0.3, 0.7, 1.12, 0.7, 0.05); else k.soft("#8fb4de", 0.24, 0.95, 0.26, 0.5, 1.22, 0.5, 0.03).cyl("#f1c232", 0.7, 0.4, 0.95, 1.18, 0.07); }), s.w > 1 ? 0 : -Math.PI / 2);
      k.moving(18.5, 0.42, 18.91, (m) => { for (let i = 0; i < 4; i++) m.ball([ORANGE, WHITE, "#3f77a5", ORANGE][i], Math.cos(i * 1.57) * 0.12, Math.sin(i * 1.57) * 0.12, 0, 0.075, 1); }, (o, t) => { o.rotation.z = -t * 3.5; });
      for (const s of k.runs("k").filter((r) => r.z === 21)) k.at(s.x, s.z, () => { counter(k, s.w, 0.95, "#8f9bad", "#e8edf2", 0.68); for (let i = 0; i < 4; i++) for (let j = 0; j < 2 + (i % 2); j++) k.soft([ORANGE, "#f2a65a", WHITE, "#8fb4de"][i], 0.2 + i * 0.95, 0.75 + j * 0.1, 0.24, 0.8 + i * 0.95, 0.84 + j * 0.1, 0.74, 0.03); });
      for (const s of k.runs("o").filter((r) => r.z === 22)) k.at(s.x, s.z, () => { k.soft("#4b6f9e", 0.1, 0.1, 0.1, 0.9, 0.62, 0.9, 0.04).ball(ORANGE, 0.36, 0.64, 0.4, 0.2, 0.6).ball(WHITE, 0.62, 0.66, 0.6, 0.18, 0.6).ball("#f2a65a", 0.6, 0.64, 0.32, 0.16, 0.6); for (const x of [0.2, 0.8]) for (const z of [0.2, 0.8]) k.ball(INK, x, 0.05, z, 0.05); });

      // ── Exercise yard: hoop and court lines, tower with a searchlight, fence and wire ──
      const line = (x0: number, z0: number, x1: number, z1: number, c = "#e9efe9") => k.rug(c, Math.min(x0, x1) - 0.04, Math.min(z0, z1) - 0.04, Math.max(x0, x1) + 0.04, Math.max(z0, z1) + 0.04, 0.02);
      k.rug("#5d7f73", 5, 24.6, 12, 31.4, 0.016); line(5, 24.6, 12, 24.6); line(5, 31.4, 12, 31.4); line(5, 24.6, 5, 31.4); line(12, 24.6, 12, 31.4); line(7.3, 24.6, 7.3, 27.4); line(9.7, 24.6, 9.7, 27.4); line(7.3, 27.4, 9.7, 27.4); k.ring("#e9efe9", 8.5, 0.012, 27.4, 1.2, 0.02, true);
      for (const s of k.runs("o").filter((r) => r.z === 24)) k.at(s.x + 0.5, s.z + 0.3, () => { k.cyl(INK, 0, 0, 0, 0.1, 0.24).cyl(STEEL, 0, 0, 0.1, 2.3, 0.05).bar(STEEL, [0, 2.2, 0], [0, 2.3, 0.4], 0.04).box(WHITE, -0.55, 2.05, 0.4, 0.55, 2.8, 0.45).box("#c8503f", -0.2, 2.2, 0.45, 0.2, 2.24, 0.46).box("#c8503f", -0.2, 2.46, 0.45, 0.2, 2.5, 0.46).box("#c8503f", -0.2, 2.2, 0.45, -0.16, 2.5, 0.46).box("#c8503f", 0.16, 2.2, 0.45, 0.2, 2.5, 0.46).ring("#f26a2e", 0, 2.12, 0.68, 0.21, 0.025, true); for (let i = 0; i < 8; i++) { const a = i * 0.785; k.bar(WHITE, [Math.cos(a) * 0.2, 2.1, 0.68 + Math.sin(a) * 0.2], [Math.cos(a + 0.3) * 0.12, 1.8, 0.68 + Math.sin(a + 0.3) * 0.12], 0.008); } });
      k.moving(8.5, 0, 26.2, (m) => m.ball("#e8762c", 0, 0.17, 0, 0.16).ring(INK, 0, 0.17, 0, 0.16, 0.008), (o, t) => { const u = (t * 1.1) % 1; o.position.y = 1.5 * 4 * u * (1 - u) * 0.5; o.rotation.x = t * 2; });
      for (const s of k.runs("s").filter((r) => r.z === 27)) k.at(s.x, s.z, () => { k.box(WOOD, 0.05, 0.36, 0.24, s.w - 0.05, 0.42, 0.44).box(WOOD, 0.05, 0.36, 0.5, s.w - 0.05, 0.42, 0.7); for (const x of [0.3, s.w - 0.42]) k.box("#9aa0a4", x, 0, 0.24, x + 0.12, 0.36, 0.7); if (s.x > 10) { k.soft("#5b6b45", 0.2, 0.42, 0.3, 0.75, 0.66, 0.62, 0.05).box("#c8503f", 1.0, 0.42, 0.34, 1.25, 0.5, 0.58).box("#e0b04c", 1.35, 0.42, 0.36, 1.55, 0.54, 0.56).box(WHITE, 1.7, 0.42, 0.32, 2.0, 0.44, 0.6); } });
      for (const s of k.runs("t").filter((r) => r.z === 30)) k.at(s.x + 0.5, s.z + 0.5, () => { k.cyl("#9aa0a4", 0, 0, 0, 0.5, 0.12).box("#b4babd", -0.4, 0.5, -0.4, 0.4, 0.58, 0.4); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) k.box(INK, -0.3 + i * 0.1, 0.58, -0.3 + j * 0.1, -0.2 + i * 0.1, 0.585, -0.2 + j * 0.1); for (let i = 0; i < 5; i++) k.cyl(i % 2 ? WHITE : "#6b4630", -0.25 + i * 0.12, -0.24 + ((i * 3) % 5) * 0.1, 0.585, 0.7, 0.035, 0.018); });
      for (const s of k.runs("o").filter((r) => r.z === 29)) k.at(s.x, s.z, () => { for (const x of [0.12, 1.5, 2.88]) k.cyl(BAR, x, 0.5, 0, x === 1.5 ? 1.9 : 1.6, 0.05); k.bar(STEEL, [0.12, 1.55, 0.5], [1.5, 1.55, 0.5], 0.03).bar(STEEL, [1.5, 1.85, 0.5], [2.88, 1.55, 0.5], 0.03).box("#a58a5f", 0.05, 0.0, 0.1, 2.95, 0.05, 0.9).box(WOOD, 0.3, 0.3, 0.2, 2.7, 0.38, 0.5); });
      for (const s of k.runs("A").filter((r) => r.x < 26)) {
        k.at(s.x, s.z, () => {
          for (const x of [0.25, 1.75]) for (const z of [0.25, 1.75]) k.box(DARK, x - 0.08, 0, z - 0.08, x + 0.08, 2.4, z + 0.08); k.bar(DARK, [0.25, 0.2, 1.8], [1.75, 2.2, 1.8], 0.04).bar(DARK, [1.75, 0.2, 1.8], [0.25, 2.2, 1.8], 0.04).box("#b9bdb8", 0.1, 0, 0.1, 1.9, 0.1, 1.9);
          k.box("#8a8f94", 0, 2.4, 0, 2, 2.52, 2).box(CREAM, 0.12, 2.52, 0.12, 1.88, 3.0, 1.88).box("#8fc4dc", 0.16, 3.0, 0.16, 1.84, 3.5, 1.84, { glow: true }); for (const x of [0.12, 0.96, 1.8]) k.box(DARK, x, 3.0, 1.8, x + 0.08, 3.5, 1.88);
          k.box(DARK, -0.1, 3.5, -0.1, 2.1, 3.62, 2.1).box("#54706a", 0.3, 3.62, 0.3, 1.7, 3.82, 1.7); letters(k, "TOWER", 1, 2.76, 1.88, 0.2, DARK); k.at(0.02, 1.2, () => k.box(WOOD, 0, 0, 0, 0.02, 0.02, 0.02));
        });
        k.moving(s.x + 1, 3.95, s.z + 1, (m) => m.cyl(INK, 0, 0, -0.16, 0, 0.12).box(INK, -0.17, 0, -0.2, 0.17, 0.3, 0.12).box("#fff3bf", -0.13, 0.04, 0.12, 0.13, 0.26, 0.15, { glow: true }), (o, t) => { o.rotation.y = -1.1 + Math.sin(t * 0.45) * 0.8; });
        k.moving(18, 0.022, 28.5, (m) => m.cyl("#b9b79a", 0, 0, 0, 0.006, 1.1, 1.1, undefined, 20).cyl("#d3cfa6", 0, 0, 0.006, 0.01, 0.75, 0.75, undefined, 20), (o, t) => { o.position.x = 16.5 - Math.sin(t * 0.45) * 5; o.position.z = 28.4 + Math.cos(t * 0.45) * 1.6; });
      }
      for (let x = 1; x < 26; x += 2.5) k.cyl(STEEL, x, 33.45, 0.3, 1.35, 0.045); for (const y of [0.5, 0.9, 1.3]) k.bar(STEEL, [1, y, 33.45], [26, y, 33.45], 0.015); for (let x = 1; x < 26; x += 0.42) k.bar(STEEL, [x, 0.36, 33.45], [Math.min(26, x + 0.84), 1.3, 33.45], 0.007).bar(STEEL, [Math.min(26, x + 0.84), 0.36, 33.45], [x, 1.3, 33.45], 0.007);
      razorWire(k, 1, 26, 1.42, 33.45); razorWire(k, 0.9, 11.6, 1.45, 23.5); razorWire(k, 14.2, 26, 1.45, 23.5);
      for (let i = 0; i < 9; i++) { const x = 1.2 + (i * 5.3) % 23, z = 24.3 + (i * 3.7) % 8; if (x < 4 || x > 13) k.ball("#6d8a58", x, 0.02, z, 0.12, 0.5); }
      // The metal detector arch at the yard door.
      for (const x of [12.02, 13.8]) k.box("#dfe5ea", x, 0, 23.25, x + 0.18, 2.0, 23.75).box("#7ee0a8", x + 0.06, 0.5, 23.75, x + 0.12, 1.7, 23.76, { glow: true }); k.box("#dfe5ea", 12.02, 1.9, 23.25, 13.98, 2.2, 23.75); letters(k, "SCAN", 13, 2.05, 23.75, 0.16, INK);

      staffSide(k);
      plaque(k, map.name, 13, 6.95, -0.3, 0.34, ORANGE, WHITE, 5.4);
    },
  };
}

/** Beyond the staff door: guard office, infirmary, solitary, workshop and gatehouse. */
function staffSide(k: RoomKit) {
  // Guard office: a wall of camera screens over the desk, key cabinet, lockers.
  k.box(INK, 27.6, 1.25, 1, 32.4, 2.7, 1.08); for (let i = 0; i < 8; i++) { const x = 27.7 + (i % 4) * 1.17, y = i < 4 ? 2.02 : 1.33; k.box(["#7fb7c4", "#8fae9b", "#a9b3a0", "#7f9cb0"][i % 4], x, y, 1.08, x + 1.08, y + 0.6, 1.09, { glow: true }).box("#5a7078", x, y, 1.09, x + 1.08, y + 0.18, 1.1).box("#4c5f66", x + 0.2 + (i % 3) * 0.2, y + 0.1, 1.095, x + 0.34 + (i % 3) * 0.2, y + 0.38, 1.105).box("#e2423a", x + 0.96, y + 0.52, 1.09, x + 1.02, y + 0.57, 1.1, { glow: true }); }
  k.moving(0, 0, 0, (m) => { for (let i = 0; i < 8; i++) m.box("#d9f3f6", 27.7 + (i % 4) * 1.17, i < 4 ? 2.02 : 1.33, 1.1, 28.78 + (i % 4) * 1.17, (i < 4 ? 2.02 : 1.33) + 0.03, 1.106, { glow: true }); }, (o, t) => { o.position.y = 0.57 - ((t * 0.35) % 0.57); });
  for (const s of k.runs("d").filter((r) => r.z === 3)) k.at(s.x, s.z, () => {
    desk(k, s.w, 1, "#7d8896", INK); k.at(0.7, 0.42, () => computer(k, "#9fd2b0"), 0, 0.62); k.at(2.0, 0.42, () => computer(k), 0, 0.62); k.soft(INK, 2.7, 0.62, 0.3, 3.0, 0.7, 0.7, 0.02).bar(INK, [2.75, 0.7, 0.35], [2.75, 0.95, 0.3], 0.015);
    k.ring("#d6b36a", 3.4, 0.64, 0.6, 0.09, 0.014, true); for (let i = 0; i < 3; i++) k.bar("#d6b36a", [3.4, 0.64, 0.69], [3.3 + i * 0.1, 0.64, 0.84], 0.014); k.cyl("#c8503f", 1.35, 0.6, 0.62, 0.74, 0.05).cyl("#d9a86a", 3.1, 0.34, 0.62, 0.65, 0.12); k.ring("#d98a5c", 3.1, 0.67, 0.34, 0.06, 0.03, true);
  });
  k.at(29.5, 5.45, () => officeChair(k, DARK));
  for (const s of k.runs("v").filter((r) => r.z < 4 && r.x > 26)) k.at(s.x, s.z, () => {
    if (s.w > 1) lockers(k, s.w, "#5f7f78", "#577570");
    else if (s.z === 3) { k.box(INK, 0.1, 0, 0.2, 0.9, 1.5, 0.7).box("#8a5c38", 0.14, 0.5, 0.7, 0.86, 1.44, 0.72); for (let i = 0; i < 12; i++) k.ring("#d6b36a", 0.24 + (i % 4) * 0.17, 1.26 - Math.floor(i / 4) * 0.26, 0.74, 0.035, 0.01).box("#d6b36a", 0.23 + (i % 4) * 0.17, 1.1 - Math.floor(i / 4) * 0.26, 0.735, 0.25 + (i % 4) * 0.17, 1.23 - Math.floor(i / 4) * 0.26, 0.745); letters(k, "KEYS", 0.5, 0.3, 0.7, 0.14, WHITE); }
    else { k.soft(WHITE, 0.1, 0, 0.15, 0.9, 1.6, 0.8, 0.03).box("#cfe6ea", 0.18, 0.75, 0.8, 0.82, 1.5, 0.81, { glow: true }).box("#d6453d", 0.44, 0.25, 0.8, 0.56, 0.6, 0.82).box("#d6453d", 0.32, 0.37, 0.8, 0.68, 0.48, 0.82); for (let i = 0; i < 6; i++) k.cyl(["#e59a6b", "#5fb27a", "#5aa9d6"][i % 3], 0.28 + (i % 3) * 0.2, 0.84, 0.8 + Math.floor(i / 3) * 0.34, 0.98 + Math.floor(i / 3) * 0.34, 0.05); }
  });
  k.rug("#4c5f78", 28.4, 4.2, 32.6, 6.4); k.at(36.5, 5.5, () => bin(k), 0, 0, 0.9);
  // Infirmary: two beds with their heads to the west, a folding screen and a red cross.
  for (const s of k.runs("b").filter((r) => r.z === 2)) k.at(s.x, s.z + 0.5, () => hospitalBed(k, s.x < 42 ? "#7fc4c0" : "#f0b48f"), Math.PI / 2);
  for (const s of k.runs("o").filter((r) => r.x === 42)) for (let i = 0; i < s.d * 2; i++) k.box("#cfe6df", 42.45 + (i % 2) * 0.08, 0.15, 1.05 + i * 0.48, 42.5 + (i % 2) * 0.08, 1.5, 1.53 + i * 0.48);
  k.box(WHITE, 42, 1.75, 1, 43, 2.65, 1.05).box("#d6453d", 42.38, 1.85, 1.05, 42.62, 2.55, 1.07).box("#d6453d", 42.15, 2.08, 1.05, 42.85, 2.32, 1.07);
  for (const s of k.runs("p").filter((r) => r.x > 26)) k.at(s.x + 0.5, s.z + 0.5, () => plant(k, WHITE, 1.2));
  // Corridor: hazard edge and wayfinding.
  for (let x = 38; x < 46.6; x += 0.5) k.rug(Math.round(x * 2) % 2 ? YELLOW : INK, x, 8.05, x + 0.5, 8.2, 0.018); k.rug("#4f8fd0", 27, 10.5, 46.5, 10.6, 0.018).rug(ORANGE, 27, 10.7, 46.5, 10.8, 0.018);
  plaque(k, "GUARDS", 34.8, 0.8, 7.72, 0.2, "#33506b"); plaque(k, "INFIRMARY", 45, 0.8, 7.72, 0.2, "#b5442f"); plaque(k, "WORKSHOP", 45, 0.8, 12.72, 0.2, "#8a5c38"); plaque(k, "SOLITARY", 35, 0.95, 12.78, 0.2, "#5f5b56"); plaque(k, "STAFF ONLY", 25.75, 1.72, 10.3, 0.14, "#b5442f");
  // Solitary: three bare cells, bars to the south.
  for (const [x0, x1] of [[27, 29.2], [29.8, 33.2], [33.8, 36.7]]) { bars(k, x0, x1, 17.5, 1.75, BAR); k.box(BAR, x0, 1.75, 17.4, x1, 1.88, 17.6); }
  for (const s of k.runs("b").filter((r) => r.z === 13)) k.at(s.x, s.z, () => { cellBunk(k, 2, "#75706a", "#6f7f8e", "#8d8578"); });
  for (const [x, z] of [[28.5, 13.4], [32.6, 13.5], [35.72, 13.4]]) k.at(x, z, () => k.cyl(STEEL, 0, 0, 0.011, 0.15, 0.13, 0.16));
  for (let i = 0; i < 5; i++) k.box("#5f5b56", 30.4 + i * 0.12, 0.75, 12.74, 30.43 + i * 0.12, 1.0, 12.75);

  // Workshop: carpentry bench with vice, saw bench with a spinning blade, mailbags and timber.
  for (const s of k.runs("d").filter((r) => r.z === 14 && r.x > 26)) k.at(s.x, s.z, () => {
    k.box("#a9774a", 0.04, 0.6, 0.12, s.w - 0.04, 0.74, 0.9); for (const x of [0.12, s.w - 0.26]) for (const z of [0.18, 0.7]) k.box("#8a5c38", x, 0, z, x + 0.14, 0.6, z + 0.14); k.box("#8a5c38", 0.2, 0.2, 0.2, s.w - 0.2, 0.25, 0.8);
    k.box("#3f77a5", 0.3, 0.74, 0.62, 0.56, 0.9, 0.86).box("#3f77a5", 0.3, 0.74, 0.92, 0.56, 0.9, 1.0).bar(STEEL, [0.43, 0.82, 0.86], [0.43, 0.82, 1.1], 0.025); k.soft("#c8503f", 2.1, 0.74, 0.3, 2.7, 0.98, 0.6, 0.03).bar(STEEL, [2.2, 1.04, 0.45], [2.6, 1.04, 0.45], 0.02);
    k.bar("#d8b27a", [0.95, 0.76, 0.6], [1.3, 0.76, 0.4], 0.025).box(STEEL, 1.24, 0.74, 0.28, 1.42, 0.8, 0.44).box("#e6c79a", 1.4, 0.74, 0.5, 1.95, 0.78, 0.8); for (let i = 0; i < 6; i++) k.ball("#e6c79a", 1.0 + (i % 3) * 0.12, 0.745, 0.72 + (i % 2) * 0.08, 0.025);
  });
  for (const s of k.runs("k").filter((r) => r.z === 14)) { k.at(s.x, s.z, () => { k.soft("#6f8f78", 0.06, 0, 0.12, s.w - 0.06, 0.62, 0.9, 0.04).box(STEEL, 0.02, 0.62, 0.08, s.w - 0.02, 0.69, 0.94).box("#e6c79a", 0.2, 0.69, 0.55, 1.3, 0.74, 0.8).box(YELLOW, 2.3, 0.3, 0.9, 2.7, 0.5, 0.91).box("#e2423a", 2.42, 0.34, 0.91, 2.58, 0.46, 0.94).box(YELLOW, 1.42, 0.69, 0.28, 1.46, 1.1, 0.34).box(YELLOW, 1.42, 1.04, 0.28, 1.8, 1.1, 0.34); }); k.moving(s.x + 1.62, 0.72, s.z + 0.44, (m) => { disc(m, STEEL, 0, 0, 0, 0.27, 0.02); for (let i = 0; i < 12; i++) { const a = i * 0.5236; m.ball("#e9eef2", Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0, 0.03, 1); } }, (o, t) => { o.rotation.z = -t * 9; }); }
  for (const s of k.runs("o").filter((r) => r.z === 17)) k.at(s.x, s.z, () => { for (let i = 0; i < 4; i++) k.soft(["#8c9c74", "#a0ad86"][i % 2], 0.1 + i * 0.62, 0, 0.14, 0.68 + i * 0.62, 0.62 + (i % 2) * 0.12, 0.78, 0.14).box(INK, 0.3 + i * 0.62, 0.28, 0.78, 0.5 + i * 0.62, 0.36, 0.785); for (let i = 0; i < 6; i++) k.box(["#d8b27a", "#c99b62"][i % 2], 2.7, (Math.floor(i / 3)) * 0.14, 0.16 + (i % 3) * 0.22, 4.9, 0.12 + Math.floor(i / 3) * 0.14, 0.36 + (i % 3) * 0.22); k.box("#d8b27a", 2.8, 0.28, 0.3, 4.8, 0.4, 0.6); });
  for (let i = 0; i < 16; i++) k.ball("#e6c79a", 39.2 + (i * 1.7) % 6.5, 0.02, 15.2 + (i * 0.61) % 1.4, 0.05, 0.4);

  // Gatehouse: the transport van, visitors' desk, bag scanner, barrier and main gate.
  k.rug("#8b9096", 27.4, 21.3, 31.6, 27.7, 0.015); for (const x of [27.5, 31.4]) k.rug(YELLOW, x, 21.4, x + 0.1, 27.6, 0.02);
  for (const s of k.runs("A").filter((r) => r.x > 26)) k.at(s.x, s.z, () => prisonVan(k));
  k.rug("#7d8389", 32.1, 19.2, 34.9, 32.6, 0.014); for (let z = 19.6; z < 32; z += 1.2) k.rug(WHITE, 33.46, z, 33.54, z + 0.6, 0.02);
  for (const s of k.runs("v").filter((r) => r.z === 19)) k.at(s.x, s.z, () => lockers(k, s.w, "#c98a3a", "#bd7f31", 1.5));
  for (const s of k.runs("r")) k.at(s.x, s.z, () => { counter(k, s.w, 0.95, DARK, "#e8dcc4", 0.8); letters(k, "GATEHOUSE", s.w / 2, 0.46, 0.87, 0.24, WHITE); k.at(0.7, 0.42, () => computer(k), Math.PI, 0.87); k.box(WHITE, 1.6, 0.87, 0.4, 2.0, 0.89, 0.8).cyl("#c8503f", 2.4, 0.5, 0.87, 0.99, 0.05).soft(INK, 3.0, 0.87, 0.3, 3.5, 1.06, 0.6, 0.02); for (let i = 0; i < 4; i++) k.box([ORANGE, "#4f8fd0"][i % 2], 2.75 + i * 0.22, 0.87, 0.7, 2.92 + i * 0.22, 0.885, 0.88); });
  k.at(42.5, 20.7, () => stool(k, DARK, 0.1));
  for (const s of k.runs("k").filter((r) => r.z === 25)) { k.at(s.x, s.z, () => { k.box("#7d8896", 0.02, 0.3, 0.16, s.w - 0.02, 0.52, 0.84).box(INK, 0.02, 0.52, 0.2, s.w - 0.02, 0.56, 0.8); for (const x of [0.16, s.w - 0.24]) k.box(BAR, x, 0, 0.24, x + 0.08, 0.3, 0.76); k.soft(WHITE, 0.95, 0.5, 0.08, 2.05, 1.25, 0.92, 0.05).box(INK, 0.94, 0.56, 0.24, 2.06, 0.98, 0.76).box("#8fd0f2", 1.2, 1.02, 0.92, 1.8, 1.18, 0.93, { glow: true }); letters(k, "X-RAY", 1.5, 0.74, 0.92, 0.17, DARK); }); k.moving(s.x, 0.57, s.z + 0.5, (m) => m.soft("#a9b3bd", -0.24, 0, -0.2, 0.24, 0.1, 0.2, 0.02).soft("#8a5c38", -0.14, 0.08, -0.12, 0.14, 0.26, 0.12, 0.03), (o, t) => { o.position.x = s.x + 0.3 + ((t * 0.4) % 2.4); }); }
  for (const s of k.runs("s").filter((r) => r.x > 26)) k.at(s.x, s.z, () => { for (let i = 0; i < s.w; i++) k.at(i + 0.5, 0.5, () => chair(k, BAR, "#4f8fd0"), Math.PI); });
  k.rug("#c9b98f", 41.8, 23.4, 46.2, 26.4);
  for (const s of k.runs("o").filter((r) => r.z === 31)) k.at(s.x, s.z, () => { for (let i = 0; i < 3; i++) k.cyl("#f26a2e", i + 0.5, 0.5, 0, 0.05, 0.24).cyl("#f26a2e", i + 0.5, 0.5, 0.05, 0.75, 0.16, 0.03).cyl(WHITE, i + 0.5, 0.5, 0.3, 0.48, 0.12, 0.085); });
  // The striped barrier lifts and falls; the main gate stands in the front wall.
  k.moving(40.5, 1.32, 29.7, (m) => { for (let i = 0; i < 8; i++) m.box(i % 2 ? WHITE : "#e2423a", 0.1 + i * 0.6, -0.06, -0.05, 0.7 + i * 0.6, 0.06, 0.05); m.box(BAR, -0.4, -0.12, -0.08, 0.1, 0.12, 0.08); }, (o, t) => { o.rotation.z = Math.max(0, Math.min(1, Math.sin(t * 0.35) * 2 + 0.4)) * 1.2; });
  for (const x of [42.4, 47]) k.box(BRICK, x, 0, 33, x + 0.6, 1.5, 33.9).box("#6f4132", x - 0.06, 1.5, 32.95, x + 0.66, 1.6, 33.95); bars(k, 43, 47, 33.4, 1.25, DARK, 0.25); k.box(YELLOW, 43, 0.55, 33.45, 47, 0.68, 33.5); plaque(k, "MAIN GATE", 45, 1.5, 33.5, 0.17, "#b5442f");
}
