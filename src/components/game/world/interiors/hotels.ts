import * as THREE from "three";

import type { RoomDesign, RoomKit } from "./kit";
import { armchair, cake, croissant, disc, flames, from, mug, plate, poster, spin, steam, strip, suitcase, sway, text, till } from "./leisure-props";
import { computer, PALETTE, plant, sofa, stool, wallSign } from "./props";

import type { WorldMap } from "@/game/core/world";

/**
 * Two hotel lobbies on the same building plan. The gallery, its stairs, the lift and the guest-room doors are drawn by the
 * world (they fade when you walk beneath), so nothing here under rows 1 to 5 is taller than 1.65.
 */
const { INK, WHITE } = PALETTE;
interface Look { wood: string; dark: string; metal: string; wall: string; cloth: string; light: string }

/** The desk with its bell, register and flowers, and the pigeonholes of keys behind. */
function reception(k: RoomKit, l: Look, blooms: string) {
  for (const r of k.runs("r")) k.at(r.x, r.z, () => {
    k.box(l.wood, 0.03, 0.08, 0.12, r.w - 0.03, 0.82, 0.88).box(l.dark, 0, 0, 0.1, r.w, 0.1, 0.92).soft(l.light, -0.06, 0.82, 0.04, r.w + 0.06, 0.9, 0.98, 0.04).box(l.metal, 0, 0.74, 0.88, r.w, 0.8, 0.905);
    for (let i = 0; i < 4; i++) k.box(l.dark, 0.14 + i * 0.96, 0.18, 0.88, 0.98 + i * 0.96, 0.68, 0.895).box(l.wood, 0.2 + i * 0.96, 0.24, 0.895, 0.92 + i * 0.96, 0.62, 0.9);
    k.box(l.dark, 0.95, 0.24, 0.9, r.w - 0.95, 0.64, 0.92); text(k, "RECEPTION", r.w / 2, 0.44, 0.925, 0.24, l.metal, { glow: true });
    k.at(0.75, 0.4, () => computer(k), Math.PI, 0.9); k.cyl(l.dark, 2, 0.66, 0.9, 0.93, 0.1).ball(l.metal, 2, 0.94, 0.66, 0.08, 0.8).cyl(l.metal, 2, 0.66, 1.0, 1.03, 0.014);
    k.box(WHITE, 1.25, 0.9, 0.5, 1.7, 0.925, 0.8).box(l.cloth, 1.47, 0.925, 0.5, 1.485, 0.93, 0.8); k.at(2.55, 0.4, () => till(k), Math.PI, 0.9);
    k.cyl("#dfeef2", 3.45, 0.5, 0.9, 1.15, 0.08, 0.11); for (let i = 0; i < 9; i++) k.ball(i % 3 ? blooms : "#6aa35c", 3.45 + Math.cos(i * 2.4) * 0.14, 1.24 + (i % 3) * 0.08, 0.5 + Math.sin(i * 2.4) * 0.13, 0.08);
  });
  for (const r of k.runs("b")) k.at(r.x, r.z, () => {
    k.box(l.wood, 0.02, 0, 0.3, r.w - 0.02, 1.34, 0.42).box(l.dark, 0, 0, 0.3, r.w, 0.42, 0.78).soft(l.wood, -0.04, 1.34, 0.24, r.w + 0.04, 1.42, 0.8, 0.03);
    for (let y = 0; y <= 3; y++) k.box(l.dark, 0.02, 0.42 + y * 0.3, 0.42, r.w - 0.02, 0.45 + y * 0.3, 0.74); for (let i = 0; i <= 10; i++) k.box(l.dark, 0.02 + i * (r.w - 0.07) / 10, 0.42, 0.42, 0.05 + i * (r.w - 0.07) / 10, 1.34, 0.74);
    for (let y = 0; y < 3; y++) for (let i = 0; i < 10; i++) { const x = 0.04 + (i + 0.5) * (r.w - 0.07) / 10, c = k.chance(i, y); if (c > 0.3) k.box(l.metal, x - 0.012, 0.52 + y * 0.3, 0.72, x + 0.012, 0.66 + y * 0.3, 0.75).box(l.cloth, x - 0.05, 0.47 + y * 0.3, 0.73, x + 0.05, 0.56 + y * 0.3, 0.76); if (c < 0.5) k.box(WHITE, x - 0.1, 0.46 + y * 0.3, 0.5, x + 0.08, 0.6 + y * 0.3, 0.53); }
  });
}
function luggageTrolley(k: RoomKit, metal: string, carpet: string, cases: string[]) {
  k.box(metal, -0.46, 0.14, -0.3, 0.46, 0.2, 0.3).box(carpet, -0.42, 0.2, -0.26, 0.42, 0.22, 0.26); for (const x of [-0.38, 0.38]) for (const z of [-0.22, 0.22]) k.cyl(INK, x, z, 0, 0.14, 0.05);
  for (const x of [-0.42, 0.42]) for (const z of [-0.24, 0.24]) k.cyl(metal, x, z, 0.2, 1.25, 0.025); for (const z of [-0.24, 0.24]) for (let i = 0; i < 6; i++) { const a = Math.PI * i / 6, b = Math.PI * (i + 1) / 6; k.bar(metal, [Math.cos(a) * 0.42, 1.25 + Math.sin(a) * 0.3, z], [Math.cos(b) * 0.42, 1.25 + Math.sin(b) * 0.3, z], 0.025); }
  k.bar(metal, [0, 1.55, -0.24], [0, 1.55, 0.24], 0.025).ball(metal, 0, 1.6, 0, 0.06); k.at(-0.18, 0.02, () => suitcase(k, cases[0], 0.95), 0, 0.22); k.at(0.24, 0.04, () => suitcase(k, cases[1], 0.7), 0.15, 0.22); k.soft(cases[2], 0.06, 0.6, -0.14, 0.42, 0.84, 0.16, 0.06);
}
/** The wall above the gallery: raised to clear the guest-room doors, with lamps and pictures between them. */
function gallery(k: RoomKit, l: Look, frame: (k: RoomKit, i: number) => void, lamp: string) {
  k.box(l.wall, 0, 3, 0, 24, 4.7, 1).box(l.wall, 0, 3, 1, 1, 4.7, 6).box(l.wall, 23, 3, 1, 24, 4.7, 6).box(l.metal, 1, 4.5, 1, 23, 4.56, 1.05).box(l.dark, 1, 4.56, 1, 23, 4.7, 1.08).box(l.dark, 1, 1.9, 1, 23, 2.06, 1.04);
  for (const x of [5.4, 8.6, 10.5, 12.5, 14.4, 15.7, 17.5, 19.5, 21.5]) k.box(l.metal, x - 0.03, 3.1, 1, x + 0.03, 3.4, 1.1).cyl(lamp, x, 1.16, 3.35, 3.6, 0.07, 0.11, { glow: true }, 8);
  [8, 15.05, 22.25].forEach((x, i) => poster(k, x, 3.2, 1, i === 2 ? 0.7 : 0.75, 0.85, "#efe0c0", (m) => frame(m, i), l.metal));
  // Clad the lift shaft so it belongs to the building.
  k.box(l.dark, 2.985, 0, 3.985, 5.015, 4.81, 6.015).box(l.metal, 2.96, 2.55, 3.96, 5.04, 2.62, 6.04).box(l.metal, 2.96, 4.74, 3.96, 5.04, 4.84, 6.04);
}
function hearth(k: RoomKit, w: number, stone: string, dark: string, metal: string) {
  k.box(stone, 0, 0, 0, w, 1.3, 0.62).box(dark, w * 0.24, 0.12, 0.62, w * 0.76, 0.95, 0.63).soft(dark, -0.08, 1.3, -0.02, w + 0.08, 1.4, 0.78, 0.03).box(stone, w * 0.2, 1.4, 0, w * 0.8, 3, 0.36).box("#c9b79c", 0.1, 0, 0.6, w - 0.1, 0.1, 0.95);
  for (const x of [0.08, w - 0.36]) k.box(metal, x + 0.05, 0.12, 0.62, x + 0.23, 1.2, 0.66); for (let i = 0; i < 3; i++) k.bar("#5a3320", [w * 0.34, 0.18 + i * 0.05, 0.74], [w * 0.66, 0.2 + i * 0.04, 0.7], 0.06);
  k.box("#ff7a2b", w * 0.28, 0.12, 0.63, w * 0.72, 0.24, 0.64, { glow: true }); k.ring(metal, w / 2, 2.1, 0.38, 0.36, 0.045).add(new THREE.CircleGeometry(0.34, 18).translate(w / 2, 2.1, 0.375), "#d4ecf3");
}

/** The Lantern: midnight walls, burgundy carpets and a canopy of glowing lanterns. */
function lantern(map: WorldMap): RoomDesign {
  const l: Look = { wood: "#7a4a2c", dark: "#4a2a1c", metal: "#e0b04f", wall: "#2a5266", cloth: "#a83a44", light: "#f2e8d6" }, WINE = "#8b2f3b", NIGHT = "#1d3644";
  const lamp = (m: RoomKit, s = 1) => { m.cyl(l.metal, 0, 0, 0.2 * s, 0.26 * s, 0.11 * s, 0.04 * s, undefined, 6).cyl("#ffd68a", 0, 0, -0.14 * s, 0.2 * s, 0.09 * s, 0.13 * s, { glow: true }, 6).cyl(l.metal, 0, 0, -0.19 * s, -0.14 * s, 0.07 * s, 0.1 * s, undefined, 6); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; m.bar(l.metal, [Math.cos(a) * 0.095 * s, -0.14 * s, Math.sin(a) * 0.095 * s], [Math.cos(a) * 0.135 * s, 0.2 * s, Math.sin(a) * 0.135 * s], 0.011 * s); } };
  return {
    floor: (x, z) => (z < 6 ? (x % 2 ? "#7a4a30" : "#70432b") : (x + z) % 2 ? "#f0e7d6" : "#3b5d6c"), wall: (x, z) => (z > 3 && z < 6 && x > 1 && x < 6 ? l.dark : l.wall), skirting: NIGHT, dado: { colour: "#5e3823", height: 1.0, rail: l.metal },
    furnish(k) {
      k.rug(WINE, 11, 11.6, 13, 14.95).rug(l.metal, 11.08, 11.6, 11.14, 14.95, 0.024).rug(l.metal, 12.86, 11.6, 12.92, 14.95, 0.024);
      k.rug(WINE, 8.7, 7.6, 16.2, 11.5).rug(l.metal, 8.86, 7.76, 16.04, 11.34, 0.024).rug("#9c3b46", 8.96, 7.86, 15.94, 11.24, 0.028); for (let i = 0; i < 6; i++) k.at(10 + i * 1.02, 9.55, () => k.box(l.metal, -0.17, 0.028, -0.17, 0.17, 0.033, 0.17), Math.PI / 4);
      k.rug(NIGHT, 18.6, 9.8, 21.9, 14.3).rug("#3f7186", 18.75, 9.95, 21.75, 14.15, 0.024);
      reception(k, l, "#f2c4a0");
      for (const r of k.runs("L")) k.at(r.x + 0.5, r.z + 0.5, () => luggageTrolley(k, l.metal, WINE, ["#3f7186", "#c78a4a", WINE]), 0.35);
      for (const r of k.runs("s")) k.at(r.x, r.z, () => { sofa(k, r.w, "#2f6275", "#3f7a8e"); for (const [x, c] of [[0.35, l.metal], [r.w - 0.65, "#c65763"]] as const) k.soft(c, x, 0.46, 0.34, x + 0.32, 0.74, 0.46, 0.05); });
      for (const r of k.runs("Q")) k.at(r.x + 0.5, r.z + 0.5, () => armchair(k, r.x > 16 ? "#a9743f" : WINE, r.x > 16 ? "#c99055" : "#b85560"), r.x === 9 || r.x > 16 ? -Math.PI / 2 : Math.PI / 2);
      for (const r of k.runs("o")) k.at(r.x, r.z, () => { k.soft(l.wood, 0.1, 0.34, 0.12, r.w - 0.1, 0.42, 0.88, 0.05).box(l.metal, 0.1, 0.35, 0.86, r.w - 0.1, 0.38, 0.89); for (const x of [0.2, r.w - 0.3]) for (const z of [0.2, 0.72]) k.box(l.dark, x, 0, z, x + 0.09, 0.34, z + 0.09); k.at(1.5, 0.5, () => lamp(k, 0.9), 0, 0.6); k.box("#3f7186", 0.4, 0.42, 0.3, 0.8, 0.46, 0.62).box("#c65763", 0.44, 0.46, 0.32, 0.8, 0.49, 0.6); k.at(2.4, 0.5, () => mug(k), 0, 0.42); });
      for (const r of k.runs("O")) { k.at(r.x + 1, r.z, () => hearth(k, r.d, "#d9cbb3", "#33211a", l.metal), -Math.PI / 2); k.at(r.x + 0.3, r.z + r.d / 2, () => flames(k, 0, 0.18, 0, 1.0, 0.55), -Math.PI / 2); }
      // The cocktail bar beneath the gallery.
      for (const r of k.runs("F")) k.at(r.x, r.z, () => { k.box(l.dark, 0.02, 0, 0.04, r.w - 0.02, 1.6, 0.14); for (let s = 0; s < 3; s++) { const y = 0.5 + s * 0.38; k.box(l.metal, 0.04, y - 0.03, 0.14, r.w - 0.04, y, 0.5).box("#ffdf9e", 0.06, y, 0.14, r.w - 0.06, y + 0.3, 0.15, { glow: true }); for (let i = 0; i < 17; i++) { const c = ["#3f8a63", "#c65763", "#e0b04f", "#8fc4d6", "#7b5a9c"][(i * 3 + s) % 5]; k.cyl(c, 0.24 + i * 0.345, 0.32, y, y + 0.17, 0.055).cyl(c, 0.24 + i * 0.345, 0.32, y + 0.17, y + 0.27, 0.05, 0.018); } } k.box(l.wood, 0.02, 0, 0.1, r.w - 0.02, 0.46, 0.66); });
      for (const r of k.runs("k")) k.at(r.x, r.z, () => { k.box(WINE, 0.04, 0.06, 0.2, r.w - 0.04, 0.86, 0.72).soft(l.wood, -0.04, 0.86, 0.1, r.w + 0.04, 0.93, 0.84, 0.03).bar(l.metal, [0.1, 0.2, 0.84], [r.w - 0.1, 0.2, 0.84], 0.025); for (let i = 0; i < 11; i++) k.box(l.metal, 0.3 + i * 0.53, 0.3, 0.72, 0.33 + i * 0.53, 0.8, 0.73); for (let i = 0; i < 5; i++) k.at(0.7 + i * 1.15, 1.0, () => stool(k, l.metal, 0.5)); for (let i = 0; i < 4; i++) k.cyl("#dff1f5", 1 + i * 1.3, 0.5, 0.93, 0.96, 0.06).cyl("#dff1f5", 1 + i * 1.3, 0.5, 0.96, 1.04, 0.012).cyl(["#ff9c6b", "#ffd257", "#f58aa6", "#8fd6b0"][i], 1 + i * 1.3, 0.5, 1.04, 1.16, 0.02, 0.09); });
      for (const r of k.runs("t")) k.at(r.x + 0.5, r.z + 0.5, () => { k.box(l.dark, -0.4, 0, -0.28, 0.4, 0.6, 0.3).soft(l.wood, -0.44, 0.6, -0.32, 0.44, 0.66, 0.34); k.box("#c8b48a", -0.3, 0.66, -0.22, 0.3, 0.9, 0.2).cyl(l.metal, 0, 0.02, 0.9, 0.96, 0.05).cyl(INK, 0, 0, 0.9, 0.92, 0.2).cyl(l.metal, 0.12, 0, 0.92, 1.3, 0.03, 0.17); });
      for (const r of k.runs("v")) k.at(r.x, r.z + 1, () => { k.soft(l.dark, 0.2, 0, 0.1, 0.8, 0.34, 0.6, 0.03).box(l.wood, 0.27, 0.34, 0.14, 0.73, 1.5, 0.52).soft(l.dark, 0.18, 1.5, 0.1, 0.82, 2.1, 0.6, 0.06).box("#2a1712", 0.34, 0.44, 0.52, 0.66, 1.4, 0.53); k.add(new THREE.CircleGeometry(0.22, 18).translate(0.5, 1.8, 0.605), "#fdf4dc", { glow: true }); k.box(INK, 0.49, 1.8, 0.606, 0.51, 1.96, 0.612).box(INK, 0.5, 1.79, 0.606, 0.62, 1.81, 0.612); k.moving(0.5, 1.36, 0.55, (m) => m.box(l.metal, -0.012, -0.62, 0, 0.012, 0, 0.012).ball(l.metal, 0, -0.66, 0, 0.09), sway(0.2, 3.1)); }, Math.PI / 2);
      for (const r of k.runs("p")) k.at(r.x + 0.5, r.z + 0.5, () => plant(k, l.metal, r.z < 5 ? 1 : 1.35));
      // The canopy of lanterns that gives the place its name.
      k.moving(12.5, 3.35, 9.6, (m) => { m.ring(l.metal, 0, 0, 0, 1.25, 0.035, true).ring(l.metal, 0, 0.32, 0, 0.6, 0.03, true).bar(l.metal, [0, 0.3, 0], [0, 1.3, 0], 0.02); for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9, d = 0.35 + (i % 3) * 0.16; m.bar(l.metal, [Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25], [Math.cos(a) * 1.25, -d + 0.2, Math.sin(a) * 1.25], 0.01); m.at(Math.cos(a) * 1.25, Math.sin(a) * 1.25, () => lamp(m, 1.15), 0, -d); m.bar(l.metal, [Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25], [Math.cos(a) * 0.6, 0.32, Math.sin(a) * 0.6], 0.012); } m.at(0, 0, () => lamp(m, 2.2), 0, -0.25); }, from((o, _home, t) => { o.rotation.y = t * 0.12; o.rotation.z = Math.sin(t * 0.9) * 0.018; }));
      gallery(k, l, (m, i) => { disc(m, ["#e0b04f", "#c65763", "#8fc4d6"][i], 0, 0.12, 0.17); strip(m, NIGHT, -0.33, -0.4, 0.33, -0.12); strip(m, "#3f7186", -0.33, -0.12, 0.1, -0.02, 0.005); }, "#ffd68a");
      wallSign(k, map.name.toUpperCase(), 11.95, 4.9, 1, { bg: NIGHT, fg: "#ffd98c", w: 6.4, h: 0.5 }, l.metal);
      for (const x of [9, 15]) k.at(x, 14.2, () => { k.cyl(l.metal, 0, 0, 0, 0.05, 0.2).cyl(l.metal, 0, 0, 0.05, 1.05, 0.03); lamp(k, 1.1); k.at(0, 0, () => lamp(k, 1.3), 0, 1.25); });
    },
  };
}

/** The Garden House: a conservatory of a lobby, green and sunny, around a fountain. */
function garden(map: WorldMap): RoomDesign {
  const l: Look = { wood: "#c99055", dark: "#7d5a3a", metal: "#d9a86a", wall: "#dfe9cb", cloth: "#5f8f5a", light: "#fbf5e6" }, LEAF = "#5f9a58", BLUSH = "#ec9aa0", CREAM = "#fbf3df";
  const wicker = (k: RoomKit, turn: number) => k.at(0, 0, () => { k.cyl(l.wood, 0, 0, 0, 0.32, 0.3, 0.36).cyl(CREAM, 0, 0, 0.32, 0.42, 0.34); for (let i = 0; i < 7; i++) { const a = Math.PI * (i / 6); k.box(i % 2 ? l.wood : "#b98048", Math.cos(a) * 0.38 - 0.08, 0.3, Math.sin(a) * 0.34 - 0.05, Math.cos(a) * 0.38 + 0.08, 0.62 + Math.sin(a) * 0.36, Math.sin(a) * 0.34 + 0.05); } k.soft(BLUSH, -0.17, 0.42, 0.1, 0.17, 0.72, 0.22, 0.05); }, turn);
  const tree = (k: RoomKit) => { k.soft("#e9dcc2", -0.34, 0, -0.34, 0.34, 0.44, 0.34, 0.05).box("#5b4030", -0.28, 0.42, -0.28, 0.28, 0.46, 0.28).cyl("#8a6242", 0, 0, 0.44, 1.25, 0.06, 0.05); for (let i = 0; i < 8; i++) k.ball(["#4f8f4e", "#6bab5c", "#7dbd68"][i % 3], Math.cos(i * 0.9) * 0.28, 1.4 + (i % 3) * 0.2, Math.sin(i * 0.9) * 0.28, 0.28); for (let i = 0; i < 9; i++) k.ball("#f39a3b", Math.cos(i * 2.3) * 0.48, 1.32 + (i % 4) * 0.16, Math.sin(i * 2.3) * 0.48, 0.07); };
  return {
    floor: (x, z) => (z < 6 ? ["#d9b27c", "#cfa66f", "#e0bb87"][(x + (z % 2)) % 3] : (x + z) % 2 ? "#e3a07a" : "#f0dcc0"), wall: (x, z) => (z > 3 && z < 6 && x > 1 && x < 6 ? "#7d9a70" : l.wall), skirting: "#6d8a60", dado: { colour: "#fbf7ea", height: 1.05, rail: "#8fae7e" },
    furnish(k) {
      k.rug("#88b07a", 11, 11.4, 13, 14.95).rug(CREAM, 11.1, 11.4, 11.16, 14.95, 0.024).rug(CREAM, 12.84, 11.4, 12.9, 14.95, 0.024); k.rug("#88b07a", 14.5, 11.3, 18.6, 13.8).rug("#a7c998", 14.65, 11.45, 18.45, 13.65, 0.024);
      reception(k, { ...l, dark: "#7d9a70" }, BLUSH);
      for (const r of k.runs("L")) k.at(r.x + 0.5, r.z + 0.5, () => luggageTrolley(k, l.metal, LEAF, ["#e7b75f", "#6fa7a0", BLUSH]), -0.3);
      // The fountain.
      for (const r of k.runs("T")) k.at(r.x + 1, r.z + 1, () => {
        k.cyl("#e9dfca", 0, 0, 0, 0.46, 0.98, 0.98, undefined, 16).cyl("#d8ccb2", 0, 0, 0.46, 0.52, 1.02, 1.02, undefined, 16).cyl("#7cc8dc", 0, 0, 0.52, 0.53, 0.86, 0.86, { glow: true }, 16).cyl("#e9dfca", 0, 0, 0.5, 1.0, 0.16, 0.12).cyl("#e9dfca", 0, 0, 0.98, 1.1, 0.2, 0.5, undefined, 14).cyl("#8fd6e6", 0, 0, 1.1, 1.11, 0.44, 0.44, { glow: true }, 14).cyl("#e9dfca", 0, 0, 1.1, 1.42, 0.07).ball("#e9dfca", 0, 1.48, 0, 0.11);
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.ball(i % 3 ? "#6bab5c" : BLUSH, Math.cos(a) * 0.95, 0.56, Math.sin(a) * 0.95, 0.09); }
        k.moving(0, 1.1, 0, (m) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (let j = 0; j < 4; j++) m.ball("#c8f0f8", Math.cos(a) * (0.44 + j * 0.07), 0.02 - j * j * 0.055, Math.sin(a) * (0.44 + j * 0.07), 0.045, 1.5, { glow: true }); } }, from((o, home, t) => { const p = (t * 2.2) % 1; o.position.y = home.y - p * 0.1; o.scale.set(1 + p * 0.09, 1, 1 + p * 0.09); }));
        k.moving(0, 0.535, 0, (m) => { m.ring("#e6fbff", 0, 0, 0, 0.42, 0.012, true, { glow: true }).ring("#e6fbff", 0, 0, 0, 0.6, 0.012, true, { glow: true }); }, (o, t) => { const p = (t * 0.5) % 1; o.scale.set(0.9 + p * 0.45, 1, 0.9 + p * 0.45); });
      });
      for (const r of k.runs("s")) k.at(r.x === 9 ? r.x : r.x + 1, r.x === 9 ? r.z + r.d : r.z, () => { k.soft(l.wood, 0.04, 0.3, 0.2, r.d - 0.04, 0.38, 0.86, 0.04).soft(BLUSH, 0.08, 0.38, 0.24, r.d - 0.08, 0.46, 0.84, 0.05); for (const x of [0.12, r.d - 0.2]) k.box(l.dark, x, 0, 0.26, x + 0.08, 0.3, 0.8); for (let x = 0.1; x < r.d - 0.1; x += 0.2) k.box(l.wood, x, 0.38, 0.12, x + 0.08, 0.88, 0.17); k.box(l.wood, 0.04, 0.86, 0.1, r.d - 0.04, 0.94, 0.19); }, r.x === 9 ? Math.PI / 2 : -Math.PI / 2);
      for (const r of k.runs("Q")) k.at(r.x + 0.5, r.z + 0.5, () => wicker(k, r.x === 15 ? -Math.PI / 2 : Math.PI / 2));
      for (const r of k.runs("o")) k.at(r.x + 0.5, r.z + 0.5, () => { k.cyl(l.wood, 0, 0, 0, 0.36, 0.22, 0.1).cyl(CREAM, 0, 0, 0.36, 0.42, 0.42, 0.42, undefined, 16); k.at(-0.14, 0.05, () => mug(k, BLUSH), 0, 0.42); k.at(0.16, -0.05, () => cake(k, "#fff4de", "#e8b765", 0.1), 0, 0.42); });
      // Tea and cake counter, and breakfast tables beneath the gallery.
      for (const r of k.runs("k")) k.at(r.x, r.z, () => {
        k.box("#7d9a70", 0.03, 0.06, 0.1, r.w - 0.03, 0.74, 0.86).soft(CREAM, -0.02, 0.74, 0.04, r.w + 0.02, 0.81, 0.94, 0.03); for (let i = 0; i < 8; i++) k.box("#93b085", 0.12 + i * 0.6, 0.16, 0.86, 0.6 + i * 0.6, 0.66, 0.875);
        k.at(0.5, 0.45, () => { k.cyl(l.metal, 0, 0, 0, 0.5, 0.2, 0.22).cyl(l.metal, 0, 0, 0.5, 0.6, 0.22, 0.06).cyl(INK, 0, 0.22, 0.12, 0.16, 0.03); }, 0, 0.81); steam(k, 0.5, 1.4, 0.45, 0.8);
        for (let i = 0; i < 6; i++) k.at(1.2 + i * 0.42, 0.45, () => (i % 2 ? (plate(k), k.at(0, 0, () => croissant(k), 0.6, 0.02)) : cake(k, [BLUSH, "", "#fff4de", "", "#8a4b2a"][i], "#c98a4a", 0.13)), 0, 0.81); for (let i = 0; i < 8; i++) k.at(3.9 + (i % 4) * 0.26, 0.3 + Math.floor(i / 4) * 0.28, () => mug(k, i % 2 ? CREAM : "#a7c998"), 0, 0.81);
        k.box(l.wood, 0.1, 1.3, -0.0, r.w - 0.1, 1.34, 0.26); for (let i = 0; i < 12; i++) k.cyl(["#e7b75f", BLUSH, "#6fa7a0"][i % 3], 0.3 + i * 0.4, 0.13, 1.34, 1.52, 0.08);
      });
      for (const r of k.runs("t")) k.at(r.x + 0.5, r.z + 0.5, () => {
        if (r.z > 9) { k.at(0, 0, () => { k.cyl(l.metal, 0, 0, 0, 0.05, 0.26).cyl(l.metal, 0, 0, 0.05, 1.7, 0.03); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; k.bar(l.metal, [Math.cos(a) * 0.3, 1.0, Math.sin(a) * 0.3], [Math.cos(a) * 0.3, 1.45, Math.sin(a) * 0.3], 0.01).bar(l.metal, [Math.cos(a) * 0.3, 1.45, Math.sin(a) * 0.3], [0, 1.72, 0], 0.01); } k.cyl(l.metal, 0, 0, 0.97, 1.01, 0.31).bar(l.wood, [-0.29, 1.18, 0], [0.29, 1.18, 0], 0.014).ball("#f7cf4f", 0.08, 1.27, 0, 0.08, 1.1).ball("#f7cf4f", 0.12, 1.38, 0.02, 0.05).ball("#6fb7d6", -0.11, 1.26, 0, 0.075, 1.1).ball("#6fb7d6", -0.08, 1.36, 0.02, 0.05); }); return; }
        k.cyl(CREAM, 0, 0, 0, 0.05, 0.24).cyl(CREAM, 0, 0, 0.05, 0.56, 0.04).cyl(CREAM, 0, 0, 0.56, 0.61, 0.44, 0.44, undefined, 16); k.at(0, 0, () => { k.cyl("#dfeef2", 0, 0, 0, 0.14, 0.04); k.ball(BLUSH, 0, 0.2, 0, 0.08); }, 0, 0.61); k.at(0.22, 0.12, () => mug(k, "#a7c998"), 0, 0.61); k.at(-0.2, 0.1, () => { plate(k); k.at(0, 0, () => croissant(k), 0, 0.02); }, 0, 0.61);
      });
      // A round-bellied stove by the stairs.
      for (const r of k.runs("O")) k.at(r.x + 0.5, r.z + 0.5, () => { k.cyl("#d8ccb2", 0, 0, 0, 0.08, 0.48, 0.48, undefined, 14).cyl("#4a5a4c", 0, 0, 0.16, 0.86, 0.32, 0.36).cyl("#4a5a4c", 0, 0, 0.86, 0.96, 0.4, 0.3).cyl("#4a5a4c", 0, 0, 0.96, 3, 0.09); for (const a of [0.8, 2.4, 3.9, 5.4]) k.cyl(INK, Math.cos(a) * 0.26, Math.sin(a) * 0.26, 0.08, 0.18, 0.035); k.box("#ff9a3c", -0.36, 0.34, -0.18, -0.33, 0.7, 0.18, { glow: true }).box("#ff9a3c", -0.18, 0.34, 0.33, 0.18, 0.7, 0.355, { glow: true }).box(l.metal, -0.22, 0.3, 0.32, 0.22, 0.34, 0.37); k.at(0, 0.38, () => flames(k, 0, 0.36, 0, 0.24, 0.26)); });
      k.runs("p").forEach((r) => k.at(r.x + 0.5, r.z + 0.5, () => { if (r.z > 5 && r.x !== 1 || r.z > 10) tree(k); else plant(k, "#d98a68", r.z < 6 ? 1.1 : 1.4); }));
      // Trellis and climbing roses on the side wall, sunny windows either side of the front of the gallery.
      for (const x of [1.03, 22.97]) for (let i = 0; i < 9; i++) { k.box(l.light, x - 0.015, 1.1, 6.4 + i * 0.85, x + 0.015, 2.9, 6.45 + i * 0.85); if (i < 7) k.box(l.light, x - 0.015, 1.25 + i * 0.26, 6.4, x + 0.015, 1.29 + i * 0.26, 13.25); }
      for (const x of [1.12, 22.88]) for (let i = 0; i < 46; i++) { const z = 6.5 + k.chance(i, x) * 6.7, y = 1.2 + k.chance(i, x, 2) * 1.7; k.ball(i % 4 ? ["#5f9a58", "#79b56a"][i % 2] : [BLUSH, "#fff3f0"][Math.floor(i / 4) % 2], x, y, z, i % 4 ? 0.15 : 0.1, 0.9); }
      gallery(k, { ...l, dark: "#7d9a70" }, (m, i) => { strip(m, "#4f8f4e", -0.015, -0.3, 0.015, 0.05, 0.004); for (let j = 0; j < 6; j++) disc(m, [BLUSH, "#f7cf4f", "#8fb7e0"][i], Math.cos(j * 1.05) * 0.12, 0.14 + Math.sin(j * 1.05) * 0.12, 0.075, 0.006, 8); disc(m, "#fff3d6", 0, 0.14, 0.07, 0.009, 10); disc(m, "#6bab5c", 0.12, -0.14, 0.08, 0.005, 5); }, "#fff0c4");
      wallSign(k, map.name.toUpperCase(), 11.95, 4.9, 1, { bg: "#5f8f5a", fg: "#fdf6e0", w: 7, h: 0.5 }, l.metal);
      // Hanging baskets turn slowly over the lobby.
      for (const [x, z] of [[8.4, 11.4], [16.2, 9.4]]) k.moving(x, 2.5, z, (m) => { m.cyl(l.wood, 0, 0, -0.1, 0.12, 0.14, 0.28); for (let i = 0; i < 12; i++) m.ball(i % 3 ? (i % 2 ? "#5f9a58" : "#79b56a") : BLUSH, Math.cos(i * 0.52) * 0.26, 0.16 - (i % 4) * 0.09, Math.sin(i * 0.52) * 0.26, 0.12); for (let i = 0; i < 3; i++) m.bar(l.dark, [Math.cos(i * 2.1) * 0.26, 0.1, Math.sin(i * 2.1) * 0.26], [0, 0.8, 0], 0.008); }, spin(0.25));
    },
  };
}

export const HOTEL_DESIGNS: Record<string, (map: WorldMap) => RoomDesign> = { "hotel-0": lantern, "hotel-1": garden };
