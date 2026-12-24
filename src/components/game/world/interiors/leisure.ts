import * as THREE from "three";

import { HOTEL_DESIGNS } from "./hotels";
import type { RoomDesign, RoomKit } from "./kit";
import { armchair, board, cup, disc, from, poster, spin, strip, text } from "./leisure-props";
import { PALETTE, plant, sofa, stool, wallClock, wallSign } from "./props";
import { RESTAURANTS } from "./restaurants";
import { SHOPS } from "./shops";
import { stationDesign, terminal } from "./transport";

import type { WorldMap } from "@/game/core/world";

/** The home garage and the community party; the other leisure rooms live in their own files. */
const { INK, STEEL, WHITE } = PALETTE;

/** The garage: your bays, a car lift, and a proper workshop along the back wall. Cars and bikes are placed by the world. */
function garage(map: WorldMap): RoomDesign {
  const PURPLE = "#7a3cf0", SUN = "#ffc933", RED = "#d8392f", BLUE = "#2f6fc0", PEG = "#d6aa6a";
  const wrench = (k: RoomKit, x: number, y: number, s: number, c = STEEL) => { k.box(c, x - 0.025 * s, y - 0.2 * s, 2.06, x + 0.025 * s, y + 0.14 * s, 2.09).ring(c, x, y + 0.19 * s, 2.075, 0.055 * s, 0.02 * s).ring(c, x, y - 0.22 * s, 2.075, 0.04 * s, 0.018 * s); };
  const tyre = (k: RoomKit, x: number, y: number, z: number, r = 0.34) => { k.ring("#23262c", x, y, z, r * 0.74, r * 0.27, true).cyl("#aab3bd", x, z, y - 0.07, y + 0.07, r * 0.5, r * 0.5, undefined, 10).cyl("#6d7681", x, z, y + 0.07, y + 0.085, r * 0.16); };
  return {
    floor: (x, z) => ((x * 3 + z * 5) % 7 < 3 ? "#9a9fa8" : "#a3a8b0"), wall: (x, z) => (z < 2 ? "#e9e4ee" : "#dcd6e6"), skirting: INK, dado: { colour: "#8f86a8", height: 0.55, rail: SUN },
    furnish(k) {
      // Two bays with numbers and hatched edges.
      k.rug("#b4b9c1", 1.65, 2.95, 5.45, 8.75, 0.014).rug("#b4b9c1", 5.55, 2.95, 9.45, 8.75, 0.014);
      for (const x of [1.6, 5.5, 9.5]) k.rug(PURPLE, x - 0.05, 2.9, x + 0.05, 8.8, 0.024); k.rug(PURPLE, 1.55, 2.86, 9.55, 2.96, 0.024); text(k, "1", 3.5, 0.026, 8.2, 0.7, PURPLE, { flat: true }); text(k, "2", 7.5, 0.026, 8.2, 0.7, PURPLE, { flat: true });
      for (let i = 0; i < 10; i++) k.rug(i % 2 ? INK : SUN, 9 + i * 0.5, 10.55, 9.5 + i * 0.5, 10.75, 0.022);
      for (const [x, z, r] of [[11.6, 8.9, 0.28], [4.4, 9.6, 0.2]] as const) k.cyl("#6f747d", x, z, 0.011, 0.016, r, r, undefined, 12).cyl("#5f646d", x + 0.08, z, 0.016, 0.019, r * 0.5);
      // The lift: two posts either side of bay 2, with arms folded at floor level.
      for (const s of k.runs("L")) k.at(s.x + 0.5, s.z + 0.5, () => { const d = s.x < 7 ? 1 : -1; k.box(INK, -0.32, 0, -0.32, 0.32, 0.05, 0.32).box(BLUE, -0.15, 0.05, -0.17, 0.15, 2.5, 0.17).box("#24548f", d * 0.15 - 0.03, 0.05, -0.08, d * 0.15 + 0.03, 2.4, 0.08).box(SUN, d * 0.2 - 0.09, 0.12, -0.13, d * 0.2 + 0.09, 0.4, 0.13); for (const a of [-0.7, 0.7]) k.bar(SUN, [d * 0.25, 0.13, 0], [d * 0.95, 0.13, a], 0.035).cyl(INK, d * 0.95, a, 0.06, 0.18, 0.075); for (let i = 0; i < 5; i++) k.box(i % 2 ? INK : SUN, -0.155, 0.5 + i * 0.12, 0.17, 0.155, 0.62 + i * 0.12, 0.176); if (d > 0) k.box(INK, -0.1, 1.2, 0.17, 0.1, 1.5, 0.24).ball("#58c06a", 0, 1.42, 0.25, 0.03, 1, { glow: true }).ball(RED, 0, 1.3, 0.25, 0.03, 1, { glow: true }); });
      k.box(BLUE, 5.35, 2.5, 5.36, 9.65, 2.62, 5.64);
      // Workbench: vice, open toolbox, jars, and the engine on the go.
      for (const s of k.runs("k")) k.at(s.x, s.z, () => {
        k.soft("#b9824c", 0, 0.68, 0.04, s.w, 0.78, 0.92, 0.03).box("#7f5732", 0.08, 0, 0.12, 0.2, 0.68, 0.84).box("#7f5732", s.w - 0.2, 0, 0.12, s.w - 0.08, 0.68, 0.84).box("#7f5732", 0.1, 0.18, 0.14, s.w - 0.1, 0.24, 0.84);
        k.soft(BLUE, 0.2, 0.78, 0.5, 0.5, 0.9, 0.84, 0.03).box("#c9d0d8", 0.2, 0.9, 0.56, 0.32, 1.02, 0.8).box("#c9d0d8", 0.38, 0.9, 0.56, 0.5, 1.02, 0.8).bar(STEEL, [0.5, 0.95, 0.68], [0.72, 0.95, 0.68], 0.02);
        k.box(RED, 0.95, 0.78, 0.36, 1.55, 0.98, 0.72).box("#a82a22", 0.95, 0.98, 0.3, 1.55, 1.2, 0.36).bar(INK, [1.05, 1.0, 0.54], [1.45, 1.0, 0.54], 0.02); for (let i = 0; i < 4; i++) k.bar(STEEL, [1.05 + i * 0.13, 0.98, 0.45], [1.08 + i * 0.13, 1.1, 0.42], 0.018);
        k.box("#8b949e", 2.05, 0.78, 0.32, 2.75, 1.08, 0.78).box("#aab3bd", 2.12, 1.08, 0.36, 2.4, 1.24, 0.74).box("#aab3bd", 2.45, 1.08, 0.36, 2.7, 1.24, 0.74); for (let i = 0; i < 4; i++) k.cyl(RED, 2.16 + i * 0.17, 0.55, 1.24, 1.32, 0.04); k.ring("#23262c", 2.4, 0.94, 0.8, 0.11, 0.03);
        for (let i = 0; i < 4; i++) k.cyl("#cfe6ef", 3.1 + i * 0.2, 0.3, 0.78, 0.96, 0.07).cyl([SUN, RED, BLUE, PURPLE][i], 3.1 + i * 0.2, 0.3, 0.96, 1.0, 0.075); k.cyl(SUN, 3.3, 0.65, 0.78, 0.84, 0.13).cyl(INK, 3.3, 0.65, 0.84, 0.86, 0.05);
        for (let i = 0; i < 3; i++) k.soft(["#8a6f4c", "#6d7681", "#8a6f4c"][i], 0.4 + i * 1.1, 0.24, 0.24, 1.2 + i * 1.1, 0.56, 0.78, 0.03);
      });
      // The tool wall, each tool in its painted outline.
      k.box("#8a5f36", 9.95, 1.18, 2, 14.05, 2.72, 2.03).box(PEG, 10, 1.23, 2.03, 14, 2.67, 2.05); for (let x = 0; x < 16; x++) for (let y = 0; y < 5; y++) k.box("#a87d44", 10.14 + x * 0.25, 1.4 + y * 0.27, 2.05, 10.17 + x * 0.25, 1.43 + y * 0.27, 2.053);
      for (let i = 0; i < 6; i++) wrench(k, 10.3 + i * 0.22, 2.18, 1.25 - i * 0.11); k.box("#8a5a34", 11.8, 1.75, 2.06, 11.87, 2.35, 2.1).box(STEEL, 11.68, 2.3, 2.05, 12.0, 2.44, 2.14).box(RED, 12.28, 1.8, 2.06, 12.36, 2.1, 2.12).box(STEEL, 12.3, 2.1, 2.07, 12.34, 2.5, 2.1).box(SUN, 12.5, 1.8, 2.06, 12.58, 2.1, 2.12).box(STEEL, 12.52, 2.1, 2.07, 12.56, 2.42, 2.1);
      k.box("#8a5a34", 12.85, 2.2, 2.06, 13.1, 2.5, 2.1); k.box(STEEL, 13.1, 2.28, 2.06, 13.82, 2.42, 2.08); k.ring("#ef7d2d", 13.45, 1.75, 2.1, 0.19, 0.035).ring("#ef7d2d", 13.45, 1.75, 2.13, 0.14, 0.03); for (let i = 0; i < 5; i++) k.bar([RED, SUN, BLUE, INK, PURPLE][i], [10.3 + i * 0.2, 1.36, 2.09], [10.3 + i * 0.2, 1.62, 2.09], 0.022);
      // Metal shelves of paint, oil and boxes along the left wall.
      for (const s of k.runs("b")) k.at(s.x, s.z + s.d, () => { for (const x of [0.04, s.d - 0.1]) for (const z of [0.06, 0.74]) k.box(STEEL, x, 0, z, x + 0.06, 1.8, z + 0.06); for (let r = 0; r < 4; r++) { const y = 0.14 + r * 0.52; k.box("#c5ccd4", 0.04, y - 0.04, 0.06, s.d - 0.04, y, 0.8); for (let i = 0; i < 6 && r < 4; i++) { const x = 0.32 + i * 0.47; if ((i + r) % 3 === 0) k.box("#c99a62", x - 0.19, y, 0.18, x + 0.19, y + 0.3, 0.7).box("#efe0c0", x - 0.04, y, 0.7, x + 0.04, y + 0.3, 0.705); else if ((i + r) % 3 === 1) for (const dx of [-0.1, 0.12]) k.cyl(WHITE, x + dx, 0.55, y, y + 0.22, 0.095).cyl([RED, BLUE, SUN, PURPLE, "#58a65c"][(i * 2 + r) % 5], x + dx, 0.55, y + 0.04, y + 0.17, 0.098).cyl(STEEL, x + dx, 0.55, y + 0.22, y + 0.235, 0.085); else k.soft([SUN, "#58a65c", RED][r % 3], x - 0.13, y, 0.4, x + 0.13, y + 0.32, 0.66, 0.04).box(INK, x - 0.05, y + 0.32, 0.5, x + 0.05, y + 0.37, 0.58); } } }, Math.PI / 2);
      for (const s of k.runs("o")) k.at(s.x + 0.5, s.z + 0.5, () => { for (let i = 0; i < 4; i++) tyre(k, (i % 2) * 0.05, 0.11 + i * 0.2, (i % 3) * 0.03, 0.4); });
      // Air compressor, tool chest, charger, spare parts crates.
      for (const s of k.runs("F")) k.at(s.x + 0.5, s.z + 0.5, () => { k.soft(RED, -0.36, 0.14, -0.22, 0.36, 0.56, 0.22, 0.12).cyl(INK, -0.26, 0.2, 0, 0.2, 0.1).cyl(INK, 0.26, 0.2, 0, 0.2, 0.1).box(INK, -0.2, 0.56, -0.14, 0.12, 0.82, 0.16).cyl("#8b949e", 0.24, 0, 0.56, 0.76, 0.08).ring(WHITE, 0.24, 0.8, 0.12, 0.06, 0.016); });
      for (const s of k.runs("d")) k.at(s.x + 1, s.z, () => { k.soft(RED, 0.08, 0.12, 0.14, s.d - 0.08, 1.0, 0.86, 0.04).box("#23262c", 0.08, 1.0, 0.14, s.d - 0.08, 1.04, 0.86); for (let r = 0; r < 4; r++) for (let i = 0; i < 2; i++) k.box("#ea5a4c", 0.14 + i * 0.88, 0.18 + r * 0.2, 0.86, 0.96 + i * 0.88, 0.35 + r * 0.2, 0.875).box(STEEL, 0.36 + i * 0.88, 0.29 + r * 0.2, 0.875, 0.74 + i * 0.88, 0.32 + r * 0.2, 0.9); for (const x of [0.22, s.d - 0.22]) for (const z of [0.26, 0.74]) k.cyl(INK, x, z, 0, 0.12, 0.06); k.box(BLUE, 0.3, 1.04, 0.3, 0.8, 1.14, 0.6).bar(STEEL, [1.0, 1.06, 0.4], [1.6, 1.06, 0.6], 0.03); }, -Math.PI / 2);
      for (const s of k.runs("v")) k.at(s.x + 1, s.z, () => { k.soft(WHITE, 0.28, 0, 0.16, 0.72, 1.35, 0.42, 0.06).box("#5fe0a0", 0.36, 0.9, 0.42, 0.64, 1.2, 0.43, { glow: true }).box(INK, 0.42, 0.6, 0.42, 0.58, 0.78, 0.5); k.add(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0.53, 1.17, 0.435, 0.44, 1.03, 0.435, 0.51, 1.04, 0.435, 0.56, 1.07, 0.435, 0.47, 0.93, 0.435, 0.49, 1.06, 0.435], 3)), WHITE, { glow: true }); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI, b = (i + 1) / 8 * Math.PI; k.bar(INK, [0.5 + Math.cos(a) * 0.3 + 0.3, 0.7 - Math.sin(a) * 0.55, 0.55], [0.5 + Math.cos(b) * 0.3 + 0.3, 0.7 - Math.sin(b) * 0.55, 0.55], 0.025); } }, -Math.PI / 2);
      k.runs("T").forEach((s, i) => k.at(s.x, s.z, () => { if (i) { k.box("#c99a62", 0.1, 0, 0.1, 0.9, 0.42, 0.8).box("#d8ad74", 0.2, 0.42, 0.16, 0.8, 0.78, 0.7).box("#efe0c0", 0.44, 0, 0.8, 0.56, 0.42, 0.805).box("#efe0c0", 0.44, 0.42, 0.7, 0.56, 0.78, 0.705); } else { k.cyl(BLUE, 0.5, 0.45, 0, 0.86, 0.32, 0.32, undefined, 14).cyl("#24548f", 0.5, 0.45, 0.28, 0.31, 0.335, 0.335, undefined, 14).cyl("#24548f", 0.5, 0.45, 0.58, 0.61, 0.335, 0.335, undefined, 14).cyl("#24548f", 0.5, 0.45, 0.86, 0.88, 0.3); text(k, "OIL", 0.5, 0.44, 0.78, 0.15, WHITE); } }));
      // Wall: the name, retro car posters, spinning extractor, strip lights.
      wallSign(k, map.name.toUpperCase(), 5.6, 2.55, 2, { bg: "#2a1f45", fg: "#ffffff", w: 3.4, h: 0.5 }, PURPLE);
      for (const [x, c, bg] of [[2.7, RED, "#ffe2a8"], [8.4, BLUE, "#d9ecf5"]] as const) poster(k, x, 1.55, 2, 1.1, 0.75, bg, (m) => { strip(m, "#8f86a8", -0.55, -0.375, 0.55, -0.2); m.box(c, -0.4, -0.2, 0.004, 0.4, 0, 0.012).box(c, -0.2, 0, 0.004, 0.22, 0.16, 0.012).box("#bfe3f2", -0.14, 0.02, 0.012, 0.16, 0.12, 0.016); disc(m, INK, -0.24, -0.2, 0.09, 0.018); disc(m, INK, 0.24, -0.2, 0.09, 0.018); });
      k.ring("#6d7681", 1.5, 2.45, 2.05, 0.3, 0.05); k.moving(1.5, 2.45, 2.07, (m) => { m.box("#8b949e", -0.27, -0.07, 0, 0.27, 0.07, 0.02).box("#8b949e", -0.07, -0.27, 0, 0.07, 0.27, 0.02); }, (o, t) => { o.rotation.z = t * 3; });
      // The up-and-over door rolls up as you walk towards it.
      for (const x of [8.94, 14.0]) k.box(SUN, x, 0, 11.1, x + 0.06, 1.0, 11.5);
      k.moving(11.5, 0.72, 11.45, (m) => { for (let i = 0; i < 4; i++) m.box(i % 2 ? "#f4f6fa" : "#dfe4ec", -2.48, -0.16 - i * 0.17, -0.03, 2.48, -i * 0.17, 0.03); m.box(PURPLE, -0.3, -0.62, -0.05, 0.3, -0.56, 0.05); }, (o, _t, dt, near) => { o.scale.y += ((near < 3.4 ? 0.12 : 1) - o.scale.y) * Math.min(1, dt * 5); });
      wallClock(k, 9.2, 2.55, 2, PURPLE);
    },
  };
}

/** The community social: a floor that lights up under you, a DJ, and quieter corners. */
function party(map: WorldMap): RoomDesign {
  const VIOLET = "#7a4fd8", PINK = "#ff5fa8", CYAN = "#3fd0e8", SUN = "#ffd257", LIME = "#8fe06a", GLOW = [PINK, CYAN, SUN, LIME, "#b07cff"], dance = { x: 10, z: 5, w: 16, d: 13 };
  const speaker = (k: RoomKit) => { for (let i = 0; i < 2; i++) { k.soft(i ? "#2a2540" : "#221d36", 0.12, i * 0.92, 0.1, 1.88, 0.9 + i * 0.92, 0.9, 0.04); for (const x of [0.56, 1.44]) k.at(x, 0.9, () => { k.add(new THREE.CylinderGeometry(0.33, 0.33, 0.04, 16).rotateX(Math.PI / 2), i ? PINK : CYAN, { glow: true }).add(new THREE.CylinderGeometry(0.29, 0.29, 0.07, 16).rotateX(Math.PI / 2), "#3a3358"); }, 0, 0.45 + i * 0.92); } };
  return {
    floor: (x, z) => (z > 18 && (x < 10 || x > 26) && z < 23 ? ((x + z) % 2 ? "#5a3f8f" : "#523984") : x < 9 && z < 9 && z > 0 ? ((x + z) % 2 ? "#8a4f7d" : "#9a5a8b") : (x + z) % 2 ? "#4a4178" : "#433a6e"),
    wall: (x, z) => (z ? "#4b3d86" : "#54459a"), skirting: "#231c42", dado: { colour: "#392e6b", height: 0.9, rail: PINK },
    furnish(k) {
      const { x: X, z: Z, w: W, d: D } = dance;
      k.box("#1c1733", X - 0.12, 0.011, Z - 0.12, X + W + 0.12, 0.034, Z + D + 0.12); for (const [a, b, c, e] of [[X - 0.2, Z - 0.2, X + W + 0.2, Z - 0.1], [X - 0.2, Z + D + 0.1, X + W + 0.2, Z + D + 0.2], [X - 0.2, Z - 0.2, X - 0.1, Z + D + 0.2], [X + W + 0.1, Z - 0.2, X + W + 0.2, Z + D + 0.2]]) k.box(PINK, a, 0.02, b, c, 0.05, e, { glow: true });
      const tile = (m: RoomKit, x: number, z: number, c: string, y: number, look?: { glow: boolean }) => m.box(c, x + 0.05, y - 0.02, z + 0.05, x + 0.95, y, z + 0.95, look);
      for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) tile(k, X + x, Z + z, new THREE.Color(GLOW[(x + z * 2) % 5]).multiplyScalar(0.42).getStyle(), 0.04);
      // Four sets of tiles take turns to light.
      for (let set = 0; set < 4; set++) k.moving(X, 0, Z, (m) => { for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) if (Math.floor(k.chance(x, z, 4) * 4) === set) tile(m, x, z, GLOW[(x + z * 2) % 5], 0.048, { glow: true }); }, (o, t) => { const beat = Math.floor(t * 1.6); o.visible = beat % 4 === set || (beat + 2) % 4 === set; });
      // DJ booth on its stage.
      k.box("#1c1733", 12.4, 0.011, 1.6, 23.6, 0.16, 4.0).box(CYAN, 12.4, 0.1, 4.0, 23.6, 0.15, 4.03, { glow: true });
      for (const r of k.runs("d")) k.at(r.x, r.z, () => {
        k.soft("#2a2148", 0, 0.1, 0.1, r.w, 0.86, 0.86, 0.06).box("#e9e4ff", -0.02, 0.86, 0.04, r.w + 0.02, 0.92, 0.92); for (let i = 0; i < 40; i++) { const h = 0.1 + Math.abs(Math.sin(i * 0.9)) * 0.42 + k.chance(i, 1) * 0.1; k.box(GLOW[Math.floor(i / 8)], 0.16 + i * 0.243, 0.18, 0.86, 0.32 + i * 0.243, 0.18 + h, 0.875, { glow: true }); }
        for (const x of [3.1, 6.9]) k.box(INK, x - 0.44, 0.92, 0.12, x + 0.44, 0.98, 0.84).cyl("#4a4560", x, 0.48, 0.98, 1.0, 0.33, 0.33, undefined, 18).bar(STEEL, [x + 0.36, 1.04, 0.2], [x + 0.14, 1.03, 0.6], 0.018);
        k.box(INK, 4.2, 0.92, 0.12, 5.8, 1.0, 0.84); for (let i = 0; i < 8; i++) k.box("#4a4560", 4.32 + i * 0.18, 1.0, 0.45, 4.36 + i * 0.18, 1.005, 0.76).box(GLOW[i % 5], 4.29 + i * 0.18, 1.0, 0.5 + (i % 3) * 0.08, 4.39 + i * 0.18, 1.03, 0.55 + (i % 3) * 0.08, { glow: true }).cyl(WHITE, 4.34 + i * 0.18, 0.26, 1.0, 1.035, 0.03);
        k.soft("#c4cbd4", 1.1, 0.92, 0.3, 1.8, 0.95, 0.75, 0.01).box(INK, 1.1, 0.95, 0.72, 1.8, 1.35, 0.75); k.ring(PINK, 8.4, 1.02, 0.45, 0.16, 0.03, true).cyl(INK, 8.24, 0.45, 0.92, 1.05, 0.07).cyl(INK, 8.56, 0.45, 0.92, 1.05, 0.07);
      });
      for (const x of [16.1, 19.9]) k.moving(x, 1.01, 3.48, (m) => { m.cyl("#17141f", 0, 0, 0, 0.02, 0.29, 0.29, undefined, 18).ring("#37324a", 0, 0.021, 0, 0.2, 0.006, true).cyl(x < 18 ? PINK : CYAN, 0, 0, 0.02, 0.028, 0.1).box(WHITE, 0.03, 0.028, -0.01, 0.09, 0.031, 0.01); }, spin(3.4));
      // Speakers that thump, and the wall of sound behind the decks.
      for (const r of k.runs("b")) k.at(r.x, r.z, () => speaker(k));
      k.box(INK, 12.9, 0.95, 1, 23.1, 2.95, 1.05).box("#1b1636", 13, 1.05, 1.05, 23, 2.85, 1.07);
      for (let set = 0; set < 3; set++) k.moving(13, 1.1, 1.08, (m) => { for (let i = set; i < 26; i += 3) { const h = 0.4 + Math.sin(i * 0.5) * 0.14 + 0.3; m.box(GLOW[Math.floor(i / 5.3) % 5], 0.12 + i * 0.378, 0, 0, 0.4 + i * 0.378, h, 0.02, { glow: true }); } }, (o, t) => { o.scale.y = 0.55 + Math.abs(Math.sin(t * (3.1 + set * 0.7) + set * 1.9)) * 0.85; });
      wallSign(k, map.name.toUpperCase(), 18, 2.48, 1.1, { bg: "#1b1636", fg: "#ffd6ec", w: 5.2, h: 0.5 }, PINK);
      // Light towers with swinging heads.
      for (const r of k.runs("L")) k.at(r.x + 0.5, r.z + 0.5, () => { k.box(INK, -0.32, 0, -0.32, 0.32, 0.06, 0.32); for (const x of [-0.12, 0.12]) for (const z of [-0.12, 0.12]) k.cyl("#b9b4cf", x, z, 0.06, 2.9, 0.022, 0.022, undefined, 5); for (let i = 0; i < 9; i++) k.bar("#b9b4cf", [i % 2 ? -0.12 : 0.12, 0.2 + i * 0.3, 0.12], [i % 2 ? 0.12 : -0.12, 0.5 + i * 0.3, 0.12], 0.014); });
      for (const [x, z, c] of [[8.5, 5.5, PINK], [27.5, 5.5, CYAN], [8.5, 17.5, SUN], [27.5, 17.5, LIME]] as const) k.moving(x, 2.95, z, (m) => { m.soft(INK, -0.2, -0.1, -0.2, 0.2, 0.22, 0.2, 0.06).cyl(c, 0, 0.26, -0.14, 0.12, 0.13, 0.13, { glow: true }); m.at(x < 18 ? 0.22 : -0.22, 0, () => m.ball(c, 0, 0.02, 0, 0.15, 1, { glow: true })); }, (o, t) => { o.rotation.y = Math.sin(t * 1.3 + x + z) * 0.7; });
      // Refreshments: a bar of bright drinks with stools.
      for (const r of k.runs("k")) k.at(r.x, r.z, () => { k.soft(VIOLET, 0, 0.05, 0.12, r.w, 0.8, 0.88, 0.06).box(PINK, 0.04, 0.4, 0.88, r.w - 0.04, 0.46, 0.89, { glow: true }).soft(WHITE, -0.05, 0.8, 0.05, r.w + 0.05, 0.87, 0.95, 0.03); k.cyl("#dff1f5", 0.6, 0.45, 0.87, 1.15, 0.2, 0.3).cyl(PINK, 0.6, 0.45, 1.05, 1.1, 0.27, 0.28); for (let i = 0; i < 6; i++) k.at(1.2 + i * 0.27, 0.4 + (i % 2) * 0.2, () => cup(k, GLOW[i % 5], 0.95), 0, 0.87); for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) k.cyl(GLOW[(i + j) % 5], 3.05 + j * 0.24 + i * 0.12, 0.45, 0.87 + i * 0.13, 0.96 + i * 0.13, 0.08, 0.1); });
      for (const r of k.runs("c")) for (let i = 0; i < r.w; i++) k.at(r.x + i + 0.5, r.z + 0.35, () => stool(k, i % 2 ? CYAN : PINK, 0.42));
      board(k, 5, 2.05, 1, 3.6, 1.15, { bg: "#2a2148", fg: WHITE, head: SUN, title: "MOCKTAILS", lines: [["SUNSET FIZZ"], ["BERRY BEAT"]], frame: PINK, size: 0.17 }); board(k, 30, 2.05, 1, 3.8, 1.15, { bg: "#2a2148", fg: WHITE, head: CYAN, title: "QUIZ TABLE", lines: [["TEAMS WELCOME"], ["PLAY A ROUND"]], frame: CYAN, size: 0.17 });
      // The quiz table: buzzers, cards and a big question mark.
      for (const r of k.runs("t")) k.at(r.x, r.z, () => { k.soft(CYAN, 0, 0.6, 0.08, r.w, 0.7, 0.94, 0.05); for (const x of [0.2, r.w - 0.34]) k.box(INK, x, 0, 0.2, x + 0.14, 0.6, 0.8); for (let i = 0; i < 4; i++) k.cyl(INK, 0.5 + i, 0.62, 0.7, 0.74, 0.16).cyl(GLOW[i], 0.5 + i, 0.62, 0.74, 0.82, 0.12, 0.1, { glow: true }).box(WHITE, 0.36 + i, 0.7, 0.18, 0.56 + i, 0.71, 0.44); });
      k.moving(30, 1.35, 5.4, (m) => { m.at(0, 0.02, () => text(m, "?", 0, 0, 0, 0.8, SUN, { glow: true })); m.at(0, -0.02, () => text(m, "?", 0, 0, 0, 0.8, PINK, { glow: true }), Math.PI); }, from((o, home, t) => { o.rotation.y = Math.sin(t * 1.2) * 0.6; o.position.y = home.y + Math.sin(t * 2) * 0.06; }));
      // Photo booth and arcade machines.
      for (const r of k.runs("F")) k.at(r.x, r.z, () => { k.soft(PINK, 0, 0, 0.1, r.w, 1.75, 1.8, 0.06).box("#fff3da", 0.12, 1.42, 1.8, r.w - 0.12, 1.7, 1.83, { glow: true }).box("#3a2a5e", 1.2, 0.1, 1.8, 2.7, 1.34, 1.81); text(k, "PHOTO BOOTH", r.w / 2, 1.56, 1.84, 0.17, VIOLET); for (let i = 0; i < 9; i++) k.soft(i % 2 ? VIOLET : "#8f67e6", 1.24 + i * 0.1, 0.36, 1.8, 1.35 + i * 0.1, 1.34, 1.88, 0.02); for (let i = 0; i < 3; i++) k.box(WHITE, 0.3, 0.4 + i * 0.3, 1.8, 0.85, 0.66 + i * 0.3, 1.82).box(GLOW[i], 0.34, 0.44 + i * 0.3, 1.82, 0.81, 0.62 + i * 0.3, 1.826, { glow: true }); });
      for (const r of k.runs("v")) for (let i = 0; i < r.d; i++) k.at(r.x, r.z + i + 1, () => { const c = [PINK, CYAN, SUN, LIME][i]; k.box("#2a2148", 0.1, 0, 0.08, 0.9, 0.72, 0.8).box("#2a2148", 0.1, 0.72, 0.08, 0.9, 1.7, 0.46).box(c, 0.06, 0, 0.06, 0.12, 1.74, 0.52).box(c, 0.88, 0, 0.06, 0.94, 1.74, 0.52).box("#0f1d33", 0.18, 0.86, 0.46, 0.82, 1.34, 0.47).box(c, 0.16, 1.44, 0.46, 0.84, 1.64, 0.48, { glow: true }).box("#4a4560", 0.12, 0.72, 0.46, 0.88, 0.78, 0.82).cyl(INK, 0.32, 0.62, 0.78, 0.92, 0.015).ball("#e0342f", 0.32, 0.95, 0.62, 0.045); for (let j = 0; j < 6; j++) k.box(GLOW[(i + j) % 5], 0.24 + (j % 3) * 0.2, 0.94 + Math.floor(j / 3) * 0.18, 0.47, 0.34 + (j % 3) * 0.2, 1.04 + Math.floor(j / 3) * 0.18, 0.476, { glow: true }); for (let j = 0; j < 3; j++) k.cyl(GLOW[j], 0.52 + j * 0.13, 0.62, 0.78, 0.8, 0.04, 0.04, { glow: true }); }, Math.PI / 2);
      // Chill-out corners.
      for (const x of [2, 27]) k.rug("#c44f8e", x, 18.6, x + 8, 22.6).rug("#e07ab0", x + 0.2, 18.8, x + 7.8, 22.4, 0.024);
      for (const r of k.runs("s")) k.at(r.x, r.z, () => { sofa(k, r.w, "#e8588f", "#ff86b3"); for (let i = 0; i < r.w - 1; i++) k.soft(GLOW[(i * 2 + 1) % 5], 0.5 + i, 0.46, 0.34, 0.82 + i, 0.74, 0.46, 0.05); });
      for (const r of k.runs("o")) k.at(r.x, r.z, () => { k.soft(WHITE, 0.6, 0.3, 0.16, r.w - 0.6, 0.38, 0.84, 0.1).box("#8f67e6", 0.9, 0, 0.3, r.w - 0.9, 0.3, 0.7); for (const x of [0.02, r.w - 0.62]) k.cyl(SUN, x + 0.3, 0.5, 0, 0.32, 0.32, 0.28).cyl("#ffe08a", x + 0.3, 0.5, 0.32, 0.36, 0.28, 0.24); for (let i = 0; i < 3; i++) k.at(1.1 + i * (r.w - 2.2) / 2, 0.5, () => { if (i === 1) { k.cyl("#e0503f", 0, 0, 0, 0.14, 0.11, 0.17); for (let j = 0; j < 9; j++) k.ball("#fff3c8", Math.cos(j * 2.4) * 0.09, 0.17 + (j % 2) * 0.03, Math.sin(j * 2.4) * 0.09, 0.05); } else cup(k, GLOW[i + 1]); }, 0, 0.38); });
      for (const r of k.runs("T")) k.at(r.x + 0.5, r.z + 0.5, () => { k.cyl(INK, 0, 0, 0, 0.05, 0.28).cyl(STEEL, 0, 0, 0.05, 0.86, 0.04).cyl(WHITE, 0, 0, 0.86, 0.91, 0.42, 0.42, undefined, 16).cyl(VIOLET, 0, 0, 0.84, 0.86, 0.43, 0.43, { glow: true }, 16); k.at(-0.15, 0.1, () => cup(k, PINK), 0, 0.91); k.at(0.16, 0.02, () => cup(k, CYAN), 0, 0.91); });
      for (const r of k.runs("r")) k.at(r.x, r.z, () => { k.soft(VIOLET, 0, 0.05, 0.12, r.w, 0.8, 0.88, 0.05).soft(WHITE, -0.04, 0.8, 0.06, r.w + 0.04, 0.86, 0.94, 0.03); text(k, "CLOAKROOM", r.w / 2, 0.45, 0.89, 0.28, SUN, { glow: true }); k.bar(STEEL, [0.4, 1.5, 0.2], [r.w - 0.4, 1.5, 0.2], 0.025); for (const x of [0.4, r.w - 0.4]) k.cyl(STEEL, x, 0.2, 0.8, 1.52, 0.025); for (let i = 0; i < 11; i++) k.soft(["#3f7a8e", "#e8588f", "#ffc65a", "#6b7fd0", "#59a06b"][i % 5], 0.55 + i * 0.36, 0.95, 0.04, 0.82 + i * 0.36, 1.44, 0.36, 0.05); });
      for (const r of k.runs("A")) k.at(r.x + 1, r.z, () => { for (let i = 0; i < 2; i++) k.at(0.5 + i, 0.5, () => armchair(k, i ? VIOLET : "#3f9fc0", i ? PINK : CYAN), Math.PI); }, -Math.PI / 2);
      for (const r of k.runs("p")) k.at(r.x + 0.5, r.z + 0.5, () => plant(k, PINK, 1.4));
      // Balloon arch over the way in, tied to a weight at each end (tiles B).
      for (const r of k.runs("B")) k.at(r.x + (r.x < 18 ? 0.45 : 0.55), r.z + 0.78, () => k.cyl(VIOLET, 0, 0, 0, 0.3, 0.3, 0.24));
      for (let i = 0; i <= 22; i++) { const a = Math.PI * i / 22, x = 18 + Math.cos(a) * 2.55, y = 0.2 + Math.sin(a) * 2.7; k.ball(GLOW[i % 5], x, y, 25.7 + (i % 2) * 0.16, 0.24 + (i % 3) * 0.03, 1.1); }
      text(k, "LET'S DANCE", 18, 0.024, 19.6, 0.8, PINK, { flat: true, glow: true }); k.rug("#c44f8e", 17, 20.6, 19, 26.95);
      for (let x = 2; x < 34; x += 1.1) { const y = 2.93 - Math.abs(Math.sin(x * 0.55)) * 0.14; if (x < 12.5 || x > 23.4) k.ball(GLOW[Math.floor(x) % 5], x, y, 1.08, 0.07, 1, { glow: true }); }
    },
  };
}

const DESIGNS: Record<string, (map: WorldMap) => RoomDesign> = { ...RESTAURANTS, ...SHOPS, ...HOTEL_DESIGNS, garage, tutorial: terminal };
/** Null leaves the older drawing in place: a home keeps the paint, floor and furniture its owner chose. */
export function design(map: WorldMap): RoomDesign | null {
  if (map.id.startsWith("party-")) return party(map);
  if (map.kind === "station") return stationDesign(map);
  return DESIGNS[map.id]?.(map) ?? null;
}
