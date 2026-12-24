import * as THREE from "three";

import type { RoomDesign, RoomKit } from "./kit";
import {
  board, checkout, croissant, disc, freezerChest, fridge, goods, plate, poster, produceCrate, shelfUnit, spin, strip, sway, text, till, trolley, upperWindow,
} from "./leisure-props";
import { bookcase, computer, PALETTE, plant, stool, wallClock, wallSign } from "./props";
import { dress } from "./restaurants";

import type { WorldMap } from "@/game/core/world";

/** Food shops, the pharmacy and the town hall. */
const { INK, STEEL, WHITE, WOOD } = PALETTE;
type Shape = "round" | "long" | "leaf";
const PRODUCE: [string, Shape][] = [["#e23f36", "round"], ["#f39a2b", "round"], ["#7cc04a", "round"], ["#f7d64a", "long"], ["#f0762b", "long"], ["#5da64a", "leaf"], ["#7b4a9c", "round"], ["#f2e2b8", "round"], ["#d8344c", "round"], ["#3f8f4a", "long"]];

/** A sloping market stall of fruit and veg, `w` by `d` tiles, with price flags. */
function stall(k: RoomKit, w: number, d: number, first: number, skirt = "#3f8a4e") {
  k.box(WOOD, 0.04, 0, 0.08, w - 0.04, 0.44, d - 0.06).box(skirt, 0.04, 0.12, d - 0.06, w - 0.04, 0.4, d - 0.04);
  for (let x = 0.1; x < w - 0.1; x += 0.3) k.box("#2f6e3d", x, 0.12, d - 0.04, x + 0.15, 0.4, d - 0.03);
  const rows = Math.round(d), across = Math.round(w), cd = (d - 0.16) / rows;
  for (let r = 0; r < rows; r++) for (let i = 0; i < across; i++) {
    const [colour, shape] = PRODUCE[(first + r * across + i) % PRODUCE.length], y = 0.46 + (rows - 1 - r) * 0.2, z = 0.08 + r * cd;
    k.box(WOOD, 0.06 + i, 0.4, z, 0.94 + i, y, z + cd - 0.02); produceCrate(k, 0.07 + i, y, z + 0.02, 0.86, cd - 0.06, colour, shape);
    k.box(WHITE, 0.36 + i, y + 0.1, z + cd - 0.03, 0.64 + i, y + 0.24, z + cd - 0.015); text(k, `${35 + ((first + i * 3 + r) % 5) * 15}P`, 0.5 + i, y + 0.17, z + cd - 0.01, 0.09, "#d8344c");
  }
}
/** Bread, buns and cakes on racks beside a glowing oven. */
function bakeryCounter(k: RoomKit, w: number, colour: string) {
  k.box("#8d5a35", 0.02, 0, 0.02, 1.5, 1.7, 0.86).box("#ffb457", 0.14, 0.78, 0.86, 1.36, 1.4, 0.872, { glow: true }).box("#c9d0d8", 0.1, 0.5, 0.86, 1.4, 0.7, 0.9).bar(STEEL, [0.2, 0.74, 0.92], [1.3, 0.74, 0.92], 0.022);
  for (let s = 0; s < 2; s++) { k.box("#6b4229", 0.14, 0.94 + s * 0.22, 0.872, 1.36, 0.96 + s * 0.22, 0.885); for (let i = 0; i < 5; i++) k.ball("#d9953f", 0.28 + i * 0.23, 1.0 + s * 0.22, 0.88, 0.075, 0.7); }
  k.box("#a9713f", 1.55, 0, 0.02, w - 0.03, 1.75, 0.12);
  for (let s = 0; s < 3; s++) {
    const y = 0.32 + s * 0.44; k.box("#c78d52", 1.55, y - 0.05, 0.1, w - 0.03, y, 0.92 - s * 0.14).box(colour, 1.55, y - 0.09, 0.9 - s * 0.14, w - 0.03, y - 0.01, 0.93 - s * 0.14);
    for (let x = 1.75, i = 0; x < w - 0.2; x += 0.3, i++) for (let j = 0; j < 2; j++) k.at(x, 0.3 + j * 0.3, () => {
      const kind = (Math.floor(i / 3) + s) % 4;
      if (kind === 0) k.ball("#cf8a3a", 0, 0.07, 0, 0.13, 0.75).box("#f0cd8d", -0.09, 0.15, -0.012, 0.09, 0.168, 0.012); else if (kind === 1) k.soft("#b87333", -0.06, 0, -0.17, 0.06, 0.1, 0.17, 0.05); else if (kind === 2) croissant(k); else k.ball("#e2a653", 0, 0.05, 0, 0.1, 0.7).ball("#fff3da", 0, 0.11, 0, 0.045, 0.6);
    }, 0, y);
  }
}
function flowers(k: RoomKit) {
  for (let i = 0; i < 5; i++) { const x = 0.24 + (i % 3) * 0.27, z = i < 3 ? 0.32 : 0.7, c = ["#ff7fa5", "#ffd257", "#b99be0", "#ff8a57", "#fff3f3"][i]; k.cyl(["#7aa7c7", "#5b7f98"][i % 2], x, z, 0, 0.3, 0.1, 0.13); for (let j = 0; j < 7; j++) { const a = j * 0.9, r = j ? 0.09 : 0; k.ball(c, x + Math.cos(a) * r, 0.52 + (j % 3) * 0.04, z + Math.sin(a) * r, 0.05); } k.ball("#4f9458", x, 0.38, z, 0.12); }
}
function baskets(k: RoomKit, colour: string) { for (let i = 0; i < 6; i++) k.soft(colour, 0.16, 0.05 + i * 0.09, 0.2, 0.84, 0.13 + i * 0.09, 0.78, 0.04); k.box(INK, 0.2, 0.59, 0.25, 0.8, 0.6, 0.73).bar(STEEL, [0.18, 0.62, 0.5], [0.5, 0.86, 0.5], 0.02).bar(STEEL, [0.5, 0.86, 0.5], [0.82, 0.62, 0.5], 0.02); }
function trolleyRow(k: RoomKit, w: number, colour: string) {
  for (let i = 0; i < Math.floor(w / 0.42) - 1; i++) k.at(0.5 + i * 0.42, 0.5, () => trolley(k, colour), -Math.PI / 2);
  k.bar(colour, [0.05, 0.92, 0.04], [w - 0.05, 0.92, 0.04], 0.03).bar(colour, [0.05, 0.4, 0.04], [w - 0.05, 0.4, 0.04], 0.03); for (const x of [0.06, w / 2, w - 0.06]) k.cyl(colour, x, 0.04, 0, 0.94, 0.035);
}
function selfCheckout(k: RoomKit, colour: string) { k.soft("#e4e9ee", 0.12, 0, 0.14, 0.88, 0.62, 0.86, 0.04).box("#ff5a4d", 0.32, 0.62, 0.4, 0.6, 0.63, 0.66, { glow: true }).soft(INK, 0.16, 0.62, 0.16, 0.84, 1.24, 0.28, 0.04).box("#d8f3ff", 0.22, 0.78, 0.28, 0.78, 1.18, 0.29, { glow: true }).box(colour, 0.28, 0.84, 0.29, 0.72, 0.94, 0.296, { glow: true }).box(colour, 0.12, 0.3, 0.86, 0.88, 0.4, 0.868).cyl("#58c06a", 0.76, 0.22, 1.24, 1.42, 0.035, 0.035, { glow: true }); }
/** An aisle's number and name standing on top of its shelves. */
function aisleSign(k: RoomKit, x: number, y: number, z: number, n: string, label: string, colour: string) { k.box(colour, x - 1.15, y, z - 0.04, x + 1.15, y + 0.36, z + 0.03).box(WHITE, x - 1.1, y + 0.04, z + 0.03, x - 0.72, y + 0.32, z + 0.036); text(k, n, x - 0.91, y + 0.18, z + 0.04, 0.2, colour); text(k, label, x + 0.2, y + 0.18, z + 0.04, Math.min(0.17, 1.6 / (label.length * 0.86)), WHITE, { glow: true }); }

/** The corner shop: small, bright and stacked to the top. */
function corner(map: WorldMap): RoomDesign {
  const BLUE = "#2465b0", SUN = "#ffcf4a", LEAF = "#3f8a4e";
  return {
    floor: (x, z) => (z > 12 && x > 8 && x < 13 ? "#434a55" : x < 7 && z > 2 && z < 7 ? ((x + z) % 2 ? "#d9efd0" : "#c8e4bd") : (x + z) % 2 ? "#f2f5f7" : "#dde6ec"),
    wall: "#eef4f8", skirting: "#17457d", dado: { colour: BLUE, height: 0.6, rail: SUN },
    furnish(k) {
      dress(k, map, {
        fridge: (p, i) => fridge(k, p.w, i ? "#2f3b48" : BLUE, { seed: 4 + i * 3, stock: i ? "bottles" : "mixed", h: 1.9 }),
        bakery: (p) => bakeryCounter(k, p.w, "#d9763a"),
        produce: (p) => stall(k, p.w, p.d, 0), shelf: (p, i) => shelfUnit(k, p.w, { h: 1.25, strip: i % 2 ? "#e0503f" : SUN, seed: 11 + i * 9, stock: (["mixed", "boxes", "bags"] as const)[i] }),
        freezer: (p) => freezerChest(k, p.w), checkout: (p, i) => checkout(k, p.w, BLUE, String(i + 1)),
        "self-checkout": (p) => { for (let i = 0; i < p.d; i++) k.at(1, i, () => selfCheckout(k, SUN), -Math.PI / 2); },
        flowers: () => flowers(k), baskets: () => baskets(k, BLUE), trolleys: (p) => trolleyRow(k, p.w, BLUE),
        papers: () => { k.box(INK, 0.05, 0, 0.1, 0.4, 1.2, 0.9); for (let s = 0; s < 3; s++) for (let i = 0; i < 2; i++) k.box(["#fdfbf4", "#f4e9cf", "#e4eef5"][s], 0.4, 0.15 + s * 0.36, 0.16 + i * 0.38, 0.62 - s * 0.05, 0.4 + s * 0.36, 0.46 + i * 0.38).box("#d8344c", 0.41, 0.34 + s * 0.36, 0.17 + i * 0.38, 0.625 - s * 0.05, 0.39 + s * 0.36, 0.45 + i * 0.38); },
      });
      board(k, 3.2, 2.42, 1, 3.6, 0.5, { bg: LEAF, fg: WHITE, title: "FRESH EVERY DAY", size: 0.2, frame: WHITE }); wallSign(k, map.name.toUpperCase(), 8.2, 2.5, 1, { bg: BLUE, fg: "#ffffff", w: 4.6, h: 0.62 }, SUN);
      board(k, 13.4, 2.42, 1, 3.4, 0.5, { bg: "#b5602c", fg: "#fff0d2", title: "THE BAKERY", size: 0.2, frame: WHITE }); board(k, 18.9, 2.42, 1, 3.4, 0.5, { bg: "#23415f", fg: "#bfeaff", title: "COLD DRINKS", size: 0.2, frame: WHITE });
      for (let x = 1.4; x < 21; x += 0.9) k.add(tri(x, 3.0), ["#e0503f", SUN, BLUE, "#58a65c"][Math.round(x / 0.9) % 4]);
      k.rug("#c9d3da", 14.6, 8.05, 20.4, 8.25); text(k, "PAY HERE", 17.4, 0.022, 9.1, 0.42, BLUE, { flat: true }); text(k, "HELLO", 11, 0.022, 14.2, 0.42, SUN, { flat: true });
      // The offer that swings over the middle aisle.
      k.moving(10.5, 2.9, 6.1, (m) => { m.bar(INK, [0, 0, 0], [0, -0.35, 0], 0.012); m.at(0, 0, () => { disc(m, "#e0342f", 0, -0.72, 0.42, 0.02, 20); disc(m, "#ffffff", 0, -0.72, 0.36, 0.024, 20); disc(m, "#e0342f", 0, -0.72, 0.33, 0.028, 20); text(m, "MEAL", 0, -0.6, 0.034, 0.15, SUN, { glow: true }); text(m, "DEAL", 0, -0.82, 0.034, 0.15, WHITE, { glow: true }); }); }, sway(0.12, 1.5));
      wallClock(k, 16.3, 2.55, 1);
    },
  };
}
const tri = (x: number, y: number) => new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([x - 0.2, y, 1.06, x, y - 0.26, 1.06, x + 0.2, y, 1.06], 3));

/** The pharmacy: a wall of drawers behind the counter and a green cross that beats. */
function pharmacy(map: WorldMap): RoomDesign {
  const NAVY = "#23508f", MINT = "#3fae7f", ICE = "#e3f3f1", PACKETS = ["#ffffff", "#e8f0f8", "#9fd0ea", "#3fae7f", "#f3b8c4", "#f2cf6e", "#8fa8d8"];
  const cross = (m: RoomKit, r: number, colour: string, z: number) => m.box(colour, -r / 3, -r, 0, r / 3, r, z, { glow: true }).box(colour, -r, -r / 3, 0, r, r / 3, z, { glow: true });
  return {
    floor: (x, z) => (z < 4 && x < 13 ? ((x + z) % 2 ? "#cfe9df" : "#bfe0d4") : x > 14 && z < 4 ? "#b9d3e6" : (x + z) % 2 ? "#f7fafb" : "#e6eff2"),
    wall: "#f1f8f7", skirting: "#1b3d6d", dado: { colour: MINT, height: 0.7, rail: WHITE },
    furnish(k) {
      dress(k, map, {
        dispensary: (p) => {
          k.box("#f6fafb", 0.02, 0, 0.02, p.w - 0.02, 2.0, 0.2);
          for (let s = 0; s < 2; s++) for (let i = 0; i < 20; i++) k.box(i % 5 === s ? "#dff0ee" : WHITE, 0.05 + i * 0.496, 0.06 + s * 0.24, 0.2, 0.52 + i * 0.496, 0.27 + s * 0.24, 0.8).box(MINT, 0.22 + i * 0.496, 0.15 + s * 0.24, 0.8, 0.36 + i * 0.496, 0.18 + s * 0.24, 0.82);
          for (let s = 0; s < 4; s++) { const y = 0.6 + s * 0.35; k.box("#dbe7ea", 0.02, y - 0.03, 0.1, p.w - 0.02, y, 0.62); goods(k, 31 + s, 0.06, p.w - 0.06, y, 0.22, 0.56, 0.3, s % 2 ? "boxes" : "mixed", PACKETS); }
          for (let x = 0; x <= p.w; x += 2.49) k.box("#cfdde2", x, 0, 0.02, x + 0.05, 2.0, 0.64);
        },
        "pharmacy-counter": (p) => {
          k.box(WHITE, 0.03, 0.08, 0.12, p.w - 0.03, 0.8, 0.9).box(NAVY, 0.06, 0, 0.16, p.w - 0.06, 0.08, 0.86).soft(ICE, -0.02, 0.8, 0.05, p.w + 0.02, 0.87, 0.98, 0.04).box(MINT, 0.03, 0.56, 0.9, p.w - 0.03, 0.72, 0.915);
          k.at(5, 0.9, () => cross(k, 0.22, MINT, 0.05), 0, 0.36); text(k, "PRESCRIPTIONS", 2.1, 0.64, 0.92, 0.11, WHITE); text(k, "ADVICE", 8, 0.64, 0.92, 0.11, WHITE);
          k.at(1.2, 0.4, () => till(k), Math.PI, 0.87); k.at(7.4, 0.5, () => computer(k), Math.PI, 0.87);
          for (let i = 0; i < 4; i++) k.soft(i % 2 ? WHITE : "#d7efe5", 2.7 + i * 0.3, 0.87, 0.4, 2.94 + i * 0.3, 1.16 + (i % 2) * 0.05, 0.56, 0.02).box(MINT, 2.77 + i * 0.3, 1.0, 0.56, 2.87 + i * 0.3, 1.03, 0.565);
          for (let i = 0; i < 3; i++) k.cyl("#e8923c", 4.4 + i * 0.2, 0.55, 0.87, 1.04, 0.065).cyl(WHITE, 4.4 + i * 0.2, 0.55, 1.04, 1.1, 0.072); k.cyl(WHITE, 6.2, 0.5, 0.87, 1.02, 0.1, 0.17).bar("#cfd6dd", [6.18, 0.95, 0.5], [6.34, 1.2, 0.46], 0.03);
          for (const [a, b] of [[0.3, 2.2], [6.6, 8.6]]) { k.box("#bfe3ea", a, 1.02, 0.86, b, 1.05, 0.9).box("#bfe3ea", a, 1.5, 0.86, b, 1.53, 0.9); for (const x of [a, b]) k.box("#bfe3ea", x, 0.87, 0.86, x + 0.03, 1.53, 0.9); }
        },
        consulting: (p) => {
          // The consulting room is a glass-fronted booth you look into.
          k.box("#8fb6cf", 0, 0, 0, p.w, 0.06, p.d).box(WHITE, 0, 0, p.d - 0.22, 3.7, 0.5, p.d - 0.1).box("#bfe0ea", 0, 1.8, p.d - 0.2, p.w, 1.9, p.d - 0.12).box(WHITE, 0, 0, 0, 0.12, 0.5, p.d - 0.1).box(WHITE, 5.0, 0, p.d - 0.22, p.w, 0.5, p.d - 0.1);
          for (const x of [0, 1.85, 3.7, 4.98, 5.9]) k.box("#8fb0bd", x, 0, p.d - 0.22, x + 0.08, 1.9, p.d - 0.12); k.box(NAVY, 3.78, 0, p.d - 0.19, 4.98, 1.78, p.d - 0.14).box(STEEL, 4.72, 0.8, p.d - 0.14, 4.84, 0.86, p.d - 0.1).box("#bfe3ea", 4.05, 1.0, p.d - 0.14, 4.6, 1.55, p.d - 0.13, { glow: true });
          k.soft(WHITE, 0.4, 0.4, 0.3, 2.5, 0.52, 1.1).soft(MINT, 0.4, 0.52, 0.3, 2.5, 0.62, 1.1).soft(WHITE, 0.42, 0.6, 0.36, 0.9, 0.72, 1.04).box(STEEL, 0.6, 0, 0.6, 0.7, 0.42, 0.8).box(STEEL, 2.2, 0, 0.6, 2.3, 0.42, 0.8);
          k.box(WOOD, 3.4, 0.54, 0.4, 5.4, 0.6, 1.2).box(INK, 3.5, 0, 0.5, 3.58, 0.54, 1.1).box(INK, 5.2, 0, 0.5, 5.28, 0.54, 1.1); k.at(4.4, 0.7, () => computer(k), 0, 0.6); k.at(3.9, 1.9, () => stool(k, MINT)); k.at(5, 1.8, () => stool(k, NAVY));
          poster(k, 1.4, 1.75, 0.01, 0.8, 0.7, WHITE, (m) => { for (let r = 0; r < 4; r++) text(m, ["E", "F P", "T O Z", "L P E D"][r], 0, 0.24 - r * 0.16, 0.006, 0.13 - r * 0.02, INK); }, MINT);
        },
        shelf: (p, i) => { shelfUnit(k, p.w, { h: 1.2, strip: i % 2 ? NAVY : MINT, seed: 60 + i * 13, stock: i % 2 ? "bottles" : "boxes", colours: i % 2 ? ["#f3b8c4", "#8fd0c8", "#f2cf6e", "#b7a6de", "#ffffff"] : PACKETS }); k.box(i % 2 ? NAVY : MINT, 0.6, 1.24, 0.46, p.w - 0.6, 1.5, 0.54); text(k, ["VITAMINS", "SKIN CARE", "COLD AND FLU", "HAIR"][i], p.w / 2, 1.37, 0.55, 0.13, WHITE); },
        beauty: (p) => { k.box(WHITE, 0.03, 0, 0.1, p.w - 0.03, 0.72, 0.9).soft("#f7c9d4", 0, 0.72, 0.06, p.w, 0.78, 0.95, 0.03); for (let i = 0; i < 16; i++) k.cyl(["#e0567c", "#f08a6a", "#a85a9c", "#d9a35c"][i % 4], 0.25 + (i % 8) * 0.26, 0.5 + Math.floor(i / 8) * 0.22, 0.78, 0.93, 0.03).cyl("#d8b56a", 0.25 + (i % 8) * 0.26, 0.5 + Math.floor(i / 8) * 0.22, 0.78, 0.86, 0.036); k.ring("#d8b56a", 3.1, 1.2, 0.3, 0.32, 0.035); k.at(3.1, 0.3, () => disc(k, "#d6eef5", 0, 1.2, 0.3)); k.cyl("#d8b56a", 3.1, 0.3, 0.78, 0.9, 0.03); },
        checkout: (p) => checkout(k, p.w, NAVY, "1"),
        waiting: (p) => k.at(1, 0, () => { for (let i = 0; i < p.d; i++) k.soft(i % 2 ? MINT : NAVY, i + 0.08, 0.34, 0.2, i + 0.92, 0.46, 0.8).soft(i % 2 ? MINT : NAVY, i + 0.08, 0.5, 0.08, i + 0.92, 0.98, 0.2); k.box(STEEL, 0.1, 0.28, 0.4, p.d - 0.1, 0.34, 0.5); for (const x of [0.3, p.d - 0.4]) k.box(STEEL, x, 0, 0.3, x + 0.08, 0.3, 0.7); }, -Math.PI / 2),
        scales: () => { k.soft(NAVY, 0.15, 0, 0.15, 0.85, 0.12, 0.85).box("#cfd6dd", 0.25, 0.12, 0.3, 0.75, 0.14, 0.8).cyl(STEEL, 0.5, 0.22, 0.12, 1.3, 0.04).soft(NAVY, 0.25, 1.2, 0.12, 0.75, 1.62, 0.28, 0.04).box("#c9ffe2", 0.32, 1.32, 0.28, 0.68, 1.52, 0.29, { glow: true }); text(k, "KG", 0.5, 1.42, 0.296, 0.12, NAVY); },
        baskets: () => baskets(k, NAVY), "tall-plant": () => k.at(0.5, 0.5, () => plant(k, WHITE, 1.25)),
        glasses: (p) => { k.box(WHITE, 0.03, 0, 0.2, p.w - 0.03, 0.5, 0.84).box("#dff0ee", 0.05, 0.5, 0.3, p.w - 0.05, 1.05, 0.4); for (let i = 0; i < 14; i++) { const x = 0.3 + (i % 7) * 0.52, y = 0.65 + Math.floor(i / 7) * 0.22; k.ring(["#23508f", "#8a5232", "#d8344c", INK][i % 4], x - 0.075, y, 0.42, 0.055, 0.012).ring(["#23508f", "#8a5232", "#d8344c", INK][i % 4], x + 0.075, y, 0.42, 0.055, 0.012); } },
      });
      wallSign(k, map.name.toUpperCase(), 7, 2.55, 1, { bg: NAVY, fg: "#ffffff", w: 5.4, h: 0.58 }, MINT); board(k, 18, 2.52, 1, 4.4, 0.42, { bg: MINT, fg: WHITE, title: "CONSULTATION ROOM", size: 0.17, frame: WHITE });
      // The cross pulses above the dispensary.
      k.moving(13.4, 2.1, 1.14, (m) => { cross(m, 0.62, WHITE, 0.03); m.at(0, 0.03, () => cross(m, 0.55, "#36d08c", 0.03)); m.at(0, 0.06, () => cross(m, 0.34, "#a8ffd6", 0.02)); }, (o, t) => { o.scale.setScalar(1 + Math.max(0, Math.sin(t * 2.4)) * 0.1); });
      k.box("#3b4452", 9.6, 0.011, 13.1, 12.4, 0.02, 14.95); text(k, "PLEASE QUEUE HERE", 6, 0.022, 5.4, 0.26, NAVY, { flat: true }); text(k, "WELCOME", 11, 0.022, 13.95, 0.38, "#a8ffd6", { flat: true });
      wallClock(k, 1.5, 2.5, 1, NAVY);
    },
  };
}

/** The council chamber with its mayor's bench, and the civic library alongside. */
function townHall(map: WorldMap): RoomDesign {
  const CLARET = "#7d2b35", OAK = "#8a5a35", DARK = "#5b3823", STONE = "#efe4cd", GOLD = "#d9ac4f", GREEN = "#2f5d4c";
  const flag = (k: RoomKit, draw: (m: RoomKit) => void, colour: string) => { k.cyl(GOLD, 0.5, 0.5, 0, 0.06, 0.2, 0.14).cyl(DARK, 0.5, 0.5, 0.06, 2.3, 0.03).ball(GOLD, 0.5, 2.36, 0.5, 0.07); k.moving(0.52, 1.35, 0.56, (m) => { for (let i = 0; i < 5; i++) m.box(i % 2 ? colour : new THREE.Color(colour).offsetHSL(0, 0, 0.06).getStyle(), i * 0.13, -0.4 - i * 0.05, (i % 2) * 0.05, i * 0.13 + 0.14, 0.85 - i * 0.05, (i % 2) * 0.05 + 0.03); m.at(0.32, 0.1, () => draw(m), 0, 0.15); }, (o, t) => { o.rotation.y = 0.1 + Math.sin(t * 1.3) * 0.14; }); };
  return {
    floor: (x, z) => (x < 13 && z < 5 && x > 0 ? (z % 2 ? "#96663d" : "#8c5e38") : (x + z) % 2 ? "#f0e6d2" : "#c9bda6"),
    wall: STONE, skirting: DARK, dado: { colour: OAK, height: 1.25, rail: GOLD },
    furnish(k) {
      k.rug("#7d2b35", 4.95, 4.2, 7.05, 14.95).rug(GOLD, 5.05, 4.2, 5.12, 14.95, 0.024).rug(GOLD, 6.88, 4.2, 6.95, 14.95, 0.024).rug(CLARET, 7, 12.95, 12.6, 14.95).rug("#2f5d4c", 16.3, 3.2, 20.7, 6.8).rug("#4f8069", 16.5, 3.4, 20.5, 6.6, 0.024);
      k.box(DARK, 3, 0.011, 1, 9, 0.1, 4.05).box(CLARET, 3.15, 0.1, 1, 8.85, 0.115, 3.9); // The dais.
      dress(k, map, {
        flag: (p, i) => flag(k, (m) => { if (i) { m.ring(GOLD, 0, 0, 0, 0.17, 0.03); m.ball(GOLD, 0, 0, 0.02, 0.08); } else { m.box(WHITE, -0.3, -0.04, 0, 0.3, 0.04, 0.012).box(WHITE, -0.04, -0.4, 0, 0.04, 0.5, 0.012); } }, i ? GREEN : "#2b4f9c"),
        "mayor-chair": () => { k.soft(CLARET, 0.6, 0.5, 0.2, 1.4, 0.64, 0.9).box(DARK, 0.52, 0.1, 0.12, 1.48, 0.5, 0.9).box(DARK, 0.5, 0.5, 0.04, 1.5, 1.85, 0.16).soft(CLARET, 0.6, 0.64, 0.16, 1.4, 1.7, 0.24).ball(GOLD, 0.52, 1.92, 0.1, 0.09).ball(GOLD, 1.48, 1.92, 0.1, 0.09).ball(GOLD, 1, 1.94, 0.1, 0.13); for (const x of [0.48, 1.36]) k.box(DARK, x, 0.6, 0.16, x + 0.16, 0.84, 0.9); },
        "hall-desk": (p) => {
          k.box(OAK, 0.05, 0.1, 0.1, p.w - 0.05, 0.92, 0.9).soft(DARK, -0.03, 0.92, 0.04, p.w + 0.03, 1.0, 0.98, 0.03); for (let i = 0; i < 4; i++) k.box("#a87246", 0.2 + i * 0.93, 0.22, 0.9, 1.0 + i * 0.93, 0.8, 0.92).box(OAK, 0.28 + i * 0.93, 0.3, 0.92, 0.92 + i * 0.93, 0.72, 0.925);
          k.cyl(GOLD, 2, 0.93, 0.32, 0.36, 0.01); k.at(2, 0.93, () => { disc(k, GOLD, 0, 0.52, 0.22, 0.004, 18); disc(k, CLARET, 0, 0.52, 0.17, 0.008, 18); disc(k, GOLD, 0, 0.52, 0.08, 0.012, 6); });
          k.cyl(DARK, 1.0, 0.5, 1.0, 1.05, 0.12).bar(OAK, [0.8, 1.1, 0.6], [1.06, 1.16, 0.44], 0.035).box(DARK, 0.96, 1.08, 0.36, 1.16, 1.24, 0.5); k.box(WHITE, 2.5, 1.0, 0.35, 2.85, 1.02, 0.75).box(WHITE, 2.9, 1.0, 0.35, 3.2, 1.03, 0.7); for (const x of [1.7, 2.2]) k.bar(INK, [x, 1.0, 0.35], [x, 1.3, 0.25], 0.012).ball(INK, x, 1.32, 0.25, 0.035);
          k.box(GOLD, 1.65, 1.0, 0.78, 2.35, 1.14, 0.82); text(k, "MAYOR", 2, 1.07, 0.826, 0.09, DARK);
        },
        "council-desk": (p, i) => {
          k.box(OAK, 0.05, 0, 0.12, p.w - 0.05, 0.62, 0.3).soft("#a87246", 0, 0.62, 0.06, p.w, 0.69, 0.82, 0.03).box(OAK, 0.05, 0, 0.2, 0.15, 0.62, 0.8).box(OAK, p.w - 0.15, 0, 0.2, p.w - 0.05, 0.62, 0.8);
          for (let s = 0; s < 3; s++) { const x = 0.75 + s * 1.25; k.box(WHITE, x - 0.16, 0.69, 0.4, x + 0.1, 0.7, 0.7).bar(INK, [x + 0.25, 0.69, 0.3], [x + 0.22, 0.95, 0.42], 0.01).ball((s + i) % 3 ? INK : "#ff5a4d", x + 0.22, 0.97, 0.42, 0.03); k.soft(GREEN, x - 0.3, 0.38, 1.1, x + 0.3, 0.5, 1.7).soft(GREEN, x - 0.3, 0.5, 1.6, x + 0.3, 1.02, 1.76).box(DARK, x - 0.05, 0, 1.3, x + 0.05, 0.38, 1.5); }
        },
        rope: (p) => { for (let i = 0; i < 3; i++) { const x = 0.3 + i * 1.7; k.cyl(GOLD, x, 0.5, 0, 0.04, 0.18).cyl(GOLD, x, 0.5, 0.04, 0.86, 0.03).ball(GOLD, x, 0.9, 0.5, 0.06); if (i) for (let j = 0; j < 6; j++) { const a = j / 6, b = (j + 1) / 6, sag = (u: number) => 0.8 - Math.sin(u * Math.PI) * 0.2; k.bar(CLARET, [x - 1.7 + a * 1.7, sag(a), 0.5], [x - 1.7 + b * 1.7, sag(b), 0.5], 0.035); } } void p; },
        ballot: () => { k.box(INK, 0.14, 0, 0.14, 0.86, 0.7, 0.86).box("#3b4452", 0.12, 0.7, 0.12, 0.88, 0.75, 0.88).box("#0f1319", 0.32, 0.75, 0.46, 0.68, 0.756, 0.52).box(WHITE, 0.36, 0.74, 0.475, 0.62, 0.92, 0.49).box(WHITE, 0.22, 0.24, 0.86, 0.78, 0.5, 0.87); text(k, "VOTE", 0.5, 0.37, 0.875, 0.14, CLARET); },
        bookcase: (p) => { for (let x = 0; x < p.w; x += p.w > 3 ? 2.5 : 1.5) k.at(x, 0, () => bookcase(k, p.w > 3 ? 2.5 : 1.5, OAK, p.x < 14 ? 2.1 : 1.55)); },
        "study-table": (p) => { k.soft(OAK, 0.05, 0.56, 0.4, p.w - 0.05, 0.64, 1.6, 0.05); for (const x of [0.2, p.w - 0.32]) k.box(DARK, x, 0, 0.6, x + 0.12, 0.56, 1.4); for (let i = 0; i < 3; i++) { k.at(0.5 + i, 0.16, () => stool(k, CLARET, 0.4)); k.at(0.5 + i, 1.84, () => stool(k, CLARET, 0.4)); k.box(WHITE, 0.3 + i, 0.64, 1.0, 0.5 + i, 0.66, 1.3).box("#f3ead4", 0.51 + i, 0.64, 1.0, 0.71 + i, 0.66, 1.3); } for (const x of [0.9, 2.1]) k.cyl(GOLD, x, 0.75, 0.64, 0.92, 0.02).cyl("#3f8a63", x, 0.75, 0.88, 1.02, 0.18, 0.09, { glow: true }); k.box(CLARET, 1.35, 0.64, 0.6, 1.65, 0.76, 0.85).box("#4b7fa8", 1.37, 0.76, 0.62, 1.63, 0.84, 0.83); },
        globe: () => { k.cyl(DARK, 0.5, 0.5, 0, 0.06, 0.26, 0.2).cyl(DARK, 0.5, 0.5, 0.06, 0.45, 0.04); k.ring(GOLD, 0.5, 0.78, 0.5, 0.35, 0.02); k.moving(0.5, 0.78, 0.5, (m) => { m.ball("#4f9fd0", 0, 0, 0, 0.31); for (let i = 0; i < 9; i++) { const a = i * 2.2, b = ((i * 7) % 5 - 2) * 0.3; m.ball("#6fae5c", Math.cos(a) * Math.cos(b) * 0.24, Math.sin(b) * 0.27, Math.sin(a) * Math.cos(b) * 0.24, 0.1); } }, spin(0.5)); },
        "model-town": (p) => { k.box(DARK, 0.06, 0, 0.1, p.w - 0.06, 0.56, 1.9).box("#7fb069", 0.04, 0.56, 0.06, p.w - 0.04, 0.62, 1.94).box("#6bb3dc", 0.04, 0.62, 0.8, p.w - 0.04, 0.63, 1.12).box("#d9d2c3", 1.35, 0.62, 0.06, 1.55, 0.64, 1.94); for (let i = 0; i < 16; i++) { const x = 0.25 + (i % 8) * 0.34 + (i % 8 > 2 ? 0.16 : 0), z = i < 8 ? 0.4 : 1.5, h = 0.12 + k.chance(i, 3) * 0.3; if (x < p.w - 0.2) k.box(["#f3ead4", "#c97b5a", "#d9ac4f", "#8fb0c4"][i % 4], x - 0.1, 0.62, z - 0.1, x + 0.1, 0.62 + h, z + 0.1).cyl("#8a3f35", x, z, 0.62 + h, 0.72 + h, 0.14, 0.01, undefined, 4); } text(k, "OUR TOWN PLAN", p.w / 2, 0.34, 1.905, 0.17, GOLD); },
        "tall-plant": () => k.at(0.5, 0.5, () => plant(k, "#c9a35a", 1.3)),
      });
      // The borough shield over the mayor, portraits, arched panels and the name.
      wallSign(k, map.name.toUpperCase(), 6, 2.72, 1, { bg: CLARET, fg: "#ffe7ae", w: 3.6, h: 0.44 }, GOLD);
      for (const [x, colour] of [[2, "#4b6f8f"], [10, "#6b7f5a"], [12.6, "#8f6a7a"]] as const) poster(k, x, 2.5, 1, 0.7, 0.8, "#d8c7a4", (m) => { disc(m, "#8a5a3c", 0, 0.1, 0.13); strip(m, colour, -0.22, -0.4, 0.22, -0.05); }, GOLD);
      text(k, "CIVIC LIBRARY", 17.6, 1.86, 1.02, 0.13, DARK); for (const x of [14.4, 16.6, 18.8]) upperWindow(k, x, x + 1.8, 2.0, 2.84, OAK);
      wallClock(k, 8.5, 2.35, 1, GOLD);
    },
  };
}

/** The big store where shelf stackers train: every department in one hall. */
function supermarket(map: WorldMap): RoomDesign {
  const BLUE = "#2465b0", RED = "#e0483c", SUN = "#ffcf4a", LEAF = "#3f8a4e", PALE = "#f3f7f9";
  const AISLES: [string, string][] = [["1", "CEREAL"], ["2", "BISCUITS"], ["3", "TINS"], ["4", "PASTA"], ["5", "SNACKS"], ["6", "HOUSEHOLD"], ["7", "TEA"], ["8", "BABY"], ["9", "PETS"]];
  return {
    floor: (x, z) => (x < 8 && z < 5 ? ((x + z) % 2 ? "#aab1b8" : "#9fa7af") : x < 8 && z < 16 ? ((x + z) % 2 ? "#d3ebc8" : "#c3e0b6") : x > 21 && z < 5 ? ((x + z) % 2 ? "#ecd0a4" : "#e2c08d") : z > 22 && x > 11 && x < 18 ? "#454c57" : (x + z) % 2 ? "#f4f7f8" : "#e2e9ed"),
    wall: PALE, skirting: "#17457d", dado: { colour: "#d5e2ea", height: 0.8, rail: BLUE },
    furnish(k) {
      // Delivery bay: shutter, pallets and roll cages.
      k.box("#6d7681", 3, 0, 1, 6, 2.2, 1.06); for (let i = 0; i < 9; i++) k.box("#c5ced6", 3.12, 0.05 + i * 0.235, 1.06, 5.88, 0.25 + i * 0.235, 1.09); for (let i = 0; i < 8; i++) k.box(i % 2 ? INK : SUN, 3 + i * 0.375, 0.011, 1.12, 3.375 + i * 0.375, 0.02, 1.3);
      for (const r of k.runs("B")) k.at(r.x, r.z, () => {
        if (r.d > 2) for (let i = 0; i < 2; i++) k.at(0.15, 0.1 + i * 1.5, () => { for (let s = 0; s < 3; s++) k.box("#b98a55", 0, 0.02, s * 0.5, 1.6, 0.12, s * 0.5 + 0.18); k.box("#c99a62", 0, 0.12, 0, 1.6, 0.16, 1.2); for (let y = 0; y < 3 - i; y++) for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) k.box((a + b + y) % 3 ? "#d0a066" : "#c08e55", 0.05 + a * 0.51, 0.17 + y * 0.36, 0.05 + b * 0.55, 0.53 + a * 0.51, 0.51 + y * 0.36, 0.57 + b * 0.55).box("#efe0c0", 0.22 + a * 0.51, 0.505 + y * 0.36, 0.05 + b * 0.55, 0.32 + a * 0.51, 0.514 + y * 0.36, 0.57 + b * 0.55); });
        else for (let i = 0; i < 2; i++) k.at(i + 0.08, 0.2, () => { k.box(STEEL, 0, 0.1, 0, 0.84, 0.15, 1.5); for (const x of [0.02, 0.8]) { for (let j = 0; j < 7; j++) k.box(STEEL, x, 0.12, 0.02 + j * 0.24, x + 0.025, 1.45, 0.045 + j * 0.24); k.box(STEEL, x, 1.42, 0, x + 0.03, 1.46, 1.5).box(STEEL, x, 0.75, 0, x + 0.03, 0.78, 1.5); } for (let s = 0; s < 3; s++) goods(k, 80 + s + i * 4, 0.06, 0.78, 0.15 + s * 0.42, 0.2, 1.35, 0.4, "boxes"); for (const x of [0.08, 0.76]) for (const z of [0.1, 1.4]) k.cyl(INK, x, z, 0, 0.1, 0.05); });
      });
      k.runs("F").forEach((r, i) => k.at(r.x, r.z, () => {
        if (!i) { fridge(k, 6, "#e9eff3", { seed: 21, stock: "boxes", colours: ["#ffffff", "#5fa8d8", "#58b07a", "#e0483c", "#ffe9b0"], h: 2.0 }); k.at(6, 0, () => fridge(k, 6, "#e9eff3", { seed: 33, stock: "mixed", h: 2.0 })); return; }
        // Back-to-back freezers down the chilled aisle.
        freezerChest(k, 5.5, 1, "#e9eff3", "#3f9fd0", 5); k.at(5.5, 0, () => freezerChest(k, 5.5, 1, "#e9eff3", "#3f9fd0", 8));
      }));
      for (const r of k.runs("O")) k.at(r.x, r.z, () => bakeryCounter(k, r.w, "#b5602c"));
      for (const r of k.runs("o")) k.at(r.x, r.z, () => { k.box("#a9713f", 0.04, 0, 0.1, r.w - 0.04, 0.56, 0.9).box("#fff0d2", 0.02, 0.56, 0.06, r.w - 0.02, 0.62, 0.94); for (let i = 0; i < 9; i++) k.at(0.35 + i * 0.41, 0.5, () => { if (i % 3 === 0) { plate(k); k.at(0, 0, () => croissant(k), 0.4, 0.02); } else if (i % 3 === 1) k.soft("#c07c38", -0.12, 0, -0.26, 0.12, 0.18, 0.26, 0.08); else k.ball("#e2a653", 0, 0.09, 0, 0.15, 0.75); }, 0, 0.62); });
      k.runs("t").forEach((r, i) => k.at(r.x, r.z, () => stall(k, r.w, r.d, i * 3)));
      k.runs("b").forEach((r, i) => k.at(r.x, r.z, () => shelfUnit(k, r.w, { h: 1.35, seed: 100 + i * 17, strip: [SUN, RED, LEAF, "#8f67b8"][i % 4], stock: (["boxes", "boxes", "tins", "mixed", "bags", "bottles", "boxes", "boxes", "bags"] as const)[i] })));
      k.runs("b").forEach((r, i) => { if (AISLES[i]) aisleSign(k, r.x + r.w / 2, 1.38, r.z + 0.5, ...AISLES[i], i % 2 ? RED : BLUE); });
      k.runs("r").forEach((r, i) => k.at(r.x, r.z, () => checkout(k, r.w, BLUE, String(i + 1), { load: i < 2 })));
      for (const r of k.runs("d")) k.at(r.x + 1, r.z, () => { for (let i = 0; i < r.d; i++) k.at(0, i, () => selfCheckout(k, SUN), -Math.PI / 2); });
      for (const r of k.runs("A")) k.at(r.x, r.z, () => { k.box(RED, 0.03, 0.06, 0.12, r.w - 0.03, 0.76, 0.9).soft(WHITE, -0.02, 0.76, 0.06, r.w + 0.02, 0.83, 0.98, 0.04); text(k, "HAPPY TO HELP", r.w / 2, 0.46, 0.91, 0.24, WHITE); k.at(0.8, 0.4, () => computer(k), Math.PI, 0.83); k.at(3.2, 0.5, () => till(k), Math.PI, 0.83); k.cyl(SUN, 2, 0.6, 0.83, 0.86, 0.09).ball(SUN, 2, 0.87, 0.6, 0.06, 0.8); });
      k.runs("L").forEach((r, i) => k.at(r.x, r.z, () => { if (r.w === 6) trolleyRow(k, r.w, BLUE); else if (r.w === 1) flowers(k); else for (let j = 0; j < 3; j++) k.at(j, 0, () => (j === 1 ? baskets(k, RED) : flowers(k))); void i; }));
      for (const r of k.runs("k")) k.at(r.x, r.z, () => { for (let y = 0; y < 4; y++) for (let i = 0; i < 6 - y; i++) k.cyl(i % 2 ? RED : "#f3f0e4", 0.36 + y * 0.13 + i * 0.26, 0.5, y * 0.27, y * 0.27 + 0.25, 0.125).cyl("#dfe4ea", 0.36 + y * 0.13 + i * 0.26, 0.5, y * 0.27 + 0.25, y * 0.27 + 0.265, 0.115); k.box(SUN, 0.5, 1.12, 0.46, 1.5, 1.5, 0.52); text(k, "2 FOR £1", 1, 1.31, 0.525, 0.17, RED); });
      for (const r of k.runs("p")) k.at(r.x + 0.5, r.z + 0.5, () => plant(k, BLUE, 1.2));
      board(k, 4.5, 2.6, 1, 2.8, 0.42, { bg: "#59636e", fg: SUN, title: "DELIVERIES", size: 0.18, frame: INK }); board(k, 11.4, 2.55, 1, 4.4, 0.5, { bg: "#3f9fd0", fg: WHITE, title: "MILK AND CHILLED", size: 0.2, frame: WHITE }); board(k, 25.4, 2.55, 1, 5, 0.5, { bg: "#b5602c", fg: "#fff0d2", title: "BAKED THIS MORNING", size: 0.2, frame: WHITE });
      wallSign(k, map.name.toUpperCase(), 17.3, 2.55, 1, { bg: BLUE, fg: "#ffffff", w: 5.8, h: 0.56 }, SUN);
      text(k, "FRESH FRUIT AND VEG", 4.4, 0.022, 15.3, 0.27, LEAF, { flat: true }); text(k, "TILLS", 21.7, 0.022, 19.4, 0.4, BLUE, { flat: true }); text(k, "WELCOME", 15, 0.022, 23.4, 0.5, SUN, { flat: true });
      k.rug(SUN, 21.6, 1.2, 21.7, 4.9);
      k.moving(11.5, 2.95, 12.4, (m) => { m.bar(INK, [0, 0, 0], [0, -0.3, 0], 0.012); m.box(RED, -1.3, -0.85, -0.02, 1.3, -0.3, 0.02); text(m, "HALF PRICE", 0, -0.58, 0.025, 0.24, SUN, { glow: true }); }, sway(0.07, 1.4));
      k.moving(18, 2.95, 12.4, (m) => { m.bar(INK, [0, 0, 0], [0, -0.3, 0], 0.012); m.box(LEAF, -1.3, -0.85, -0.02, 1.3, -0.3, 0.02); text(m, "FROZEN VEG", 0, -0.58, 0.025, 0.22, WHITE, { glow: true }); }, sway(0.07, 1.2));
      wallClock(k, 21.3, 2.5, 1);
    },
  };
}

export const SHOPS: Record<string, (map: WorldMap) => RoomDesign> = { "venue-tescow": corner, "venue-bootz": pharmacy, "venue-town-hall": townHall, supermarket };
