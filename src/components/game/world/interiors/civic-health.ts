import { disc, letters, partitions, plaque, seatRow, trace } from "./civic-parts";
import type { RoomDesign, RoomKit } from "./kit";
import { bin, computer, counter, plant, stool, wallClock, wallSign } from "./props";

import type { WorldMap } from "@/game/core/world";

const TEAL = "#1f7f7b", DEEP = "#1b5c60", MINT = "#dcefe8", WHITE = "#fbfaf6", STEEL = "#b8c0ca", INK = "#2b3340";
const CURTAIN = ["#7fc4c0", "#f0b48f", "#8fb4de", "#c3a5d8"];
const ECG: [number, number][] = [[0, 0], [0.09, 0], [0.12, 0.035], [0.15, 0], [0.18, -0.02], [0.21, 0.12], [0.24, -0.05], [0.27, 0], [0.33, 0.04], [0.37, 0], [0.46, 0]];
const ecgAt = (x: number) => { for (let i = 1; i < ECG.length; i++) if (x <= ECG[i][0]) { const [a, b] = [ECG[i - 1], ECG[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); } return 0; };

/** A bed with raised sides, pillow and turned-back blanket; the head is at the wall. */
export function hospitalBed(k: RoomKit, blanket: string) {
  k.box(STEEL, -0.42, 0.24, 0.1, 0.42, 0.32, 1.86);
  for (const x of [-0.38, 0.38]) for (const z of [0.2, 1.76]) k.cyl(INK, x, z, 0, 0.09, 0.06).cyl(STEEL, x, z, 0.08, 0.26, 0.03);
  k.soft(WHITE, -0.43, 0.32, 0.1, 0.43, 0.54, 1.86).soft("#ffffff", -0.3, 0.53, 0.14, 0.3, 0.63, 0.5, 0.05).soft(blanket, -0.45, 0.34, 1.12, 0.45, 0.58, 1.84, 0.04).box("#ffffff", -0.455, 0.5, 1.02, 0.455, 0.59, 1.14);
  k.soft(TEAL, -0.46, 0.2, 0.02, 0.46, 0.98, 0.1, 0.03).soft(TEAL, -0.46, 0.2, 1.88, 0.46, 0.72, 1.95, 0.03);
  k.box(WHITE, -0.12, 0.38, 1.95, 0.12, 0.62, 1.97).box(INK, -0.08, 0.5, 1.97, 0.08, 0.52, 1.975).box(INK, -0.08, 0.45, 1.97, 0.04, 0.47, 1.975);
  for (const x of [-0.49, 0.46]) { k.bar(STEEL, [x + 0.015, 0.72, 0.6], [x + 0.015, 0.72, 1.1], 0.02); for (const z of [0.6, 0.85, 1.1]) k.bar(STEEL, [x + 0.015, 0.4, z], [x + 0.015, 0.72, z], 0.015); }
}
/** Fluid bag on a wheeled pole with its line. */
export function dripStand(k: RoomKit, fluid = "#bfe6ef") {
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; k.bar(STEEL, [0, 0.08, 0], [Math.cos(a) * 0.19, 0.04, Math.sin(a) * 0.19], 0.018); }
  k.cyl(STEEL, 0, 0, 0.06, 1.72, 0.018).bar(STEEL, [-0.14, 1.72, 0], [0.14, 1.72, 0], 0.014).soft(fluid, -0.2, 1.36, -0.03, -0.05, 1.68, 0.05, 0.03).box(WHITE, -0.17, 1.46, 0.05, -0.08, 1.54, 0.055).bar(fluid, [-0.12, 1.36, 0], [-0.03, 0.9, 0.05], 0.008).soft(WHITE, -0.07, 0.86, 0.02, 0.07, 1.04, 0.1, 0.02).box("#7ee0a8", -0.045, 0.94, 0.1, 0.045, 1.0, 0.105, { glow: true });
}
function monitor(k: RoomKit, line: string) {
  k.cyl(INK, 0, 0, 0, 0.05, 0.17).cyl(STEEL, 0, 0, 0.05, 1.02, 0.025).soft(WHITE, -0.33, 1.0, -0.08, 0.33, 1.5, 0.08, 0.03).box("#12242e", -0.28, 1.05, 0.08, 0.28, 1.45, 0.086);
  k.at(-0.23, 0, () => trace(k, line, ECG, 0.092, 0.009), 0, 1.31);
  letters(k, "72", 0.12, 1.12, 0.086, 0.09, "#7ee0a8", true); k.box("#f1c257", -0.22, 1.09, 0.086, -0.02, 1.1, 0.09, { glow: true }).box("#6cc4f2", -0.22, 1.14, 0.086, -0.06, 1.15, 0.09, { glow: true });
  k.box(STEEL, -0.16, 0.62, -0.12, 0.16, 0.66, 0.14).soft("#e9c46a", -0.1, 0.66, -0.06, 0.1, 0.76, 0.08, 0.02);
}
/** Ceiling rail with a curtain drawn back in folds. */
function curtain(k: RoomKit, w: number, d: number, colour: string) {
  for (const x of [0.02, w - 0.02]) k.bar(STEEL, [x, 1.92, 0], [x, 1.92, d], 0.02);
  k.bar(STEEL, [0.02, 1.92, d], [w - 0.02, 1.92, d], 0.02);
  for (let i = 0; i < 9; i++) k.box(colour, i % 2 ? -0.03 : 0.03, 0.18, i * 0.2 + 0.08, i % 2 ? 0.03 : 0.09, 1.9, i * 0.2 + 0.28);
  for (let i = 0; i < 4; i++) k.box(colour, 0.02 + i * 0.09, 0.18, d - (i % 2 ? 0.08 : 0.03), 0.11 + i * 0.09, 1.9, d + (i % 2 ? 0 : 0.05)), k.box(colour, w - 0.12 - i * 0.07, 0.18, d - (i % 2 ? 0.08 : 0.03), w - 0.05 - i * 0.07, 1.9, d + (i % 2 ? 0 : 0.05));
}
/** The big doughnut scanner with its sliding table. */
function scanner(k: RoomKit) {
  // Gantry: a thick ring in a rounded housing, facing the camera.
  k.soft(WHITE, -1.15, 0, -0.62, -0.62, 2.1, 0.3, 0.14).soft(WHITE, 0.62, 0, -0.62, 1.15, 2.1, 0.3, 0.14).soft(WHITE, -1.15, 1.72, -0.62, 1.15, 2.3, 0.3, 0.16).soft(WHITE, -0.8, 0, -0.62, 0.8, 0.56, 0.3, 0.05);
  k.ring("#e8f1f2", 0, 1.14, 0.3, 0.72, 0.13).ring(TEAL, 0, 1.14, 0.36, 0.6, 0.045, false, { glow: true });
  disc(k, "#20343d", 0, 1.14, -0.4, 0.66, 0.05, false, 20);
  k.box(TEAL, -1.0, 0.3, 0.3, -0.72, 1.4, 0.31).box("#8fd0f2", 0.76, 1.24, 0.3, 1.06, 1.56, 0.315, { glow: true }).box("#7ee0a8", 0.8, 1.1, 0.3, 0.86, 1.16, 0.315, { glow: true }).box("#f2b84b", 0.92, 1.1, 0.3, 0.98, 1.16, 0.315, { glow: true });
  letters(k, "SCAN", 0, 2.02, 0.3, 0.16, TEAL);
  k.soft("#dfe6ea", -0.3, 0, 0.42, 0.3, 0.6, 1.7, 0.08).box(TEAL, -0.31, 0.2, 0.5, 0.31, 0.26, 1.62);
}

export function hospital(map: WorldMap): RoomDesign {
  const zone = (x: number, z: number) => (x > 9 && x < 16 && z < 5 ? "scan" : z < 4 ? "ward" : x < 8 && z > 7 && z < 11 ? "pharmacy" : "hall");
  return {
    floor: (x, z) => { const s = (x + z) % 2; switch (zone(x, z)) { case "scan": return s ? "#c9d9ea" : "#bfd1e4"; case "ward": return s ? "#dff0ea" : "#d3e8e1"; case "pharmacy": return s ? "#d9efd6" : "#cce6c9"; default: return s ? "#f1efe7" : "#e6e6de"; } },
    wall: "#f3f6f1", skirting: DEEP, dado: { colour: "#a9d3cb", height: 0.95, rail: TEAL }, window: "#aee0f4",
    furnish(k) {
      partitions(k, (x, z) => (z < 5 ? { colour: "#e8eff0", cap: TEAL, h: 1.15, lower: "#a9c6d8", thick: 0.24 } : { colour: "#e6f1e4", cap: "#3f9a5f", h: 1.05, lower: "#9ccfa2", thick: 0.24 }));
      // Four curtained bays: bed, monitor, drip, locker and a headboard panel with sockets and a lamp.
      k.runs("d").forEach((b, i) => {
        k.at(b.x, b.z, () => {
          curtain(k, b.w, 1.96, CURTAIN[i]);
          k.at(0.78, 0, () => hospitalBed(k, CURTAIN[i]));
          k.box("#cfe3e6", 0.1, 1.05, 0.02, 2.9, 1.32, 0.09).box(TEAL, 0.1, 1.32, 0.02, 2.9, 1.36, 0.11);
          for (let j = 0; j < 3; j++) k.cyl(["#f2c14e", "#5aa9d6", "#e8e8e8"][j], 1.4 + j * 0.2, 0.12, 1.12, 1.22, 0.035);
          k.bar(STEEL, [0.78, 1.36, 0.08], [0.78, 1.66, 0.3], 0.016).cyl("#fff1c4", 0.78, 0.34, 1.6, 1.68, 0.13, 0.08, { glow: true });
          k.at(2.2, 0.42, () => monitor(k, ["#7ee0a8", "#6cc4f2", "#f1c257", "#f28fa8"][i]));
          k.at(1.52, 0.38, () => dripStand(k, i % 2 ? "#f3d9a4" : "#bfe6ef"));
          // Bedside locker with water, flowers or a teddy.
          k.soft("#e2c79c", 2.34, 0, 0.9, 2.9, 0.62, 1.42, 0.03).box("#c9a878", 2.4, 0.34, 1.42, 2.84, 0.36, 1.43).box(INK, 2.58, 0.46, 1.42, 2.68, 0.48, 1.44);
          k.cyl("#bfe6ef", 2.46, 1.08, 0.62, 0.78, 0.045, 0.045, { glow: true });
          if (i % 2) k.ball("#b98a5a", 2.7, 0.74, 1.12, 0.1).ball("#b98a5a", 2.7, 0.9, 1.13, 0.08).ball("#b98a5a", 2.64, 0.96, 1.12, 0.03).ball("#b98a5a", 2.76, 0.96, 1.12, 0.03).ball("#f0d7b0", 2.7, 0.88, 1.2, 0.035);
          else { k.cyl(WHITE, 2.7, 1.12, 0.62, 0.8, 0.05, 0.07); for (let j = 0; j < 5; j++) k.ball(["#e8657a", "#f2c14e", "#e8657a", "#fff", "#f2c14e"][j], 2.62 + j * 0.04, 0.9 + (j % 2) * 0.06, 1.1 + (j % 3) * 0.03, 0.045); }
          plaque(k, `BAY ${i + 1}`, 1.5, 1.98, 1.99, 0.16, TEAL, WHITE, 0.9);
        });
      });
      // The live part of all four heart traces: a bright dot running along the line.
      k.moving(0, 0, 0, (m) => k.runs("d").forEach((b) => m.ball("#ffffff", b.x + 2.2 - 0.23, 1.31, b.z + 0.42 + 0.1, 0.022, 1, { glow: true })), (o, t) => { const x = (t * 0.34) % 0.46; o.position.x = x; o.position.y = ecgAt(x); });

      // Scanner room.
      for (const s of k.runs("A")) k.at(s.x + s.w / 2, s.z + 0.75, () => {
        scanner(k);
        k.moving(0, 0, 0, (m) => m.soft("#6fb3c9", -0.27, 0.6, -0.1, 0.27, 0.7, 1.75, 0.04).soft(WHITE, -0.2, 0.7, -0.02, 0.2, 0.79, 0.26, 0.04), (o, t) => { o.position.z = 0.02 - (Math.sin(t * 0.5) + 1) * 0.28; });
        k.moving(0, 1.14, 0.2, (m) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; m.ball(i % 2 ? "#8ff0e6" : "#ffffff", Math.cos(a) * 0.54, Math.sin(a) * 0.54, 0, 0.035, 1, { glow: true }); } }, (o, t) => { o.rotation.z = t * 2.2; });
        // Control cabinets, the lead apron rail and the control screen.
        for (const x of [-1.95, 1.3]) k.soft("#e8eff0", x, 0, -0.65, x + 0.65, 1.3, 0.5, 0.04).box("#8fd0f2", x + 0.12, 0.8, 0.5, x + 0.53, 1.12, 0.51, { glow: true });
        k.box(INK, 1.3, 0, 0.9, 1.9, 0.62, 1.4); k.at(1.6, 1.15, () => computer(k, "#a9c3d9"), 0, 0.62);
        k.bar(STEEL, [-1.8, 0, 1.6], [-1.8, 1.25, 1.6], 0.02).bar(STEEL, [-1.35, 0, 1.6], [-1.35, 1.25, 1.6], 0.02).bar(STEEL, [-1.85, 1.25, 1.6], [-1.3, 1.25, 1.6], 0.02).soft("#3f6fb0", -1.78, 0.45, 1.55, -1.38, 1.22, 1.67, 0.04);
      });
      // Nurses' station: a curved island with screens, folders and a sanitiser.
      for (const s of k.runs("k").filter((r) => r.z < 8)) k.at(s.x, s.z, () => {
        counter(k, s.w, 0.95, TEAL, WHITE, 0.8);
        k.box("#a9d3cb", 0.02, 0.2, 0.875, s.w - 0.02, 0.28, 0.885);
        letters(k, "NURSES", s.w / 2, 0.52, 0.875, 0.26, WHITE);
        for (const x of [0.6, s.w - 0.6]) k.at(x, 0.42, () => computer(k), Math.PI, 0.87);
        for (let i = 0; i < 6; i++) k.box(["#e8657a", "#f2c14e", "#5aa9d6", "#7dbb7a", "#c3a5d8", "#f0b48f"][i], s.w / 2 - 0.4 + i * 0.09, 0.87, 0.3, s.w / 2 - 0.33 + i * 0.09, 1.1, 0.6);
        k.cyl(WHITE, s.w / 2 + 0.36, 0.6, 0.87, 1.03, 0.05).box(TEAL, s.w / 2 + 0.33, 1.03, 0.58, s.w / 2 + 0.45, 1.06, 0.62);
        k.cyl("#e8657a", s.w / 2 - 0.62, 0.72, 0.87, 0.97, 0.05);
      });
      // Linen trolley, crash trolley and wash basin along the side walls.
      for (const s of k.runs("b")) k.at(s.x, s.z, () => {
        if (s.x < 5) { k.box(STEEL, 0.1, 0.12, 0.14, 0.9, 0.17, 0.86).box(STEEL, 0.1, 0.55, 0.14, 0.9, 0.59, 0.86).box(STEEL, 0.1, 1.0, 0.14, 0.9, 1.04, 0.86); for (const x of [0.12, 0.88]) for (const z of [0.16, 0.84]) k.bar(STEEL, [x, 0, z], [x, 1.2, z], 0.02); for (let i = 0; i < 9; i++) k.soft(["#fff", "#a9d3cb", "#8fb4de"][i % 3], 0.16 + (i % 3) * 0.24, [0.17, 0.59, 1.04][Math.floor(i / 3)], 0.2, 0.38 + (i % 3) * 0.24, [0.4, 0.84, 1.2][Math.floor(i / 3)], 0.8, 0.03); }
        else { k.soft("#d6453d", 0.12, 0.1, 0.12, 0.88, 0.95, 0.86, 0.04); for (let i = 0; i < 4; i++) k.box("#f4e9e2", 0.16, 0.18 + i * 0.19, 0.86, 0.84, 0.32 + i * 0.19, 0.875).box(INK, 0.4, 0.26 + i * 0.19, 0.875, 0.6, 0.28 + i * 0.19, 0.89); k.soft("#f2c14e", 0.2, 0.95, 0.3, 0.6, 1.12, 0.66, 0.03).box("#1f2a33", 0.26, 1.0, 0.66, 0.46, 1.08, 0.67, { glow: true }).cyl(STEEL, 0.76, 0.36, 0.95, 1.4, 0.02); }
      });

      // Pharmacy: shelves of boxes behind a serving hatch with a green cross turning above.
      for (const s of k.runs("v")) k.at(s.x, s.z, () => {
        k.box("#eef5ec", 0.04, 0, 0.1, s.w - 0.04, 1.75, 0.2);
        for (let j = 0; j < 4; j++) { k.box("#cfe0cc", 0.04, 0.06 + j * 0.42, 0.1, s.w - 0.04, 0.11 + j * 0.42, 0.62); for (let x = 0.12; x < s.w - 0.22;) { const r = k.chance(x * 9, j, 3), w = 0.1 + r * 0.12, c = ["#ffffff", "#5fb27a", "#5aa9d6", "#f2c14e", "#e8657a", "#ffffff"][Math.floor(r * 61) % 6]; if (r < 0.3) k.cyl(c, x + 0.05, 0.42, 0.11 + j * 0.42, 0.32 + j * 0.42, 0.05).cyl(WHITE, x + 0.05, 0.42, 0.32 + j * 0.42, 0.36 + j * 0.42, 0.035); else k.box(c, x, 0.11 + j * 0.42, 0.24, x + w - 0.02, 0.26 + j * 0.42 + r * 0.1, 0.56); x += w; } }
        for (const x of [0.04, s.w / 2, s.w - 0.08]) k.box("#cfe0cc", x, 0, 0.1, x + 0.05, 1.75, 0.62);
        k.box("#3f9a5f", 0, 1.75, 0.08, s.w, 1.82, 0.66);
      });
      for (const s of k.runs("k").filter((r) => r.z === 10)) k.at(s.x, s.z, () => {
        counter(k, s.w, 0.95, "#3f9a5f", WHITE, 0.78);
        for (const x of [0.06, s.w - 0.16]) k.box("#e6f1e4", x, 0.85, 0.3, x + 0.1, 1.86, 0.5);
        k.box("#3f9a5f", 0, 1.8, 0.26, s.w, 2.18, 0.54); letters(k, "PHARMACY", s.w / 2, 1.99, 0.54, 0.22, WHITE);
        for (let i = 0; i < 3; i++) k.box("#f7f3e8", 0.5 + i * 0.3, 0.85, 0.5, 0.72 + i * 0.3, 1.08, 0.66).box("#3f9a5f", 0.56 + i * 0.3, 0.94, 0.66, 0.66 + i * 0.3, 0.97, 0.665).box("#3f9a5f", 0.595 + i * 0.3, 0.905, 0.66, 0.625 + i * 0.3, 1.005, 0.665);
        k.soft(INK, s.w - 1.1, 0.85, 0.34, s.w - 0.6, 1.02, 0.7, 0.03).box("#7ee0a8", s.w - 1.04, 0.93, 0.7, s.w - 0.8, 0.98, 0.705, { glow: true });
        k.box("#c9e4c8", 0.2, 0.16, 0.92, s.w - 0.2, 0.66, 0.925); for (let i = 0; i < 4; i++) k.box("#ffffff", 0.35 + i * 0.85, 0.24, 0.925, 0.95 + i * 0.85, 0.58, 0.93);
      });
      k.moving(3.5, 2.52, 10.4, (m) => m.box("#35c26f", -0.1, -0.3, -0.05, 0.1, 0.3, 0.05, { glow: true }).box("#35c26f", -0.3, -0.1, -0.05, 0.3, 0.1, 0.05, { glow: true }).box(WHITE, -0.04, -0.24, -0.058, 0.04, 0.24, 0.058).box(WHITE, -0.24, -0.04, -0.058, 0.24, 0.04, 0.058), (o, t) => { o.rotation.y = t * 0.9; });

      // Reception: curved desk, screens, a bell, a direction board above.
      for (const s of k.runs("r")) k.at(s.x, s.z, () => {
        k.soft(DEEP, 0, 0, 0.1, s.w, 0.8, 0.94, 0.12).soft(WHITE, -0.05, 0.8, 0.04, s.w + 0.05, 0.88, 1, 0.06).box("#7fd1c4", 0.12, 0.1, 0.94, s.w - 0.12, 0.15, 0.95, { glow: true });
        letters(k, "RECEPTION", s.w / 2, 0.48, 0.94, 0.28, WHITE);
        for (const x of [1.5, 4.9]) k.at(x, 0.36, () => computer(k), Math.PI, 0.88);
        k.cyl("#d6b36a", 3.0, 0.6, 0.88, 0.9, 0.09).ball("#e9cf8a", 3.0, 0.92, 0.6, 0.07, 0.8); k.soft("#f6d9e0", 3.4, 0.88, 0.5, 3.8, 0.9, 0.78, 0.01);
        k.at(0.4, 0.5, () => plant(k, WHITE, 0.6), 0, 0.88, 0.55);
      });
      k.at(12.1, 10.62, () => stool(k, "#5aa9d6", 0.34)); // the receptionist's seat

      // Waiting lounge: two rows of chairs round a magazine table, fish tank, vending machine, toys.
      k.rug("#bfdcd7", 16.6, 8.7, 21.4, 13.1).rug("#d3e9e4", 16.8, 8.9, 21.2, 12.9, 0.026);
      for (const s of k.runs("s")) k.at(s.x, s.z, () => seatRow(k, s.w, s.z > 10 ? "#e59a6b" : "#3f8f8a", STEEL, s.z > 10));
      for (const s of k.runs("o")) k.at(s.x, s.z, () => {
        if (s.x > 15 && s.x < 21) { k.soft("#d9b98a", 0.1, 0.3, 0.16, s.w - 0.1, 0.38, 0.84).box(INK, 0.3, 0, 0.3, 0.36, 0.3, 0.7).box(INK, s.w - 0.36, 0, 0.3, s.w - 0.3, 0.3, 0.7).box("#e8657a", 0.35, 0.38, 0.3, 0.62, 0.4, 0.66).box("#5aa9d6", 0.72, 0.38, 0.34, 1.0, 0.41, 0.7).box("#f2c14e", 1.2, 0.38, 0.28, 1.46, 0.4, 0.62); k.at(1.68, 0.5, () => plant(k, "#e59a6b", 0.5), 0, 0.38, 0.4); }
        else if (s.w > 1) { // an ambulance trolley
          k.box(STEEL, 0.1, 0.34, 0.2, s.w - 0.1, 0.4, 0.8).soft("#f2c14e", 0.08, 0.4, 0.2, s.w - 0.08, 0.54, 0.8, 0.05).soft(WHITE, 0.12, 0.54, 0.28, 0.5, 0.62, 0.72, 0.04).box("#d6453d", 0.9, 0.52, 0.18, 1.0, 0.555, 0.82).box("#d6453d", s.w - 0.7, 0.52, 0.18, s.w - 0.6, 0.555, 0.82).soft("#8fb4de", 1.1, 0.5, 0.17, s.w - 0.8, 0.565, 0.83, 0.02);
          for (const x of [0.3, s.w - 0.3]) for (const z of [0.26, 0.74]) k.bar(STEEL, [x, 0.36, z], [x + (x < 1 ? 0.2 : -0.2), 0.1, z], 0.02).cyl(INK, x, z, 0, 0.12, 0.07);
          k.bar(STEEL, [s.w - 0.1, 0.4, 0.24], [s.w + 0.02, 0.8, 0.24], 0.018).bar(STEEL, [s.w - 0.1, 0.4, 0.76], [s.w + 0.02, 0.8, 0.76], 0.018).bar(STEEL, [s.w + 0.02, 0.8, 0.24], [s.w + 0.02, 0.8, 0.76], 0.022);
        } else if (s.x < 16) { // a wheelchair
          for (const x of [0.2, 0.8]) k.at(x, 0.5, () => { k.ring(INK, 0, 0.3, 0, 0.27, 0.03).ring(STEEL, 0, 0.3, 0.01, 0.2, 0.012); }, Math.PI / 2);
          k.soft("#2f6fb0", 0.24, 0.34, 0.26, 0.76, 0.42, 0.78, 0.03).soft("#2f6fb0", 0.24, 0.42, 0.2, 0.76, 0.88, 0.27, 0.03).box(INK, 0.2, 0.56, 0.26, 0.26, 0.6, 0.72).box(INK, 0.74, 0.56, 0.26, 0.8, 0.6, 0.72).box(STEEL, 0.3, 0.08, 0.8, 0.7, 0.12, 0.96);
        } else { // toy table: beads on wires and blocks
          k.soft("#f2c14e", 0.12, 0.3, 0.12, 0.88, 0.38, 0.88, 0.06); for (const x of [0.2, 0.8]) for (const z of [0.2, 0.8]) k.cyl("#e8657a", x, z, 0, 0.3, 0.05);
          k.ring("#5aa9d6", 0.42, 0.4, 0.4, 0.22, 0.014).ring("#e8657a", 0.55, 0.4, 0.55, 0.18, 0.014); for (let i = 0; i < 5; i++) k.ball(["#e8657a", "#f2c14e", "#5fb27a", "#5aa9d6", "#c3a5d8"][i], 0.42 + Math.cos(i * 0.7) * 0.22, 0.4 + Math.sin(i * 0.7) * 0.22, 0.4, 0.045);
          k.box("#5fb27a", 0.68, 0.38, 0.66, 0.8, 0.5, 0.78).box("#e8657a", 0.56, 0.38, 0.7, 0.66, 0.48, 0.8);
        }
      });
      k.rug("#f7dfa0", 21.9, 10.8, 24.8, 13.9).rug("#f3c6b0", 22.1, 11, 24.6, 13.7, 0.026);
      for (let i = 0; i < 5; i++) k.box(["#e8657a", "#5fb27a", "#5aa9d6", "#c3a5d8", "#f2c14e"][i], 22.2 + i * 0.44, 0.026, 13.05 + (i % 2) * 0.3, 22.36 + i * 0.44, 0.17, 13.21 + (i % 2) * 0.3);
      for (const s of k.runs("F")) k.at(s.x, s.z, () => {
        // Fish tank on a cabinet, then the drinks machine.
        k.box("#d9b98a", 0.06, 0, 0.16, 1.94, 0.6, 0.86).box("#c9a878", 0.98, 0.06, 0.86, 1.0, 0.56, 0.87).box(INK, 0.04, 0.6, 0.14, 1.96, 0.66, 0.88).box("#7fd0ea", 0.08, 0.66, 0.18, 1.92, 1.36, 0.8, { glow: true }).box("#e9d8a6", 0.08, 0.66, 0.8, 1.92, 0.76, 0.84).box(INK, 0.04, 1.36, 0.14, 1.96, 1.44, 0.88);
        for (let i = 0; i < 5; i++) k.bar(i % 2 ? "#4fa35f" : "#6fc06f", [0.24 + i * 0.36, 0.74, 0.83], [0.3 + i * 0.36 + (i % 2) * 0.05, 1.0 + (i % 3) * 0.1, 0.83], 0.025);
        k.moving(1, 1.06, 0.86, (m) => { for (const [x, y, c] of [[-0.4, 0.1, "#f28a3c"], [0.05, -0.08, "#f2c14e"], [0.42, 0.14, "#e8657a"]] as const) m.ball(c, x, y, 0, 0.075, 0.7).box(c, x - 0.15, y - 0.05, -0.01, x - 0.06, y + 0.05, 0.01).ball(INK, x + 0.04, y + 0.015, 0.06, 0.012); }, (o, t) => { o.position.x = 1 + Math.sin(t * 0.5) * 0.3 + s.x; o.position.y = 1.06 + Math.sin(t * 1.3) * 0.03; o.rotation.y = Math.cos(t * 0.5) > 0 ? 0 : Math.PI; });
        k.soft("#2f6fb0", 2.1, 0, 0.14, 2.92, 1.85, 0.86, 0.04).box("#dff1f8", 2.18, 0.62, 0.86, 2.68, 1.68, 0.875, { glow: true }).box(INK, 2.18, 0.2, 0.86, 2.84, 0.42, 0.875).box("#7ee0a8", 2.74, 1.2, 0.86, 2.86, 1.4, 0.875, { glow: true });
        for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) k.cyl(["#e8657a", "#f2c14e", "#5fb27a", "#f28a3c"][(i + j) % 4], 2.24 + i * 0.12, 0.89, 0.66 + j * 0.25, 0.82 + j * 0.25, 0.04);
      });
      for (const s of k.runs("p")) k.at(s.x + 0.5, s.z + 0.5, () => plant(k, WHITE, 1.3));
      k.at(22, 11.95, () => bin(k, "#f2c14e"), 0, 0, 0.8);
      // A big inlaid cross in the hall floor.
      k.rug("#cfe3dc", 11.2, 8.0, 14.8, 9.8, 0.014).rug(TEAL, 12.65, 8.1, 13.35, 9.7, 0.018).rug(TEAL, 12.2, 8.6, 13.8, 9.2, 0.018);

      // Coloured lines on the floor show the way, as in real hospitals.
      const line = (c: string, pts: [number, number][]) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]]; k.rug(c, Math.min(a[0], b[0]) - 0.06, Math.min(a[1], b[1]) - 0.06, Math.max(a[0], b[0]) + 0.06, Math.max(a[1], b[1]) + 0.06, 0.018); } };
      line("#4f8fd0", [[12.4, 15], [12.4, 12.7], [9.3, 12.7], [9.3, 5.4], [2, 5.4]]); line("#e5a03c", [[13.6, 15], [13.6, 12.9], [16.3, 12.9], [16.3, 7.6], [15.4, 7.6], [15.4, 5.4], [23, 5.4]]); line("#3f9a5f", [[12.1, 13.2], [3.5, 13.2], [3.5, 11.4]].map(([x, z]) => [x, z - 0.9]) as [number, number][]);
      // On the walls.
      wallSign(k, map.name, 13, 2.66, 1, { bg: DEEP, fg: "#ecf7f1", w: 5.4, h: 0.5 }, TEAL);
      plaque(k, "WEST WARD", 5.5, 2.72, 1.06, 0.2, "#4f8fd0"); plaque(k, "EAST WARD", 20.5, 2.72, 1.06, 0.2, "#e5a03c");
      wallClock(k, 10.4, 2.2, 1);
      // X-ray lightbox beside the scanner.
      k.box(INK, 14.62, 1.3, 1, 15.4, 2.2, 1.05).box("#d8eefa", 14.68, 1.36, 1.05, 15.34, 2.14, 1.06, { glow: true }); for (let i = 0; i < 5; i++) k.box("#5b7f95", 14.8 + i * 0.02, 1.5 + i * 0.11, 1.06, 15.22 - i * 0.02, 1.54 + i * 0.11, 1.07); k.box("#5b7f95", 14.98, 1.42, 1.06, 15.04, 2.08, 1.07);

    },
  };
}
