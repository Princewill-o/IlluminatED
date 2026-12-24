import * as THREE from "three";

import { books, column, disc, dome, flask, globe, laptop, letters, microscope, panel, plaque, roll, trace, wayOut } from "./civic-parts";
import type { RoomDesign, RoomKit } from "./kit";
import { bookcase, chair, computer, counter, plant, sofa, wallClock } from "./props";

import { UNIVERSITY_LAYOUTS, type WorldMap } from "@/game/core/world";

const INK = "#2b3340", STEEL = "#b8c0ca", WHITE = "#f6f4ee", BRASS = "#d9b45c", CREAM = "#f6ecd6", OAK = "#b07f4f", DARK = "#5b3d28", STONE = "#ece4d2", YELLOW = "#f2c14e", RED = "#d2503f", BLUE = "#3f77c9", GREEN = "#3f9a6f";

/** The three welcome desks, each standing behind its guide, with a banner of what they help with. */
function welcomeDesks(k: RoomKit, accent: string, top: string) {
  const names = ["COURSES", "OPEN DAYS", "NETWORK"];
  k.runs("k").forEach((s, i) => k.at(s.x, s.z, () => {
    counter(k, s.w, 0.95, accent, top, 0.74); k.box(accent, -0.02, 0, 0.16, s.w + 0.02, 0.72, 0.86); k.box(top, 0.12, 0.2, 0.87, s.w - 0.12, 0.62, 0.885); letters(k, names[i], s.w / 2, 1.87, 0.48, 0.2, CREAM);
    for (const x of [-0.05, s.w - 0.03]) k.box(accent, x, 0, 0.36, x + 0.08, 1.95, 0.46);
    k.box(accent, -0.05, 1.68, 0.34, s.w + 0.05, 2.06, 0.48).box(BRASS, -0.05, 1.64, 0.33, s.w + 0.05, 1.68, 0.49);
    if (i === 0) { for (let j = 0; j < 3; j++) k.box([BLUE, RED, GREEN][j], 0.3 + j * 0.24, 0.81, 0.3, 0.5 + j * 0.24, 1.04, 0.36); k.at(1.4, 0.5, () => books(k, 4, 0.9), 0, 0.81); }
    else if (i === 1) { k.box(WHITE, 0.4, 0.81, 0.4, 0.8, 1.12, 0.44).box(RED, 0.4, 1.04, 0.44, 0.8, 1.12, 0.45); for (let j = 0; j < 8; j++) k.box(accent, 0.45 + (j % 4) * 0.085, 0.86 + Math.floor(j / 4) * 0.08, 0.44, 0.5 + (j % 4) * 0.085, 0.91 + Math.floor(j / 4) * 0.08, 0.45); for (let j = 0; j < 4; j++) k.box([YELLOW, accent][j % 2], 1.15 + j * 0.13, 0.81, 0.42, 1.25 + j * 0.13, 0.98, 0.5); }
    else { k.at(0.65, 0.45, () => laptop(k), Math.PI, 0.81); for (let j = 0; j < 3; j++) k.box([CREAM, YELLOW, CREAM][j], 1.1 + j * 0.22, 0.81, 0.46, 1.28 + j * 0.22, 0.83, 0.72); }
  }));
}
const studentChairs = (k: RoomKit, colour: string) => { for (const s of k.runs("c")) k.at(s.x + 0.5, s.z + 0.32, () => chair(k, colour, colour)); };
function corners(k: RoomKit, pot: string) { for (const s of k.runs("p").filter((r) => r.w === 1)) k.at(s.x + 0.5, s.z + 0.5, () => plant(k, pot, 1.4)); }

// ── A great library behind a portico ────────────────────────────────────────
function library(map: WorldMap, name: string): RoomDesign {
  const A = map.accent, PALE = "#cfc4ea";
  return {
    floor: (x, z) => (z < 5 ? ((x + z) % 2 ? "#e9e1cf" : "#ddd3bd") : (x === 12 || x === 13) && z > 4 ? ((x + z) % 2 ? A : A) : ((x * 2 + z) % 4 < 2 ? "#b88655" : "#c0905e")),
    wall: "#f3ead8", skirting: DARK, dado: { colour: "#9a6f47", height: 1.1, rail: BRASS },
    furnish(k) {
      // The portico: six columns, steps, pediment and a dome rising over the room.
      for (const s of k.runs("A")) k.at(s.x + s.w / 2, s.z, () => {
        for (let i = 0; i < 3; i++) k.box(STONE, -5 - i * 0.12, 0, 0, 5 + i * 0.12, 0.3 - i * 0.1, 3 + i * 0.24);
        k.box("#dccfb4", -4.7, 0.3, 0, 4.7, 3.1, 0.12);
        k.box(DARK, -0.75, 0.3, 0.1, 0.75, 2.3, 0.2).box("#7a5236", -0.68, 0.36, 0.2, -0.03, 2.2, 0.24).box("#7a5236", 0.03, 0.36, 0.2, 0.68, 2.2, 0.24).ball(BRASS, -0.1, 1.2, 0.26, 0.05).ball(BRASS, 0.1, 1.2, 0.26, 0.05); for (const x of [-0.36, 0.36]) for (const y of [0.55, 1.4]) k.box("#93684a", x - 0.2, y, 0.24, x + 0.2, y + 0.6, 0.255);
        for (const x of [-3.4, -1.95, 1.95, 3.4]) { k.box("#c9bb9c", x - 0.42, 0.9, 0.1, x + 0.42, 2.4, 0.18).box("#fff0c9", x - 0.34, 0.98, 0.18, x + 0.34, 2.2, 0.19, { glow: true }).box("#c9bb9c", x - 0.03, 0.98, 0.19, x + 0.03, 2.2, 0.21).box("#c9bb9c", x - 0.34, 1.6, 0.19, x + 0.34, 1.65, 0.21); }
        for (let i = 0; i < 6; i++) column(k, -4.4 + i * 1.76, 2.45, 0.3, 3.1, 0.24, STONE);
        k.box(STONE, -4.95, 3.1, 0.0, 4.95, 3.45, 2.9).box("#dccfb4", -5.05, 3.45, -0.05, 5.05, 3.55, 3.0); letters(k, name, 0, 3.275, 2.9, 0.21, A);
        panel(k, STONE, [[-5.05, 3.55], [5.05, 3.55], [0, 4.75]], 2.5, 0.45); panel(k, PALE, [[-3.9, 3.66], [3.9, 3.66], [0, 4.56]], 2.95, 0.03);
        k.at(0, 2.98, () => { disc(k, BRASS, 0, 0, 0, 0.3, 0.05); disc(k, CREAM, 0, 0, 0.02, 0.24, 0.05); panel(k, A, [[-0.16, -0.05], [0, -0.1], [0.16, -0.05], [0.16, 0.1], [0, 0.05], [-0.16, 0.1]], 0.045, 0.02); }, 0, 3.98);
        k.cyl(STONE, 0, 0.6, 3.5, 4.7, 1.55, 1.5, undefined, 20); for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3; k.at(Math.sin(a) * 1.52, 0.6 + Math.cos(a) * 1.52, () => k.box("#fff0c9", -0.1, 4.0, -0.03, 0.1, 4.5, 0.03, { glow: true }), a); }
        k.cyl("#dccfb4", 0, 0.6, 4.7, 4.82, 1.66, 1.66, undefined, 20); k.at(0, 0.6, () => { dome(k, "#7fa39a", 0, 4.82, 0, 1.5, 0.85); k.cyl(STONE, 0, 0, 6.05, 6.35, 0.22, 0.2).ball(BRASS, 0, 6.45, 0, 0.13); });
      });
      // Two storeys of books with a gallery rail and rolling ladders.
      for (const s of k.runs("b")) { k.at(s.x, s.z, () => {
        bookcase(k, s.w, DARK, 1.6); k.at(0, 0, () => bookcase(k, s.w, DARK, 1.35), 0, 1.72); k.box("#7a5236", 0, 1.6, 0.05, s.w, 1.72, 1.0); for (const y of [2.0, 2.24]) k.bar(BRASS, [0.05, y, 0.96], [s.w - 0.05, y, 0.96], 0.022); for (let x = 0.05; x <= s.w; x += (s.w - 0.1) / 7) k.bar(BRASS, [x, 1.7, 0.96], [x, 2.26, 0.96], 0.018); for (let x = 0; x <= s.w; x += s.w / 3) k.cyl(DARK, Math.min(s.w - 0.08, Math.max(0.08, x)), 0.86, 0, 1.6, 0.06);
      }); k.moving(s.x + 3.5, 0, 2.1, (m) => { for (const x of [-0.2, 0.2]) m.bar(BRASS, [x, 0, 0.1], [x, 1.75, -0.12], 0.028); for (let i = 0; i < 6; i++) m.bar(BRASS, [-0.2, 0.22 + i * 0.27, 0.07 - i * 0.033], [0.2, 0.22 + i * 0.27, 0.07 - i * 0.033], 0.02); }, (o, t) => { o.position.x = s.x + 3.5 + Math.sin(t * 0.2 + s.x) * 2.5; }); }
      welcomeDesks(k, A, CREAM);
      // Long reading tables under green lamps.
      k.rug("#8d6fb0", 2.4, 11.4, 9.6, 18.4).rug(PALE, 2.55, 11.55, 9.45, 18.25, 0.026).rug("#8d6fb0", 16.4, 11.4, 23.6, 18.4).rug(PALE, 16.55, 11.55, 23.45, 18.25, 0.026);
      for (const s of k.runs("t")) k.at(s.x, s.z, () => {
        k.soft(OAK, 0.02, 0.56, 0.06, s.w - 0.02, 0.65, 0.94, 0.04).box("#3f6f5b", 0.16, 0.65, 0.16, s.w - 0.16, 0.655, 0.84); for (const x of [0.2, s.w - 0.36]) k.box(DARK, x, 0, 0.24, x + 0.16, 0.56, 0.76); k.box(DARK, 0.3, 0.14, 0.45, s.w - 0.3, 0.2, 0.55);
        for (const x of [1.0, 3.0, 5.0]) { k.cyl(BRASS, x, 0.4, 0.65, 0.68, 0.09).bar(BRASS, [x, 0.66, 0.4], [x, 0.94, 0.4], 0.014); k.soft("#3f9a62", x - 0.2, 0.92, 0.3, x + 0.2, 1.02, 0.52, 0.03, { glow: true }); }
        for (const x of [1.5, 4.5]) k.box(WHITE, x - 0.2, 0.655, 0.5, x - 0.01, 0.68, 0.78).box(WHITE, x + 0.01, 0.655, 0.5, x + 0.2, 0.68, 0.78); k.at(2.3, 0.5, () => books(k, 4, 0.9, s.x), 0, 0.655); k.at(3.8, 0.5, () => books(k, 3, 0.9, s.z), 0.3, 0.655);
      });
      studentChairs(k, "#7a5236");
      // The great globe turns in its cradle at the heart of the room.
      for (const s of k.runs("O")) k.at(s.x + 1, s.z + 1, () => {
        k.cyl(DARK, 0, 0, 0, 0.14, 0.96, 0.9, undefined, 18).cyl(BRASS, 0, 0, 0.14, 0.18, 0.86, 0.86, undefined, 18); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; k.bar(DARK, [Math.cos(a) * 0.55, 0.16, Math.sin(a) * 0.55], [Math.cos(a) * 0.78, 1.0, Math.sin(a) * 0.78], 0.05); } k.ring(BRASS, 0, 1.0, 0, 0.8, 0.045, true).ring(BRASS, 0, 1.0, 0, 0.76, 0.025);
        k.moving(0, 1.0, 0, (m) => { m.ball("#4c8fb9", 0, 0, 0, 0.66); for (const [a, b, r] of [[0.2, 0.5, 0.3], [0.6, -0.2, 0.26], [1.9, 0.3, 0.36], [2.5, 0.0, 0.22], [3.6, 0.45, 0.32], [4.1, -0.35, 0.3], [5.3, 0.15, 0.28]]) m.ball("#8fb66d", Math.cos(a) * Math.cos(b) * 0.52, Math.sin(b) * 0.52, Math.sin(a) * Math.cos(b) * 0.52, r * 0.74); m.ball(WHITE, 0, 0.56, 0, 0.18, 0.6).ball(WHITE, 0, -0.56, 0, 0.18, 0.6); }, (o, t) => { o.rotation.y = t * 0.35; o.rotation.z = 0.2; });
      });
      for (const s of k.runs("s")) k.at(s.x, s.z, () => sofa(k, s.w, A, PALE));
      corners(k, A); wallClock(k, 7.99, 2.72, 1.06, BRASS); wayOut(k, 12, 21, 2, A);
    },
  };
}

// ── Engineering hall and laboratories ───────────────────────────────────────
function lab(map: WorldMap, name: string): RoomDesign {
  const A = map.accent, ORANGE = "#ef8432";
  return {
    floor: (x, z) => (x > 15 && x < 23 && z > 10 && z < 16 ? ((x + z) % 2 ? "#4a5564" : "#445060") : (x + z) % 2 ? "#d5dde3" : "#cad4dc"),
    wall: "#eaf0f3", skirting: INK, dado: { colour: A, height: 0.9, rail: YELLOW },
    furnish(k) {
      // A blueprint painted on the floor.
      for (let i = 0; i < 5; i++) k.rug("#a9c3d6", 1, 4 + i * 4.2, 25, 4.03 + i * 4.2, 0.014).rug("#a9c3d6", 2 + i * 5.4, 3, 2.03 + i * 5.4, 22, 0.014);
      // Robot cell: an arm welding a frame behind yellow guards.
      for (const s of k.runs("A")) { k.at(s.x, s.z, () => {
        k.box("#39424f", 0, 0, 0, 4, 0.08, 3); for (let i = 0; i < 16; i++) k.box(i % 2 ? INK : YELLOW, i * 0.25, 0.08, 2.84, (i + 1) * 0.25, 0.1, 3); for (const x of [0.06, 3.94]) for (const z of [0.2, 1.5, 2.9]) k.cyl(YELLOW, x, z, 0, 1.15, 0.045); for (const x of [0.06, 3.94]) for (const y of [0.6, 1.1]) k.bar(YELLOW, [x, y, 0.2], [x, y, 2.9], 0.028);
        for (let i = 0; i < 3; i++) k.soft([A, ORANGE, "#5b6675"][i], 0.24 + i * 0.6, 0.08, 2.2, 0.76 + i * 0.6, 0.4, 2.66, 0.03).box(STEEL, 0.4 + i * 0.6, 0.24, 2.66, 0.6 + i * 0.6, 0.27, 2.68); k.cyl(INK, 1.2, 1.3, 0.08, 0.3, 0.5, 0.46, undefined, 16); k.box("#5b6675", 2.3, 0.08, 0.9, 3.6, 0.5, 2.1).box(STEEL, 2.2, 0.5, 0.8, 3.7, 0.58, 2.2); for (const z of [1.05, 1.95]) roll(k, A, 2.35, 3.55, 0.7, z, 0.06, 8); for (const x of [2.45, 3.45]) k.bar(A, [x, 0.7, 1.05], [x, 0.7, 1.95], 0.05); k.bar(A, [2.45, 0.7, 1.05], [2.95, 1.05, 1.5], 0.045).bar(A, [3.45, 0.7, 1.05], [2.95, 1.05, 1.5], 0.045);
        k.box(WHITE, 0.3, 0.08, 0.2, 0.9, 1.3, 0.6).box("#7ee0a8", 0.4, 0.9, 0.6, 0.8, 1.15, 0.61, { glow: true }).cyl(RED, 0.6, 0.4, 1.3, 1.42, 0.07, 0.07, { glow: true });
      });
      k.moving(s.x + 1.2, 0.3, s.z + 1.3, (m) => { m.cyl(ORANGE, 0, 0, 0, 0.34, 0.34, 0.28).box(ORANGE, -0.15, 0.28, -0.2, 0.15, 0.6, 0.2).bar(ORANGE, [0, 0.55, 0], [0.12, 1.7, 0], 0.13).ball(INK, 0, 0.55, 0, 0.19).ball(INK, 0.12, 1.7, 0, 0.18).bar(ORANGE, [0.12, 1.7, 0], [1.15, 1.42, 0], 0.1).ball(INK, 1.15, 1.42, 0, 0.13).bar(STEEL, [1.15, 1.42, 0], [1.3, 1.0, 0], 0.06).bar(INK, [1.3, 1.0, 0], [1.34, 0.86, 0], 0.03).ball("#bff0ff", 1.35, 0.82, 0, 0.07, 1, { glow: true }); }, (o, t) => { o.rotation.y = -0.1 + Math.sin(t * 0.9) * 0.42; }); }
      // Jet engine on its stand with a spinning fan; a rocket on the pad.
      for (const s of k.runs("O")) if (s.x < 12) { k.at(s.x + 1, s.z + 0.8, () => {
        k.box(INK, -0.7, 0, -0.5, 0.7, 0.1, 0.7); for (const x of [-0.55, 0.55]) k.bar("#5b6675", [x, 0.08, 0.1], [x * 0.7, 0.8, 0.1], 0.07); disc(k, STEEL, 0, 1.3, -0.1, 0.8, 1.0, false, 20); k.ring(WHITE, 0, 1.3, 0.42, 0.78, 0.09); disc(k, INK, 0, 1.3, 0.36, 0.72, 0.1, false, 20); disc(k, A, 0, 1.3, -0.1, 0.83, 0.24, false, 20);
      }); k.moving(s.x + 1, 1.3, s.z + 1.28, (m) => { for (let i = 0; i < 12; i++) m.at(0, 0, () => { const a = i * 0.5236; panel(m, i % 2 ? "#dfe6ec" : "#aeb9c5", [[Math.cos(a) * 0.14, Math.sin(a) * 0.14], [Math.cos(a - 0.12) * 0.69, Math.sin(a - 0.12) * 0.69], [Math.cos(a + 0.18) * 0.69, Math.sin(a + 0.18) * 0.69]], 0, 0.03); }); disc(m, INK, 0, 0, 0.05, 0.18, 0.1); m.box(WHITE, 0.03, 0.03, 0.1, 0.13, 0.07, 0.11); }, (o, t) => { o.rotation.z = -t * 4; }); }
      else k.at(s.x + 1, s.z + 0.9, () => {
        k.cyl("#5b6675", 0, 0, 0, 0.12, 0.85, 0.85, undefined, 16).cyl(YELLOW, 0, 0, 0.12, 0.15, 0.8, 0.8, undefined, 16); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; k.at(0, 0, () => k.box(RED, 0.3, 0.45, -0.04, 0.72, 1.0, 0.04).box(RED, 0.3, 1.0, -0.03, 0.52, 1.25, 0.03), a); }
        k.cyl(INK, 0, 0, 0.15, 0.5, 0.32, 0.2).cyl(WHITE, 0, 0, 0.5, 2.9, 0.42, 0.42, undefined, 16).cyl(A, 0, 0, 1.2, 1.45, 0.43, 0.43, undefined, 16).cyl(RED, 0, 0, 2.9, 3.8, 0.42, 0.04, undefined, 16).ring(STEEL, 0, 2.3, 0.4, 0.17, 0.04); disc(k, "#8fd0f2", 0, 2.3, 0.41, 0.15, 0.04, true);
        k.box("#7d8896", -0.95, 0.12, -0.55, -0.75, 3.1, -0.35).bar("#7d8896", [-0.85, 2.6, -0.45], [-0.35, 2.6, -0.2], 0.05).bar("#7d8896", [-0.85, 1.6, -0.45], [-0.35, 1.6, -0.2], 0.05);
      });
      // Fume cupboards along the left, printers and tools along the right.
      for (const s of k.runs("F")) k.at(s.x, s.z, () => { for (let i = 0; i < s.w / 2; i++) k.at(i * 2, 0, () => {
        k.box("#dfe6ec", 0.04, 0, 0.1, 1.96, 0.72, 0.9).box(INK, 0.04, 0.72, 0.08, 1.96, 0.78, 0.94).box("#c4ced8", 0.04, 0.78, 0.1, 1.96, 1.95, 0.2).box("#dfe6ec", 0.04, 0.78, 0.1, 0.14, 1.95, 0.9).box("#dfe6ec", 1.86, 0.78, 0.1, 1.96, 1.95, 0.9).box(A, 0.04, 1.75, 0.1, 1.96, 2.1, 0.92).box("#bfe3ef", 0.14, 1.42, 0.86, 1.86, 1.75, 0.88).box("#fff6d8", 0.3, 1.72, 0.3, 1.7, 1.75, 0.6, { glow: true });
        for (const x of [0.5, 1.5]) k.box("#c4ced8", x - 0.4, 0.08, 0.9, x + 0.4, 0.66, 0.92).box(INK, x - 0.05, 0.5, 0.92, x + 0.05, 0.53, 0.94); flask(k, 0.5, 0.78, 0.5, ["#7ee0a8", "#f28fc0", "#ffd257"][i], 1.4); flask(k, 0.95, 0.78, 0.6, ["#6cc4f2", "#ffb23c", "#b48cf2"][i], 1.1); k.bar(STEEL, [1.4, 0.78, 0.4], [1.4, 1.35, 0.4], 0.018).bar(STEEL, [1.4, 1.2, 0.4], [1.62, 1.2, 0.5], 0.014).cyl("#cfe6ef", 1.62, 0.5, 0.95, 1.3, 0.035); letters(k, ["ACID", "GAS", "BIO"][i], 1, 1.93, 0.92, 0.15, WHITE);
      }); });
      for (const s of k.runs("v")) k.at(s.x, s.z, () => {
        counter(k, s.w, 0.95, "#5b6675", "#dfe6ec", 0.7); for (const x of [0.2, 1.7]) { k.box(INK, x, 0.77, 0.2, x + 1.2, 0.86, 0.9); for (const p of [x + 0.02, x + 1.12]) k.box(INK, p, 0.86, 0.3, p + 0.06, 1.75, 0.4); k.box(INK, x, 1.7, 0.26, x + 1.2, 1.8, 0.44).box(YELLOW, x + 0.45, 1.36, 0.36, x + 0.72, 1.6, 0.54); } k.cyl(A, 0.8, 0.55, 0.86, 1.14, 0.16, 0.06).box(RED, 2.1, 0.86, 0.45, 2.5, 1.1, 0.65);
        k.box("#c99b62", 3.2, 0.9, -0.0, 5.9, 2.2, 0.06); for (let i = 0; i < 6; i++) k.bar([RED, BLUE, YELLOW, STEEL, GREEN, RED][i], [3.45 + i * 0.42, 1.15, 0.1], [3.45 + i * 0.42, 1.6, 0.1], 0.035).box(STEEL, 3.36 + i * 0.42, 1.6, 0.07, 3.54 + i * 0.42, i % 2 ? 1.72 : 1.95, 0.12); for (let i = 0; i < 4; i++) k.soft([RED, BLUE, YELLOW, GREEN][i], 3.4 + i * 0.6, 0.77, 0.3, 3.88 + i * 0.6, 1.0, 0.72, 0.03); k.box("#dfe6ec", 0, 2.1, 0, 2.9, 2.45, 0.06); letters(k, "3D PRINT LAB", 1.45, 2.27, 0.06, 0.18, A);
      });
      welcomeDesks(k, A, WHITE);
      // Benches: chemistry then electronics.
      k.runs("d").forEach((s, n) => k.at(s.x, s.z, () => {
        k.box("#dfe6ec", 0.06, 0, 0.12, s.w - 0.06, 0.6, 0.88).box(INK, 0.02, 0.6, 0.06, s.w - 0.02, 0.67, 0.94); for (let i = 0; i < s.w; i++) k.box("#c4ced8", i + 0.12, 0.1, 0.88, i + 0.88, 0.52, 0.895).box(A, i + 0.4, 0.42, 0.895, i + 0.6, 0.45, 0.91);
        if (!n) { for (const [x, c, q] of [[0.5, "#6cc4f2", 1.6], [0.95, "#f28fc0", 1.2], [2.6, "#ffd257", 1.8], [3.1, "#7ee0a8", 1.3], [5.5, "#b48cf2", 1.6]] as const) flask(k, x, 0.67, 0.42, c, q); k.box(OAK, 1.7, 0.67, 0.3, 2.2, 0.8, 0.5); for (let i = 0; i < 4; i++) k.cyl(["#f28fc0", "#6cc4f2", "#ffd257", "#7ee0a8"][i], 1.78 + i * 0.12, 0.4, 0.72, 0.98, 0.035, 0.035, { glow: true }); k.at(4.4, 0.42, () => microscope(k), 0, 0.67); k.cyl(BLUE, 3.7, 0.42, 0.67, 0.72, 0.1).cyl(STEEL, 3.7, 0.42, 0.72, 0.9, 0.04).ball("#6cc4f2", 3.7, 0.96, 0.42, 0.06, 1.8, { glow: true }); }
        else { k.at(0.9, 0.42, () => computer(k), 0, 0.67); k.box("#dfe6ec", 1.8, 0.67, 0.24, 2.5, 1.08, 0.6).box("#173a34", 1.86, 0.76, 0.6, 2.22, 1.02, 0.61); trace(k, "#7ee0a8", Array.from({ length: 13 }, (_, i): [number, number] => [1.88 + i * 0.026, 0.89 + Math.sin(i * 1.05) * 0.09]), 0.615, 0.008); for (let i = 0; i < 4; i++) disc(k, INK, 2.3 + (i % 2) * 0.12, 0.82 + Math.floor(i / 2) * 0.13, 0.61, 0.035); k.box("#2f8a5f", 2.9, 0.67, 0.4, 3.5, 0.69, 0.8); for (let i = 0; i < 5; i++) k.box([INK, YELLOW, RED, INK, STEEL][i], 2.96 + i * 0.1, 0.69, 0.5 + (i % 2) * 0.12, 3.03 + i * 0.1, 0.73, 0.58 + (i % 2) * 0.12); k.at(4.5, 0.45, () => laptop(k, "#cfe8c6"), 0, 0.67); k.at(5.4, 0.45, () => { for (const [x, z] of [[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]]) k.bar(INK, [0, 0.14, 0], [x, 0.16, z], 0.02).cyl(A, x, z, 0.17, 0.185, 0.13); k.soft(ORANGE, -0.1, 0.08, -0.1, 0.1, 0.2, 0.1, 0.03); }, 0, 0.67); }
      }));
      studentChairs(k, A);
      // The student racing car on its turntable stand.
      for (const s of k.runs("T")) k.at(s.x, s.z, () => {
        k.box("#dfe6ec", 0.05, 0, 0.05, 4.95, 0.28, 2.95).box(YELLOW, 0.05, 0.05, 2.95, 4.95, 0.23, 2.965); letters(k, "BUILT BY STUDENTS", 2.5, 0.14, 2.965, 0.12, INK);
        k.at(0, 0, () => {
        k.soft(A, 0.9, 0.3, 1.1, 4.1, 0.62, 1.9, 0.12).soft(A, 3.2, 0.26, 1.25, 4.75, 0.48, 1.75, 0.1).soft(A, 1.0, 0.55, 1.2, 2.1, 0.95, 1.8, 0.12).soft(INK, 2.1, 0.55, 1.24, 2.9, 0.66, 1.76, 0.04).ball(WHITE, 2.35, 0.82, 1.5, 0.17); k.box(WHITE, 4.45, 0.22, 0.45, 4.8, 0.28, 2.55).box(WHITE, 0.3, 0.95, 0.6, 0.72, 1.02, 2.4); for (const z of [0.6, 2.36]) k.box(A, 0.28, 0.6, z, 0.76, 1.05, z + 0.05); k.bar(INK, [2.05, 0.9, 1.25], [2.05, 1.15, 1.5], 0.035).bar(INK, [2.05, 1.15, 1.5], [2.05, 0.9, 1.75], 0.035).box(YELLOW, 1.3, 0.62, 1.895, 1.9, 0.86, 1.91); letters(k, "07", 3.3, 0.45, 1.9, 0.2, WHITE);
        for (const x of [1.05, 3.85]) for (const z of [0.7, 2.3]) { disc(k, INK, x, 0.44, z, 0.33, 0.36, false, 16); disc(k, YELLOW, x, 0.44, z + 0.18, 0.16, 0.03); k.bar(STEEL, [x, 0.44, z], [x, 0.46, 1.5], 0.03); }
        }, 0, 0.17);
      });
      for (const s of k.runs("t")) k.at(s.x, s.z, () => { k.box(OAK, 0.04, 0.58, 0.08, s.w - 0.04, 0.68, 0.92); for (const x of [0.12, s.w / 2, s.w - 0.26]) k.box("#5b6675", x, 0, 0.16, x + 0.14, 0.58, 0.84); // a model bridge being load-tested
        for (const z of [0.3, 0.66]) { k.bar(RED, [0.6, 0.94, z], [3.4, 0.94, z], 0.028).bar(RED, [1.1, 1.3, z], [2.9, 1.3, z], 0.028); for (let i = 0; i < 6; i++) k.bar(RED, [0.6 + i * 0.5, i % 2 ? 1.3 : 0.94, z], [1.1 + Math.min(i, 5) * 0.5 - (i === 5 ? 0.2 : 0), i % 2 ? 0.94 : 1.3, z], 0.022); } k.box("#c99b62", 0.6, 0.94, 0.3, 3.4, 0.97, 0.66).box("#8a94a0", 0.45, 0.68, 0.24, 0.75, 0.94, 0.72).box("#8a94a0", 3.25, 0.68, 0.24, 3.55, 0.94, 0.72).cyl(INK, 2.0, 0.48, 0.97, 1.16, 0.13); k.at(4.5, 0.46, () => laptop(k), 0, 0.68); k.soft(YELLOW, 5.1, 0.68, 0.3, 5.5, 0.88, 0.7, 0.1); });
      for (const s of k.runs("o")) k.at(s.x + 0.5, s.z + 0.5, () => { k.box("#dfe6ec", -0.32, 0, -0.32, 0.32, 0.5, 0.32).box(A, -0.34, 0.5, -0.34, 0.34, 0.56, 0.34); if (s.x < 12) { for (let i = 0; i < 6; i++) { k.ball([RED, BLUE][i % 2], Math.cos(i * 2.4) * 0.12, 0.8 + (i % 3) * 0.13, Math.sin(i * 2.4) * 0.12, 0.1); } } else { k.cyl(STEEL, 0, 0, 0.56, 1.1, 0.07); k.ball(STEEL, 0, 1.2, 0, 0.2); trace(k, "#bfe8ff", [[-0.05, 1.3], [0.06, 1.42], [0, 1.5], [0.12, 1.62]], 0.1, 0.012); } });
      plaque(k, name, 13, 2.62, 1.08, 0.36, A, WHITE, 5.2); corners(k, A); wayOut(k, 12, 21, 2, A);
    },
  };
}

// ── Medicine beside the river ───────────────────────────────────────────────
function skeleton(k: RoomKit) {
  const B = "#f3ecd8"; k.cyl(INK, 0, 0, 0, 0.08, 0.3, 0.26).cyl(STEEL, 0, -0.08, 0.08, 1.75, 0.025);
  k.ball(B, 0, 1.62, 0, 0.2).box(B, -0.1, 1.4, 0.02, 0.1, 1.5, 0.16); for (const x of [-0.075, 0.075]) k.ball(INK, x, 1.62, 0.16, 0.05); k.bar(B, [0, 0.8, 0], [0, 1.42, 0], 0.035); for (let i = 0; i < 4; i++) k.ring(B, 0, 1.28 - i * 0.1, 0, 0.17 - i * 0.012, 0.018, true); k.bar(B, [-0.24, 1.34, 0], [0.24, 1.34, 0], 0.028).box(B, -0.15, 0.74, -0.05, 0.15, 0.84, 0.06);
  for (const s of [-1, 1]) k.bar(B, [s * 0.24, 1.34, 0], [s * 0.3, 1.04, 0.02], 0.026).bar(B, [s * 0.3, 1.04, 0.02], [s * 0.27, 0.74, 0.08], 0.022).ball(B, s * 0.27, 0.7, 0.09, 0.045).bar(B, [s * 0.1, 0.76, 0], [s * 0.11, 0.44, 0.02], 0.032).bar(B, [s * 0.11, 0.44, 0.02], [s * 0.11, 0.14, 0], 0.026).box(B, s * 0.11 - 0.04, 0.1, -0.03, s * 0.11 + 0.04, 0.15, 0.13);
}
function medicine(map: WorldMap, name: string): RoomDesign {
  const A = map.accent, PINK = "#f2b9b0", NAVY = "#27405f", RIVER = "#6fa9c4";
  return {
    floor: (x, z) => (z > 14 && x < 11 ? ((x + z) % 2 ? "#c9bfae" : "#beb4a3") : x < 11 && z > 9 ? ((x + z) % 2 ? "#e3f0ec" : "#d6e8e2") : (x + z) % 2 ? "#f3e6df" : "#ead9d1"),
    wall: "#f8eeea", skirting: NAVY, dado: { colour: "#dba59c", height: 0.85, rail: A },
    furnish(k) {
      // The river window: skyline, bridge, wheel and a passing boat.
      k.box(NAVY, 8.2, 0.92, 1, 17.8, 2.42, 1.05).box("#f7d9b0", 8.3, 1.0, 1.05, 17.7, 2.34, 1.06, { glow: true }).box("#fbe9c8", 8.3, 1.5, 1.06, 17.7, 1.75, 1.065, { glow: true }).box(RIVER, 8.3, 1.0, 1.06, 17.7, 1.46, 1.07, { glow: true });
      const T: [number, number, number][] = [[8.4, 0.5, 0.3], [8.95, 0.35, 0.5], [9.4, 0.5, 0.26], [10.0, 0.24, 0.64], [10.9, 0.5, 0.34], [11.5, 0.3, 0.5], [13.3, 0.45, 0.3], [13.8, 0.3, 0.72], [14.15, 0.4, 0.42], [15.2, 0.6, 0.3], [16.9, 0.34, 0.56], [17.3, 0.35, 0.32]];
      T.forEach(([x, w, h], i) => { const c = ["#8a8fb0", "#a08fa9", "#7f91ab"][i % 3]; k.box(c, x, 1.46, 1.066, x + w, 1.46 + h, 1.08); for (let j = 0; j < 3; j++) k.box("#ffe9a8", x + 0.07 + j * w * 0.28, 1.5 + (j % 2) * h * 0.3, 1.08, x + 0.11 + j * w * 0.28, 1.56 + (j % 2) * h * 0.3, 1.085, { glow: true }); });
      panel(k, "#7f91ab", [[13.8, 2.18], [14.1, 2.18], [13.95, 2.32]], 1.066, 0.014);
      k.box(STONE, 14.9, 1.4, 1.08, 17.7, 1.47, 1.1); for (let i = 0; i < 4; i++) k.box(STONE, 15.1 + i * 0.75, 1.2, 1.08, 15.24 + i * 0.75, 1.42, 1.1); for (const x of [15.17, 16.67]) k.box(STONE, x - 0.12, 1.4, 1.08, x + 0.12, 1.82, 1.1); trace(k, STONE, [[14.9, 1.48], [15.17, 1.8], [15.9, 1.52], [16.67, 1.8], [17.4, 1.48]], 1.1, 0.014, false);
      k.moving(12.45, 1.9, 1.1, (m) => { m.ring(WHITE, 0, 0, 0, 0.36, 0.022); for (let i = 0; i < 8; i++) { const a = i * 0.785; m.bar(WHITE, [0, 0, 0], [Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0], 0.008).ball(i % 2 ? A : NAVY, Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0.01, 0.045); } }, (o, t) => { o.rotation.z = t * 0.25; }); k.bar(WHITE, [12.45, 1.9, 1.09], [12.2, 1.46, 1.09], 0.018).bar(WHITE, [12.45, 1.9, 1.09], [12.7, 1.46, 1.09], 0.018);
      k.moving(10, 1.2, 1.1, (m) => { panel(m, A, [[-0.42, 0.08], [0.46, 0.08], [0.34, -0.06], [-0.36, -0.06]], 0, 0.03); m.box(WHITE, -0.24, 0.08, 0, 0.16, 0.2, 0.03).box(NAVY, -0.18, 0.11, 0.03, 0.1, 0.16, 0.035).box(YELLOW, -0.1, 0.2, 0, -0.02, 0.3, 0.03); }, (o, t) => { o.position.x = 13 - Math.cos(t * 0.16) * 4.0; o.position.y = 1.2 + Math.sin(t * 1.4) * 0.012; });
      for (let x = 8.2; x < 17.9; x += 1.92) k.box(NAVY, x - 0.03, 1.0, 1.12, x + 0.03, 2.36, 1.16); k.box(NAVY, 8.1, 0.86, 1, 17.9, 0.95, 1.3);
      // Anatomy cabinets, a skeleton and a turning double helix.
      for (const s of k.runs("v")) k.at(s.x, s.z, () => {
        k.box(NAVY, 0.02, 0, 0.1, s.w - 0.02, 0.7, 0.88).box("#dfe9ec", 0.02, 0.7, 0.1, s.w - 0.02, 1.85, 0.16).box(NAVY, 0, 1.85, 0.06, s.w, 1.97, 0.92); for (let i = 0; i <= s.w; i++) k.box(NAVY, Math.min(s.w - 0.06, i), 0.7, 0.1, Math.min(s.w - 0.06, i) + 0.06, 1.85, 0.88); k.box("#bfd3da", 0.04, 1.26, 0.14, s.w - 0.04, 1.3, 0.84);
        for (let i = 0; i < s.w; i++) { k.box("#3d5c83", i + 0.1, 0.1, 0.88, i + 0.9, 0.62, 0.895); const x = i + 0.5; k.cyl("#d8eef2", x, 0.5, 0.72, 1.12, 0.17, 0.17, { glow: true }).cyl(NAVY, x, 0.5, 1.12, 1.17, 0.18); if (i % 2) k.at(x, 0.5, () => books(k, 5, 0.95, i), 0, 1.3); else { k.cyl("#e9d8a6", x, 0.5, 1.3, 1.34, 0.14); k.ball([PINK, "#d9a0a8", "#c8605a"][(i / 2) % 3], x, 1.5, 0.5, 0.17); k.ball([PINK, "#d9a0a8", "#c8605a"][(i / 2) % 3], x + 0.06, 1.55, 0.54, 0.14); } }
        letters(k, s.x < 9 ? "ANATOMY" : "GENETICS", s.w / 2, 1.91, 0.92, 0.09, WHITE);
      });
      for (const s of k.runs("o").filter((r) => r.z === 2)) if (s.x < 12) k.at(s.x + 0.5, s.z + 0.5, () => skeleton(k)); else { k.at(s.x + 0.5, s.z + 0.5, () => k.cyl(NAVY, 0, 0, 0, 0.3, 0.4, 0.34).cyl(BRASS, 0, 0, 0.3, 0.34, 0.3)); k.moving(s.x + 0.5, 0.34, s.z + 0.5, (m) => { for (let i = 0; i < 13; i++) { const a = i * 0.5, y = 0.08 + i * 0.14, x = Math.cos(a) * 0.27, z = Math.sin(a) * 0.27; m.ball(A, x, y, z, 0.07).ball(BLUE, -x, y, -z, 0.07).bar([YELLOW, GREEN][i % 2], [x, y, z], [-x, y, -z], 0.022); } }, (o, t) => { o.rotation.y = t * 0.8; }); }
      welcomeDesks(k, A, WHITE);
      // A giant beating heart, the teaching model everyone gathers round.
      for (const s of k.runs("O")) { k.at(s.x + 1, s.z + 1, () => { k.cyl(NAVY, 0, 0, 0, 0.3, 0.98, 0.9, undefined, 20).cyl(WHITE, 0, 0, 0.3, 0.36, 0.86, 0.86, undefined, 20).cyl(STEEL, 0, 0, 0.36, 0.66, 0.06); letters(k, "THE HEART", 0, 0.15, 0.965, 0.13, WHITE); });
        k.moving(s.x + 1, 1.25, s.z + 1, (m) => { m.ball("#c93f45", -0.14, 0.02, 0, 0.44).ball("#d6535a", 0.22, 0.06, 0.04, 0.38).ball("#c93f45", 0.04, -0.28, 0.02, 0.36).ball("#b8353c", 0.1, -0.5, 0.02, 0.2).bar("#d6535a", [0.02, 0.3, 0], [0.04, 0.76, -0.02], 0.13).bar("#d6535a", [0.04, 0.72, -0.02], [0.36, 0.8, -0.02], 0.12).bar("#4f7fc4", [-0.3, 0.26, -0.02], [-0.32, 0.72, -0.04], 0.1).bar("#4f7fc4", [0.12, 0.34, 0.16], [-0.2, 0.62, 0.16], 0.09); for (const [a, b] of [[[-0.1, 0.24, 0.42], [0.06, -0.12, 0.42]], [[0.06, -0.12, 0.42], [0.1, -0.42, 0.24]], [[0.06, -0.12, 0.42], [0.36, -0.06, 0.34]]] as [[number, number, number], [number, number, number]][]) m.bar("#f0c14b", a, b, 0.02); }, (o, t) => { const u = (t * 1.15) % 1, b = Math.exp(-((u - 0.12) ** 2) * 180) + 0.6 * Math.exp(-((u - 0.34) ** 2) * 180); o.scale.setScalar(1 + b * 0.1); o.rotation.y = Math.sin(t * 0.3) * 0.35; }); }
      k.rug(PINK, 10.7, 10.7, 15.3, 15.3, 0.015).rug("#f8e3dd", 10.9, 10.9, 15.1, 15.1, 0.018);
      // Clinical skills: practice beds with a mannequin and monitors.
      for (const s of k.runs("d")) k.at(s.x + 0.5, s.z, () => { k.box(STEEL, -0.4, 0.26, 0.1, 0.4, 0.34, 1.9).soft(WHITE, -0.42, 0.34, 0.08, 0.42, 0.52, 1.9, 0.05).soft(NAVY, -0.44, 0.2, 0.0, 0.44, 0.94, 0.08, 0.02); for (const x of [-0.34, 0.34]) for (const z of [0.2, 1.78]) k.cyl(INK, x, z, 0, 0.28, 0.045); k.ball("#e8c3a0", 0, 0.66, 0.36, 0.15).soft("#7fc4c0", -0.22, 0.52, 0.54, 0.22, 0.74, 1.16, 0.08).soft(PINK, -0.36, 0.52, 1.1, 0.36, 0.64, 1.86, 0.06); });
      for (const s of k.runs("o").filter((r) => r.z === 11)) k.at(s.x + 0.5, s.z + 0.5, () => { k.cyl(INK, 0, 0, 0, 0.05, 0.2).cyl(STEEL, 0, 0, 0.05, 0.95, 0.03).soft(WHITE, -0.34, 0.92, -0.08, 0.34, 1.4, 0.08, 0.03).box("#12242e", -0.29, 0.97, 0.08, 0.29, 1.35, 0.086); trace(k, "#7ee0a8", [[-0.26, 1.18], [-0.12, 1.18], [-0.07, 1.3], [-0.02, 1.05], [0.03, 1.18], [0.12, 1.18], [0.17, 1.3], [0.22, 1.1], [0.27, 1.18]], 0.092, 0.01); letters(k, "72", 0.17, 1.03, 0.086, 0.08, YELLOW, true); });
      // Microscope benches.
      for (const s of k.runs("t")) k.at(s.x, s.z, () => { k.box(WHITE, 0.06, 0, 0.14, s.w - 0.06, 0.58, 0.86).box(A, 0.02, 0.58, 0.06, s.w - 0.02, 0.65, 0.94); for (let i = 0; i < s.w; i++) k.box("#e6d6d2", i + 0.14, 0.1, 0.86, i + 0.86, 0.5, 0.875); for (const x of [0.8, 2.6, 4.4]) k.at(x, 0.42, () => microscope(k), 0, 0.65, 1.25); for (const x of [1.6, 5.2]) { k.box("#cfe6ef", x - 0.2, 0.65, 0.36, x + 0.2, 0.68, 0.64); for (let i = 0; i < 6; i++) k.cyl([RED, "#6cc4f2", YELLOW][i % 3], x - 0.12 + (i % 3) * 0.12, 0.43 + Math.floor(i / 3) * 0.13, 0.68, 0.75, 0.04, 0.04, { glow: true }); } k.at(3.5, 0.46, () => laptop(k, "#f3b7c6"), 0, 0.65); });
      studentChairs(k, NAVY);
      // The embankment: railings, lamps, benches and planters by a painted river path.
      k.rug("#7fb4cc", 1, 14.05, 10.95, 15.85, 0.016).rug(STONE, 1, 15.85, 10.95, 16.02, 0.022); for (let i = 0; i < 22; i++) { const x = 1.3 + (i * 2.63) % 8.9, z = 14.25 + (i * 0.71) % 1.4; k.rug("#b5d8e6", x, z, x + 0.45, z + 0.05, 0.02); }
      for (const s of k.runs("L")) k.at(s.x + 0.5, s.z + 0.5, () => { k.cyl(INK, 0, 0, 0, 0.16, 0.2, 0.14).cyl(INK, 0, 0, 0.16, 1.5, 0.05).ring(INK, 0, 0.5, 0, 0.1, 0.03, true).cyl(INK, 0, 0, 1.5, 1.56, 0.14).ball("#fff1c4", 0, 1.74, 0, 0.2, 1, { glow: true }).cyl(INK, 0, 0, 1.9, 2.0, 0.09, 0.02); });
      for (const s of k.runs("s")) k.at(s.x, s.z, () => { for (const z of [0.3, 0.46, 0.62]) k.box(OAK, 0.06, 0.36, z, s.w - 0.06, 0.41, z + 0.12); for (const y of [0.52, 0.68, 0.84]) k.box(OAK, 0.06, y, 0.2, s.w - 0.06, y + 0.1, 0.25); for (const x of [0.12, s.w - 0.2]) k.box(INK, x, 0, 0.2, x + 0.08, 0.96, 0.28).box(INK, x, 0, 0.62, x + 0.08, 0.38, 0.7).box(INK, x, 0.54, 0.2, x + 0.08, 0.6, 0.72); });
      for (const s of k.runs("p").filter((r) => r.w > 1)) k.at(s.x, s.z, () => { k.box(STONE, 0.04, 0, 0.2, s.w - 0.04, 0.4, 0.86).box("#5b4030", 0.1, 0.38, 0.26, s.w - 0.1, 0.42, 0.8); for (let i = 0; i < s.w * 4; i++) k.ball(["#65ad63", "#4f9458", A, "#74bd6c", YELLOW][i % 5], 0.22 + i * 0.245, 0.5 + (i % 3) * 0.06, 0.42 + (i % 2) * 0.22, i % 5 === 2 || i % 5 === 4 ? 0.08 : 0.15); });
      plaque(k, name, 13, 2.7, 1.08, 0.3, NAVY, WHITE, 4.6); corners(k, A); wayOut(k, 12, 21, 2, A);
    },
  };
}

// ── Economics and debate ────────────────────────────────────────────────────
function debate(map: WorldMap, name: string): RoomDesign {
  const A = map.accent, NIGHT = "#1d2b3f", TEAL = "#2f8f8a";
  return {
    floor: (x, z) => (x > 6 && x < 19 && z > 10 && z < 18 ? ((x + z) % 2 ? "#3f6b5f" : "#3a6458") : (x + z) % 2 ? "#d9cbb7" : "#cfc0aa"),
    wall: "#f2e9dc", skirting: NIGHT, dado: { colour: "#b98a66", height: 0.8, rail: A },
    furnish(k) {
      // The data wall: line, bars, share of the whole, world map, and a running ticker.
      k.box(NIGHT, 4.2, 0.9, 1, 21.8, 2.96, 1.08); const screen = (x0: number, x1: number, c = "#22364f") => k.box(c, x0, 1.3, 1.08, x1, 2.36, 1.09);
      screen(4.35, 8.35); screen(8.5, 12.9); screen(13.05, 16.4); screen(16.55, 21.65);
      for (let i = 1; i < 4; i++) k.box("#35506e", 4.35, 1.3 + i * 0.26, 1.09, 8.35, 1.31 + i * 0.26, 1.095);
      trace(k, "#7ee0a8", [[4.5, 1.45], [5.0, 1.62], [5.4, 1.54], [5.9, 1.85], [6.4, 1.74], [6.9, 2.0], [7.4, 1.92], [8.2, 2.24]], 1.11, 0.022); trace(k, "#ffb26b", [[4.5, 1.9], [5.1, 1.8], [5.8, 1.96], [6.5, 1.6], [7.2, 1.68], [8.2, 1.46]], 1.11, 0.018);
      for (const [x, y, r] of [[9.2, 2.0, 0.24], [9.5, 1.86, 0.18], [9.7, 1.55, 0.16], [10.6, 2.08, 0.18], [10.7, 1.72, 0.22], [10.82, 1.48, 0.12], [11.3, 2.08, 0.26], [11.7, 2.02, 0.26], [11.55, 1.78, 0.15], [12.3, 1.5, 0.15]]) disc(k, TEAL, x, y, 1.095, r, 0.02, true, 8); for (const [x, y] of [[9.45, 1.95], [10.62, 2.06], [11.75, 1.95], [12.3, 1.52]]) disc(k, YELLOW, x, y, 1.12, 0.05, 0.02, true); trace(k, "#ffe9a8", [[9.45, 1.95], [10.05, 2.26], [10.62, 2.06], [11.2, 2.28], [11.75, 1.95], [12.3, 1.52]], 1.12, 0.01);
      const wedge = (c: string, a: number, b: number, r: number) => { const pts: [number, number][] = [[14.0, 1.83]]; for (let i = 0; i <= 8; i++) { const q = a + ((b - a) * i) / 8; pts.push([14.0 + Math.cos(q) * r, 1.83 + Math.sin(q) * r]); } panel(k, c, pts, 1.09, 0.03, true); }; wedge("#7ee0a8", 0, 2.4, 0.44); wedge("#ffb26b", 2.45, 4.3, 0.44); wedge("#6cc4f2", 4.35, 6.23, 0.44); for (let i = 0; i < 3; i++) k.box(["#7ee0a8", "#ffb26b", "#6cc4f2"][i], 14.85, 2.05 - i * 0.24, 1.09, 14.97, 2.17 - i * 0.24, 1.1, { glow: true }).box("#9fb4cc", 15.07, 2.09 - i * 0.24, 1.09, 15.9 - i * 0.14, 2.13 - i * 0.24, 1.1);
      for (const [i, [label, v]] of ([["GDP", "+1.4%"], ["JOBS", "+320"], ["CPI", "-0.2%"]] as const).entries()) { letters(k, label, 17.4 + i * 1.7, 2.12, 1.09, 0.17, "#9fd0f2", true); letters(k, v, 17.4 + i * 1.7, 1.68, 1.09, 0.21, v[0] === "+" ? "#7ee0a8" : "#ff8f7a", true); }
      k.box("#101a28", 4.3, 0.96, 1.08, 21.7, 1.22, 1.09); k.moving(13, 1.09, 1.1, (m) => { for (let i = 0; i < 9; i++) { const x = -7 + i * 1.75, up = i % 3 !== 1; letters(m, ["TEA", "BUS", "ART", "WEB", "SUN", "OAT", "CAB", "INK", "MAP"][i], x, 0, 0, 0.13, "#ffd98a", true); panel(m, up ? "#7ee0a8" : "#ff8f7a", up ? [[x + 0.42, -0.06], [x + 0.6, -0.06], [x + 0.51, 0.07]] : [[x + 0.42, 0.06], [x + 0.51, -0.07], [x + 0.6, 0.06]], 0, 0.015, true); } }, (o, t) => { o.position.x = 13.6 - ((t * 0.35) % 1.75) + 0.2; });
      // A bar chart you could lean on, its columns rising and falling.
      for (const s of k.runs("O")) { k.at(s.x, s.z, () => { k.box(NIGHT, 0, 0, 0.1, s.w, 0.26, 0.92); letters(k, "SUPPLY - DEMAND - PEOPLE", s.w / 2, 0.13, 0.92, 0.12, "#ffd98a"); }); for (let i = 0; i < 4; i++) k.moving(s.x + 1 + i * 2, 0.26, s.z + 0.5, (m) => m.soft([A, YELLOW, TEAL, BLUE][i], -0.72, 0, -0.32, -0.06, 0.5, 0.32, 0.03).soft([YELLOW, TEAL, BLUE, A][i], 0.06, 0, -0.32, 0.72, 0.66, 0.32, 0.03), (o, t) => { o.scale.y = 0.75 + 0.35 * Math.sin(t * 0.7 + i * 1.3); }); }
      for (const s of k.runs("b")) k.at(s.x, s.z, () => bookcase(k, s.w, "#7a5236", 1.95));
      for (const s of k.runs("o")) k.at(s.x + 0.5, s.z + 0.5, () => globe(k, 0.42, DARK), 0, 0, 1.15);
      welcomeDesks(k, A, CREAM);
      // The debating chamber: facing benches in two tiers, a despatch table and the chair.
      k.rug(A, 9.05, 11.05, 9.15, 17.0, 0.02).rug(A, 16.85, 11.05, 16.95, 17.0, 0.02);
      for (const s of k.runs("s").filter((r) => r.z < 18)) { const left = s.x < 12; k.at(s.x + 1, s.z + s.d / 2, () => { // faces +z before turning
        const L = s.d / 2; k.box("#7a5236", -L, 0, -0.98, L, 0.36, 0).box("#8f6240", -L, 0, 0, L, 0.14, 0.96);
        for (const [y, z] of [[0.36, -0.92], [0.14, 0.04]]) { k.soft(left ? "#9d3b35" : "#2f6f8a", -L + 0.06, y, z + 0.16, L - 0.06, y + 0.28, z + 0.74, 0.05).soft(left ? "#9d3b35" : "#2f6f8a", -L + 0.06, y, z, L - 0.06, y + 0.66, z + 0.18, 0.05).box("#7a5236", -L, y + 0.66, z - 0.02, L, y + 0.72, z + 0.2); for (let x = -L + 0.4; x < L; x += 0.5) k.ball(BRASS, x, y + 0.44, z + 0.19, 0.025); }
        for (const x of [-L, L - 0.1]) k.box("#7a5236", x, 0, -0.98, x + 0.1, 1.1, -0.1).box("#7a5236", x, 0, 0, x + 0.1, 0.84, 0.9); for (let i = 0; i < 3; i++) k.box(CREAM, -1.6 + i * 1.5, 0.42, 0.35, -1.35 + i * 1.5, 0.44, 0.65);
      }, left ? Math.PI / 2 : -Math.PI / 2); }
      for (const s of k.runs("t")) k.at(s.x, s.z, () => { k.soft("#7a5236", 0.04, 0, 0.1, 1.96, 0.62, 1.9, 0.04).soft("#3f8f72", 0, 0.62, 0.05, 2, 0.69, 1.95, 0.02); letters(k, "DEBATE", 1, 0.36, 1.9, 0.22, BRASS); for (const x of [0.4, 1.6]) k.box(DARK, x - 0.2, 0.69, 0.6, x + 0.2, 0.92, 0.95).box(BRASS, x - 0.2, 0.8, 0.59, x + 0.2, 0.82, 0.96).box(CREAM, x - 0.16, 0.92, 0.64, x + 0.16, 0.93, 0.92); k.at(1, 1.3, () => books(k, 3, 1, 4), 0, 0.69); k.cyl("#cfe8ee", 1, 0.45, 0.69, 0.92, 0.07, 0.05, { glow: true }); for (const x of [0.4, 1.6]) k.bar(INK, [x, 0.69, 1.4], [x, 1.0, 1.32], 0.012).ball(INK, x, 1.02, 1.31, 0.04); });
      for (const s of k.runs("A")) k.at(s.x + 1, s.z + 0.5, () => { k.box("#7a5236", -0.95, 0, -0.45, 0.95, 0.22, 0.46); k.box("#7a5236", -0.5, 0.22, -0.4, 0.5, 1.7, -0.28).soft("#9d3b35", -0.4, 0.62, -0.28, 0.4, 1.54, -0.2, 0.04).soft("#9d3b35", -0.4, 0.22, -0.28, 0.4, 0.62, 0.3, 0.05); for (const x of [-0.5, 0.4]) k.box("#7a5236", x, 0.22, -0.3, x + 0.1, 0.82, 0.32); panel(k, "#7a5236", [[-0.5, 1.7], [0.5, 1.7], [0, 2.0]], -0.4, 0.12); k.ball(BRASS, 0, 1.8, -0.26, 0.07); k.cyl(BRASS, 0.76, 0.1, 0.22, 0.7, 0.03).add(new THREE.ConeGeometry(0.13, 0.2, 10).translate(0.76, 0.76, 0.1), BRASS); });
      // Dealing desks with banks of screens.
      for (const s of k.runs("d")) k.at(s.x, s.z, () => { k.box("#d8c4a6", 0.04, 0.56, 0.06, s.w - 0.04, 0.63, 0.94).box(NIGHT, 0.1, 0, 0.14, 0.22, 0.56, 0.86).box(NIGHT, s.w - 0.22, 0, 0.14, s.w - 0.1, 0.56, 0.86).box(A, 0.22, 0.2, 0.14, s.w - 0.22, 0.54, 0.18);
        for (const [i, x] of [0.62, 1.5, 2.38].entries()) { k.box(INK, x - 0.03, 0.63, 0.26, x + 0.03, 0.78, 0.3).soft(INK, x - 0.4, 0.74, 0.24, x + 0.4, 1.24, 0.32, 0.02).box("#22364f", x - 0.36, 0.78, 0.32, x + 0.36, 1.2, 0.326, { glow: true }); if (i === 1) for (let j = 0; j < 6; j++) k.box(["#7ee0a8", "#ffb26b"][j % 2], x - 0.3 + j * 0.105, 0.82, 0.326, x - 0.23 + j * 0.105, 0.9 + ((j * 5) % 4) * 0.075, 0.334, { glow: true }); else trace(k, i ? "#ffb26b" : "#7ee0a8", [[x - 0.3, 0.88], [x - 0.12, 1.02], [x + 0.04, 0.95], [x + 0.3, 1.14]], 0.334, 0.012); } k.box(WHITE, 1.2, 0.63, 0.5, 1.75, 0.65, 0.7).cyl(A, 2.5, 0.6, 0.63, 0.76, 0.05); });
      studentChairs(k, NIGHT);
      for (const s of k.runs("s").filter((r) => r.z > 18)) k.at(s.x, s.z, () => sofa(k, s.w, A, "#d98a64"));
      letters(k, name, 13, 2.66, 1.08, 0.36, "#ffd98a", true); k.box(A, 4.2, 2.4, 1.08, 21.8, 2.43, 1.1); corners(k, A); wayOut(k, 12, 21, 2, A);
    },
  };
}

export function university(map: WorldMap): RoomDesign | null {
  const name = map.name.split(" · ")[0], layout = UNIVERSITY_LAYOUTS[map.id.slice(11)];
  return layout ? { library, lab, medicine, debate }[layout](map, name) : null;
}
