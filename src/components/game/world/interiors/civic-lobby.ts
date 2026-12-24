import { books, disc, globe, laptop, letters, plaque, wayOut } from "./civic-parts";
import type { RoomDesign, RoomKit } from "./kit";
import { bookcase, counter, desk, floorLamp, officeChair, plant, roundTable, sofa, stool, wallClock, wallSign } from "./props";

import type { WorldMap } from "@/game/core/world";

const TEAL = "#2f6f73", BRASS = "#d9b45c", OAK = "#b98a5a", DARK = "#5b3d28", CREAM = "#fbf4e4", INK = "#2b3340", WHITE = "#f6f4ee", STEEL = "#b8c0ca", CORAL = "#e8765c", BLUE = "#2b5fd9", GREEN = "#247b69", YELLOW = "#f2c14e";

/** A giant hardback lying flat, its pages facing the camera. */
function bigBook(k: RoomKit, w: number, d: number, h: number, colour: string) {
  k.box(colour, -w / 2, 0, -d / 2, w / 2, h * 0.16, d / 2).box("#f7f0df", -w / 2 + 0.06, h * 0.16, -d / 2 + 0.04, w / 2 - 0.05, h * 0.84, d / 2 - 0.04).box(colour, -w / 2, h * 0.84, -d / 2, w / 2, h, d / 2).box(colour, -w / 2, 0, -d / 2, -w / 2 + 0.07, h, d / 2);
  for (const y of [0.32, 0.5, 0.68]) k.box("#d9cfb4", -w / 2 + 0.08, h * y, d / 2 - 0.045, w / 2 - 0.05, h * y + 0.012, d / 2 - 0.035);
}
/** A pod to study in: a rounded shell open to the camera, with a bench, screen and lamp. */
function pod(k: RoomKit, shell: string, seat: string) {
  k.soft(shell, 0.04, 0, 0.06, 1.96, 1.75, 0.3, 0.1).soft(shell, 0.04, 0, 0.06, 0.22, 1.55, 1.8, 0.08).soft(shell, 1.78, 0, 0.06, 1.96, 1.55, 1.8, 0.08).box(CREAM, 0.22, 0.1, 0.3, 1.78, 1.6, 0.32);
  k.box(shell, 0.1, 1.6, 0.1, 1.9, 1.72, 0.9).box("#fff1c4", 0.4, 1.58, 0.4, 1.6, 1.6, 0.7, { glow: true });
  k.soft(seat, 0.26, 0, 1.2, 1.74, 0.4, 1.74, 0.06).box(OAK, 0.22, 0.56, 0.34, 1.78, 0.63, 0.92); k.at(0.75, 0.52, () => laptop(k), 0, 0.63); k.at(1.42, 0.6, () => books(k, 3, 0.8, 2), 0, 0.63);
  for (let i = 0; i < 4; i++) k.box([YELLOW, "#a9d8ee", "#f3b7a6", "#cfe8c6"][i], 0.42 + i * 0.3, 1.1 + (i % 2) * 0.12, 0.32, 0.6 + i * 0.3, 1.3 + (i % 2) * 0.12, 0.33);
}
function orrery(k: RoomKit) {
  k.cyl(DARK, 0, 0, 0, 0.16, 1.42, 1.36, undefined, 24).cyl(TEAL, 0, 0, 0.16, 0.34, 1.26, 1.2, undefined, 24).cyl(BRASS, 0, 0, 0.34, 0.38, 1.24, 1.24, undefined, 24).cyl("#234f58", 0, 0, 0.38, 0.4, 1.12, 1.12, undefined, 24);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; k.at(Math.sin(a) * 1.0, Math.cos(a) * 1.0, () => k.box(BRASS, -0.02, 0, -0.07, 0.02, 0.015, 0.07), a, 0.4); }
  k.cyl(BRASS, 0, 0, 0.4, 0.62, 0.34, 0.14).cyl(BRASS, 0, 0, 0.62, 1.5, 0.06).ball(BRASS, 0, 0.98, 0, 0.12);
  for (const x of [-1.62, 1.62]) { k.box(OAK, x - 0.24, 0, 0.7, x + 0.24, 0.5, 1.14); k.at(x, 0.92, () => k.box(DARK, -0.24, 0, -0.2, 0.24, 0.05, 0.2).box(CREAM, -0.2, 0.05, -0.16, 0.2, 0.06, 0.16).box(TEAL, -0.14, 0.06, -0.1, 0.14, 0.066, -0.05), 0, 0.5); k.box(OAK, x - 0.22, 0, -1.2, x + 0.22, 0.34, -0.7); k.at(x, -0.95, () => globe(k, 0.2), 0, 0.34); }
  k.moving(0, 1.72, 0, (m) => { m.ball("#ffd257", 0, 0, 0, 0.32, 1, { glow: true }); for (let i = 0; i < 8; i++) { const a = i * 0.7854; m.bar("#ffb23c", [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], 0.03, { glow: true }); } }, (o, t) => { o.rotation.y = t * 0.3; });
  const planet = (r: number, y: number, speed: number, start: number, draw: (m: RoomKit) => void) => k.moving(0, y, 0, (m) => { m.bar(BRASS, [0, 0, 0], [r, 0, 0], 0.018).bar(BRASS, [r, 0, 0], [r, 0.26, 0], 0.014); m.at(r, 0, () => draw(m), 0, 0.36); }, (o, t) => { o.rotation.y = start - t * speed; });
  planet(0.72, 1.36, 0.8, 0.4, (m) => m.ball(CORAL, 0, 0, 0, 0.1));
  planet(1.08, 1.24, 0.5, 2.6, (m) => { m.ball("#4c9fc9", 0, 0, 0, 0.16).ball("#74b06a", 0.05, 0.06, 0.08, 0.09).ball("#74b06a", -0.08, -0.03, 0.06, 0.07).ball(WHITE, 0.22, 0.12, 0, 0.045); });
  planet(1.5, 1.12, 0.3, 4.6, (m) => { m.ball("#e6b878", 0, 0, 0, 0.22).box("#c98f55", -0.215, -0.03, -0.1, 0.215, 0.03, 0.1); });
  planet(1.88, 1.0, 0.18, 0.9, (m) => { m.ball("#d8c48a", 0, 0, 0, 0.18).ring("#b99a5f", 0, 0, 0, 0.32, 0.035, true); });
}

export function lobby(map: WorldMap): RoomDesign {
  return {
    floor: (x, z, ch) => { const d = Math.hypot(x + 0.5 - 13, z + 0.5 - 9.8); return "mAo".includes(ch) && z > 5 && d < 5.4 ? (d > 4.5 ? "#e0b45a" : (x + z) % 2 ? "#2f6f73" : "#35787b") : x < 7 && z > 14 ? ((x + z) % 2 ? "#a9c3e6" : "#b5cceb") : x > 18 && z > 14 ? ((x + z) % 2 ? "#a9d3c2" : "#b6dccd") : x > 18 && z > 6 ? ((x + z) % 2 ? "#f0d9b0" : "#e9cfa1") : [["#d8ab76", "#cd9f6b"], ["#d2a570", "#dbb07d"]][z % 2][x % 2]; },
    wall: "#fbefd9", skirting: TEAL, dado: { colour: "#5a9a98", height: 0.95, rail: BRASS }, window: "#aee0f4",
    furnish(k) {
      k.at(13, 9.6, () => orrery(k)); // the signature: planets wheeling over the middle of the room
      for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 2.3 + (i % 5) * 0.42; k.ball("#ffe9a8", 13 + Math.cos(a) * r, 0.015, 9.8 + Math.sin(a) * r, 0.045, 0.3, { glow: true }); }
      // Books to the ceiling on both sides, with ladders.
      for (const s of k.runs("b")) { k.at(s.x, s.z, () => { bookcase(k, s.w, OAK, 1.75); k.at(0, 0, () => bookcase(k, s.w, OAK, 1.2), 0, 1.75); }); k.moving(s.x + 3, 0, 1.72, (m) => { for (const x of [-0.2, 0.2]) m.bar(DARK, [x, 0, 0.12], [x, 2.7, -0.06], 0.028); for (let i = 0; i < 9; i++) m.bar(DARK, [-0.2, 0.25 + i * 0.28, 0.1 - i * 0.018], [0.2, 0.25 + i * 0.28, 0.1 - i * 0.018], 0.02); }, (o, t) => { o.position.x = s.x + 3.5 + Math.sin(t * 0.18 + s.x) * 2.6; }); }
      wallSign(k, "STUDY QUARTER", 13, 2.66, 1, { bg: TEAL, fg: "#fff3d6", w: 5.6, h: 0.56 }, BRASS); k.box(TEAL, 10.4, 0.72, 1, 15.6, 1.04, 1.06); letters(k, "LEARN - MAKE - EXPLORE", 13, 0.88, 1.06, 0.17, "#fff3d6");
      wallClock(k, 9.5, 2.3, 1, BRASS);
      // Awards cabinet with cups under spotlights.
      for (const s of k.runs("v")) k.at(s.x, s.z, () => {
        k.box(INK, 0.02, 0, 0.12, 1.98, 0.62, 0.9).box(BRASS, 0, 0.62, 0.1, 2, 0.68, 0.92).box("#46616c", 0.04, 0.68, 0.12, 1.96, 1.78, 0.18); for (const x of [0.02, 1.9]) k.box(BRASS, x, 0.68, 0.12, x + 0.08, 1.78, 0.9); k.box(INK, 0, 1.78, 0.08, 2, 1.96, 0.94).box("#fff1c4", 0.3, 1.76, 0.4, 1.7, 1.78, 0.6, { glow: true }); letters(k, "AWARDS", 1, 1.87, 0.94, 0.12, "#ffe2a0", true); letters(k, "WELL DONE", 1, 0.34, 0.9, 0.17, "#ffe2a0");
        for (const [x, h, c] of [[0.42, 0.42, STEEL], [1, 0.62, "#f0c14b"], [1.58, 0.36, "#c98a55"]] as const) { k.cyl(DARK, x, 0.52, 0.68, 0.76, 0.14).cyl(c, x, 0.52, 0.76, 0.76 + h * 0.4, 0.035).cyl(c, x, 0.52, 0.76 + h * 0.4, 0.76 + h, 0.08, 0.2); for (const e of [-1, 1]) k.ring(c, x + e * 0.2, 0.76 + h * 0.72, 0.52, 0.07, 0.02); }
      });
      // Reading nook.
      k.rug("#e0957c", 19.6, 3, 24.4, 6.3).rug("#efb7a2", 19.8, 3.2, 24.2, 6.1, 0.026); for (const s of k.runs("s").filter((r) => r.z === 3)) k.at(s.x, s.z, () => { sofa(k, s.w, CORAL, "#f09a83"); k.soft(YELLOW, 0.3, 0.45, 0.32, 0.65, 0.78, 0.5, 0.05).soft(TEAL, 3.3, 0.45, 0.32, 3.65, 0.78, 0.5, 0.05); }); k.at(24.5, 3.5, () => floorLamp(k)); k.at(19.5, 3.5, () => { k.cyl(OAK, 0, 0, 0, 0.36, 0.26, 0.3); k.at(0, 0, () => books(k, 6, 0.9), 0, 0.36); });
      // Games table: a chessboard, cards and dice.
      for (const s of k.runs("r")) k.at(s.x, s.z, () => { counter(k, s.w, 0.95, CORAL, "#f3dfb8", 0.7); letters(k, "GAMES", s.w / 2, 0.42, 0.87, 0.26, CREAM); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) k.box((i + j) % 2 ? DARK : CREAM, 0.5 + i * 0.11, 0.77, 0.16 + j * 0.11, 0.61 + i * 0.11, 0.785, 0.27 + j * 0.11); for (let i = 0; i < 7; i++) k.cyl(i % 2 ? WHITE : INK, 0.56 + ((i * 3) % 6) * 0.11, 0.21 + ((i * 5) % 6) * 0.11, 0.785, 0.93, 0.04, 0.018); for (let i = 0; i < 4; i++) k.box([WHITE, CORAL, WHITE, BLUE][i], 1.6 + i * 0.17, 0.77, 0.36, 1.74 + i * 0.17, 0.775 + i * 0.002, 0.58); k.box(WHITE, 2.62, 0.77, 0.36, 2.76, 0.91, 0.5).box(CORAL, 2.84, 0.77, 0.5, 2.96, 0.89, 0.62); for (let i = 0; i < 5; i++) k.box(["#e0b04c", "#3f77a5", "#5f9a6b"][i % 3], 3.2, 0.77 + i * 0.1, 0.3 + (i % 2) * 0.14, 3.62, 0.86 + i * 0.1, 0.44 + (i % 2) * 0.14); });
      // Study pods.
      k.runs("k").forEach((s, i) => k.at(s.x, s.z, () => pod(k, i ? "#5b8fd6" : "#e59a4b", i ? "#2b5fd9" : "#c8693f")));
      // Making tables: a 3D printer at work, a robot, gears, tools.
      k.runs("t").filter((r) => r.z < 14).forEach((s, i) => { k.at(s.x, s.z, () => {
        k.box("#d9b98a", 0.04, 0.56, 0.08, s.w - 0.04, 0.66, 0.92); for (const x of [0.12, s.w - 0.24]) for (const z of [0.14, 0.74]) k.box(TEAL, x, 0, z, x + 0.12, 0.56, z + 0.12); k.box(TEAL, 0.2, 0.18, 0.2, s.w - 0.2, 0.22, 0.8); for (let j = 0; j < 3; j++) k.soft([CORAL, YELLOW, BLUE][j], 0.4 + j * 1.1, 0.22, 0.26, 1.1 + j * 1.1, 0.46, 0.74, 0.03);
        if (!i) { k.box(INK, 0.3, 0.66, 0.2, 1.2, 0.74, 0.86); for (const x of [0.32, 1.12]) k.box(INK, x, 0.74, 0.3, x + 0.06, 1.5, 0.38); k.box(INK, 0.32, 1.46, 0.28, 1.18, 1.54, 0.4).cyl(CORAL, 0.75, 0.52, 0.74, 0.98, 0.13, 0.05); k.at(1.9, 0.5, () => laptop(k, "#cfe8c6"), 0, 0.66); k.box("#8fd0f2", 2.5, 0.66, 0.4, 2.7, 0.86, 0.6).box(CORAL, 2.72, 0.66, 0.36, 2.9, 0.84, 0.54).box(YELLOW, 2.62, 0.86, 0.4, 2.8, 1.04, 0.58); k.at(3.4, 0.5, () => { k.soft(STEEL, -0.16, 0.08, -0.12, 0.16, 0.4, 0.12, 0.03).soft(CREAM, -0.14, 0.42, -0.1, 0.14, 0.64, 0.12, 0.03).ball(BLUE, -0.06, 0.54, 0.12, 0.03, 1, { glow: true }).ball(BLUE, 0.06, 0.54, 0.12, 0.03, 1, { glow: true }).bar(STEEL, [0, 0.64, 0], [0, 0.76, 0], 0.01).ball(CORAL, 0, 0.78, 0, 0.03).bar(STEEL, [0.16, 0.32, 0], [0.28, 0.44, 0.05], 0.025).bar(STEEL, [-0.16, 0.32, 0], [-0.28, 0.2, 0.05], 0.025); for (const x of [-0.1, 0.1]) k.cyl(INK, x, 0, 0, 0.08, 0.06); }, 0, 0.66); }
        else { for (const [x, r, c] of [[0.6, 0.26, BRASS], [1.02, 0.17, STEEL]] as const) { k.cyl(c, x, 0.5, 0.66, 0.71, r, r, undefined, 12); for (let j = 0; j < 8; j++) { const a = j * 0.785; k.ball(c, x + Math.cos(a) * r, 0.685, 0.5 + Math.sin(a) * r, 0.04, 0.6); } k.cyl(INK, x, 0.5, 0.71, 0.76, 0.05); } k.bar(CORAL, [1.5, 0.68, 0.3], [1.9, 0.68, 0.7], 0.03).box(STEEL, 1.4, 0.66, 0.2, 1.62, 0.74, 0.34); k.box("#3f77c9", 2.1, 0.66, 0.24, 2.8, 0.67, 0.78); for (let j = 0; j < 4; j++) k.box(WHITE, 2.16, 0.67, 0.32 + j * 0.12, 2.74, 0.674, 0.33 + j * 0.12); k.cyl("#cfe6ef", 3.1, 0.5, 0.66, 0.88, 0.07); for (let j = 0; j < 4; j++) k.bar([CORAL, YELLOW, BLUE, GREEN][j], [3.08 + j * 0.015, 0.7, 0.5], [3.02 + j * 0.06, 1.04, 0.48], 0.014); k.at(3.55, 0.5, () => books(k, 3, 0.8, 1), 0, 0.66); }
      }); if (!i) k.moving(s.x + 0.75, 1.36, s.z + 0.44, (m) => m.box(CORAL, -0.1, -0.1, -0.08, 0.1, 0.1, 0.1).cyl(BRASS, 0, 0.02, -0.2, -0.1, 0.01, 0.04), (o, t) => { o.position.x = s.x + 0.75 + Math.sin(t * 2.2) * 0.22; }); });
      plaque(k, "MAKE", 24.6, 1.28, 8.02, 0.2, CORAL, CREAM, 0.7); k.box(DARK, 24.56, 0, 7.94, 24.64, 1.1, 8);
      // Giant books to perch on.
      for (const s of k.runs("o").filter((r) => r.z > 5)) k.at(s.x + 1, s.z + 0.5, () => { const f = s.x < 12; bigBook(k, 1.8, 0.86, 0.24, f ? CORAL : BLUE); k.at(0.05, 0, () => bigBook(k, 1.6, 0.8, 0.2, f ? YELLOW : GREEN), 0.06, 0.24); k.at(f ? -0.5 : 0.5, 0, () => books(k, 3, 0.9, 3), 0.3, 0.44); });
      // Little round tables for working together.
      for (const s of k.runs("O")) k.at(s.x + 0.5, s.z + 0.5, () => { roundTable(k, 0.42, "#e6c79a"); k.at(-0.14, 0, () => laptop(k), 0.4, 0.61); k.box(YELLOW, 0.1, 0.61, -0.1, 0.32, 0.63, 0.2); k.cyl(CORAL, 0.1, 0.34, 0.61, 0.72, 0.045); for (const [x, z, c] of [[-0.61, 0.1, CORAL], [0.61, 0.1, BLUE]] as const) k.at(x, z, () => stool(k, c, 0.36)); });
      // Mentor's and adviser's desks under standing signs.
      for (const s of k.runs("t").filter((r) => r.z > 14)) k.at(s.x, s.z, () => {
        const left = s.x < 10, c = left ? BLUE : GREEN; desk(k, s.w, 1, OAK, c); k.box(c, 0.1, 0.1, 0.86, s.w - 0.1, 0.54, 0.9); letters(k, left ? "STUDY" : "CAREERS", s.w / 2, 0.33, 0.9, 0.24, CREAM);
        for (const x of [0.06, s.w - 0.12]) k.box(c, x, 0, 0.12, x + 0.06, 1.75, 0.2); k.box(c, 0, 1.6, 0.1, s.w, 1.98, 0.22); letters(k, left ? "MENTOR DESK" : "ADVISER DESK", s.w / 2, 1.79, 0.22, 0.2, CREAM);
        k.at(1.1, 0.46, () => laptop(k), 0, 0.62); k.at(2.0, 0.5, () => books(k, 4, 0.85, left ? 0 : 3), 0, 0.62);
        if (left) { k.at(3.1, 0.5, () => globe(k, 0.17), 0, 0.62); k.cyl(CORAL, 3.6, 0.5, 0.62, 0.76, 0.05); } else { k.soft(DARK, 2.7, 0.62, 0.34, 3.2, 0.96, 0.6, 0.03).bar(DARK, [2.85, 1.02, 0.47], [3.05, 1.02, 0.47], 0.02).box(BRASS, 2.91, 0.78, 0.6, 2.99, 0.84, 0.61); disc(k, "#f6c86a", 3.55, 0.76, 0.5, 0.13, 0.03); }
        k.at(s.w / 2, -0.32, () => officeChair(k, c), Math.PI);
      });
      for (const s of k.runs("s").filter((r) => r.z > 15)) k.at(s.x, s.z, () => { k.soft(TEAL, 0.05, 0.1, 0.2, s.w - 0.05, 0.42, 0.85, 0.08); k.at(s.x < 12 ? 0.4 : 1.6, 0.5, () => books(k, 4, 0.8, 2), 0.2, 0.42); });
      for (const s of k.runs("p")) k.at(s.x + 0.5, s.z + 0.5, () => plant(k, s.z === 5 ? CORAL : TEAL, 1.3));
      // Paper aeroplanes gliding round the ceiling.
      k.moving(13, 2.75, 11.5, (m) => { for (const [x, z, c] of [[5.4, 0, WHITE], [-5, 1.2, "#ffe9a8"]] as const) m.at(x, z, () => m.slab(c, [[0, -0.34], [0.26, 0.24], [0, 0.12], [-0.26, 0.24]], 0, 0.02).box(c, -0.012, -0.09, -0.2, 0.012, 0, 0.18), x > 0 ? 0 : Math.PI); }, (o, t) => { o.rotation.y = t * 0.28; o.position.y = 2.75 + Math.sin(t * 0.9) * 0.15; });
      wayOut(k, 11, 20, 4, TEAL);
      void map;
    },
  };
}
