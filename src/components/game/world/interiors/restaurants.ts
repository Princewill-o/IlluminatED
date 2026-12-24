import type { RoomDesign, RoomKit } from "./kit";
import {
  armchair, board, booth, burger, cake, croissant, cup, type Dining, diningChair, disc, drumstick, festoon, flames, fries, from, mug, pizza, plate, poster, steam, strip, tableForFour, text, till, tray, upperWindow, windowBar,
} from "./leisure-props";
import { bookcase, PALETTE, pendant, plant, wallClock, wallSign } from "./props";

import { venueFurniture } from "@/game/core/venues";
import type { WorldMap } from "@/game/core/world";

/** The three walk-in restaurants and the coffee house: one plan each, drawn piece by piece from venues.ts. */
const { INK, STEEL, WHITE } = PALETTE;
type Piece = ReturnType<typeof venueFurniture>[number];
type Pieces = Record<string, (p: Piece, index: number) => void>;
/** Draws each piece at its corner; index counts pieces of the same kind. */
export function dress(k: RoomKit, map: WorldMap, pieces: Pieces) {
  const seen: Record<string, number> = {};
  for (const p of venueFurniture(map.id)) { const draw = pieces[p.model]; if (draw) k.at(p.x, p.y, () => draw(p, seen[p.model] = (seen[p.model] ?? -1) + 1)); }
}

interface Diner {
  wall: string; dado: string; rail: string; skirting: string; floor: RoomDesign["floor"]; dining: Dining; bar: [string, string, string];
  counter: { front: string; top: string; stripe: string }; menus: { title: string; lines: [string, string][] }[]; menu: [string, string]; sign: [string, string]; pot: string;
  /** Kitchen, kiosk and anything special; the shared pieces are drawn for you. */
  pieces: (k: RoomKit) => Pieces; extra: (k: RoomKit) => void;
}
const hood = (k: RoomKit, w: number, colour = "#c5ccd4") => { k.box(colour, 0.05, 1.34, 0.02, w - 0.05, 1.44, 0.95).box(colour, 0.3, 1.44, 0.02, w - 0.3, 1.62, 0.6).box("#fff0c2", 0.3, 1.325, 0.3, w - 0.3, 1.34, 0.7, { glow: true }); };
const range = (k: RoomKit, w: number) => { k.box("#c9d0d8", 0.03, 0.08, 0.05, w - 0.03, 0.8, 0.9).box(INK, 0.06, 0, 0.1, w - 0.06, 0.08, 0.84).box("#e3e8ed", 0.02, 0.8, 0.04, w - 0.02, 0.84, 0.93); for (let x = 0.12; x < w - 0.3; x += 0.62) k.box("#aab3bd", x, 0.16, 0.9, x + 0.5, 0.7, 0.91).bar(INK, [x + 0.08, 0.62, 0.93], [x + 0.42, 0.62, 0.93], 0.014); };

function diner(map: WorldMap, d: Diner): RoomDesign {
  return {
    floor: d.floor, wall: d.wall, skirting: d.skirting, dado: { colour: d.dado, height: 0.95, rail: d.rail },
    furnish(k) {
      dress(k, map, {
        counter: (p) => {
          k.box(d.counter.front, 0.03, 0.08, 0.12, p.w - 0.03, 0.8, 0.9).box(INK, 0.06, 0, 0.16, p.w - 0.06, 0.08, 0.86).soft(d.counter.top, -0.02, 0.8, 0.05, p.w + 0.02, 0.87, 0.99, 0.04);
          for (let x = 0.12; x < p.w - 0.2; x += 0.4) k.box(d.counter.stripe, x, 0.18, 0.9, x + 0.2, 0.7, 0.915);
          for (const x of [0.7, 2.7, 4.7]) { k.at(x, 0.36, () => till(k), Math.PI, 0.87); k.box("#23272e", x + 0.34, 0.87, 0.5, x + 0.9, 0.885, 0.9); }
        },
        drinks: (p) => {
          k.box("#c9d0d8", 0.03, 0.05, 0.12, p.w - 0.03, 0.8, 0.9).box(d.counter.top, 0, 0.8, 0.08, p.w, 0.86, 0.96).soft(INK, 0.12, 0.86, 0.14, p.w - 0.5, 1.55, 0.6, 0.05).box("#e8f6ff", 0.2, 1.22, 0.6, p.w - 0.58, 1.48, 0.61, { glow: true });
          for (let i = 0; i < 4; i++) { const x = 0.3 + i * 0.32; k.box(["#d6343f", "#f2a13b", "#58a65c", "#3f86c6"][i], x - 0.08, 1.27, 0.61, x + 0.08, 1.43, 0.618, { glow: true }).cyl(STEEL, x, 0.64, 1.08, 1.2, 0.02); }
          k.box("#59626e", 0.18, 0.86, 0.6, p.w - 0.56, 0.885, 0.84); k.at(0.62, 0.7, () => cup(k, d.sign[0]), 0, 0.885);
          for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) k.cyl(j % 2 ? WHITE : d.sign[0], p.w - 0.34 + (i % 2) * 0.16, 0.3 + i * 0.18, 0.86 + j * 0.07, 0.94 + j * 0.07, 0.055, 0.065);
        },
        table: (p) => tableForFour(k, { ...d.dining, lay: (kit, i) => d.dining.lay?.(kit, i + p.x + p.y) }, map.id === "venue-pizzazz"),
        booth: (p) => booth(k, { ...d.dining, lay: (kit, i) => d.dining.lay?.(kit, i + p.y) }),
        "window-bar": (p) => { windowBar(k, p.w, ...d.bar); k.at(0.7, 1.45, () => plate(k), 0, 0.9); k.at(2.4, 1.45, () => cup(k, d.sign[0], 1.1), 0, 0.9); k.box(INK, p.w - 0.7, 0.9, 1.35, p.w - 0.48, 1.05, 1.55); },
        "tall-plant": () => k.at(0.5, 0.5, () => plant(k, d.pot, 1.3)),
        ...d.pieces(k),
      });
      // Menu boards above the kitchen, windows for the floor above, and the name over the lot.
      d.menus.forEach((m, i) => board(k, 2.9 + i * 2.28, 2.0, 1, 2.1, 0.76, { bg: d.menu[0], fg: WHITE, head: d.menu[1], title: m.title, lines: m.lines, size: 0.12, frame: d.rail }));
      wallSign(k, map.name.toUpperCase(), 6.3, 2.72, 1, { bg: d.sign[0], fg: d.sign[1], w: 5.6, h: 0.42 }, d.rail);
      for (const x of [14.4, 16.6, 18.8]) upperWindow(k, x, x + 1.8);
      k.rug("#34353b", 9.1, 13.1, 12.9, 14.95); text(k, "WELCOME", 11, 0.022, 13.9, 0.42, d.sign[1], { flat: true });
      d.extra(k);
    },
  };
}

const checks = (a: string, b: string) => (x: number, z: number) => ((x + z) % 2 ? a : b);
const STEEL_FLOOR = checks("#c4c9cd", "#b5bbc0");
const zoned = (kitchen: (x: number, z: number) => string, queue: (x: number, z: number) => string, room: (x: number, z: number) => string): RoomDesign["floor"] => (x, z) => x < 14 && z < 3 ? kitchen(x, z) : x < 14 && z < 6 ? queue(x, z) : room(x, z);

function fryers(k: RoomKit, w: number, basket: (k: RoomKit) => void) {
  range(k, w); hood(k, w);
  for (let i = 0; i < 3; i++) {
    const x = 0.2 + i * 0.95;
    k.box("#2d333b", x, 0.84, 0.24, x + 0.7, 0.87, 0.86).box("#e8a93a", x + 0.05, 0.87, 0.28, x + 0.65, 0.875, 0.82, { glow: true });
    if (i !== 1) { k.at(x + 0.35, 0.52, () => { k.box("#8b949e", -0.2, 0, -0.2, 0.2, 0.05, 0.2).bar(INK, [0, 0.1, 0.2], [0, 0.22, 0.44], 0.018); basket(k); }, 0, 0.9); continue; }
    // One basket keeps dipping.
    k.moving(x + 0.35, 0.95, 0.52, (m) => { m.box("#8b949e", -0.2, 0, -0.2, 0.2, 0.05, 0.2).bar(INK, [0, 0.1, 0.2], [0, 0.24, 0.44], 0.018); basket(m); }, from((o, home, t) => { o.position.y = home.y + Math.max(0, Math.sin(t * 0.9)) * 0.22; }));
  }
}
function kiosk(k: RoomKit, colour: string, picture: (k: RoomKit) => void) {
  k.at(0.5, 0.5, () => {
    k.box(INK, -0.3, 0, -0.16, 0.3, 0.05, 0.2).soft(colour, -0.24, 0.05, -0.1, 0.24, 1.5, 0.08, 0.04).box("#fff8ea", -0.2, 0.66, 0.08, 0.2, 1.42, 0.092, { glow: true });
    k.at(0, 0.1, () => picture(k), 0, 1.16); k.box("#58a65c", -0.15, 0.72, 0.092, 0.15, 0.82, 0.1, { glow: true }); text(k, "ORDER", 0, 0.77, 0.102, 0.06, WHITE, { glow: true }); k.soft(INK, -0.08, 0.46, 0.08, 0.08, 0.6, 0.14, 0.02);
  }, Math.PI / 2);
}

function bigBun(map: WorldMap): RoomDesign {
  const TOMATO = "#d8452f", TEAL = "#2f8f8a", CREAM = "#fbf1de", BUTTER = "#ffd27a";
  const meal = (k: RoomKit, i: number) => { if (i % 3 === 2) return; k.at(0, 0, () => tray(k, TEAL, () => (i % 2 ? burger(k, 0.85) : fries(k, TOMATO, 0.9)), i % 2 ? TOMATO : BUTTER), i % 2 ? 0.2 : -0.15); };
  return diner(map, {
    wall: CREAM, dado: TEAL, rail: BUTTER, skirting: "#1f5f5c", pot: TOMATO, sign: [TOMATO, "#fff3da"], menu: ["#243b41", BUTTER], bar: ["#e7b577", TEAL, TOMATO],
    floor: zoned(STEEL_FLOOR, checks(CREAM, "#ec8a72"), checks("#f1d9b3", "#e8cc9f")),
    dining: { seat: TOMATO, back: TEAL, top: "#fff6e6", edge: BUTTER, lay: meal }, counter: { front: TOMATO, top: "#fff6e6", stripe: CREAM },
    menus: [
      { title: "BURGERS", lines: [["BIG BUN", "4.50"], ["DOUBLE", "5.75"]] }, { title: "VEGGIE", lines: [["BEAN BUN", "4.20"], ["HALLOUMI", "4.90"]] },
      { title: "SIDES", lines: [["FRIES", "1.80"], ["RINGS", "2.20"]] }, { title: "SHAKES", lines: [["BERRY", "2.90"], ["COCOA", "2.90"]] },
    ],
    pieces: (k) => ({
      fryers: (p) => fryers(k, p.w, (m) => { for (let i = 0; i < 12; i++) m.box("#ffd257", -0.16 + (i % 4) * 0.09, 0.05, -0.15 + Math.floor(i / 4) * 0.11, -0.1 + (i % 4) * 0.09, 0.1 + (i % 3) * 0.02, -0.07 + Math.floor(i / 4) * 0.11); }),
      grill: (p) => {
        range(k, p.w); hood(k, p.w); k.box("#2d333b", 0.15, 0.84, 0.16, 2.5, 0.88, 0.86);
        for (let i = 0; i < 10; i++) { const x = 0.38 + (i % 5) * 0.44, z = 0.34 + Math.floor(i / 5) * 0.34; k.cyl(i % 4 ? "#7a4327" : "#c95f47", x, z, 0.88, 0.925, 0.13); if (i % 3 === 0) k.box("#ffc93c", x - 0.1, 0.925, z - 0.1, x + 0.1, 0.94, z + 0.1); }
        for (let i = 0; i < 5; i++) k.cyl("#e3a758", 2.85 + (i % 3) * 0.32, 0.34 + Math.floor(i / 3) * 0.34, 0.84, 0.94, 0.13, 0.09);
        steam(k, 0.9, 0.98, 0.4, 1.3); steam(k, 1.9, 0.98, 0.5, 1.3);
      },
      pass: (p) => { range(k, p.w); k.box("#c5ccd4", 0.1, 1.24, 0.1, p.w - 0.1, 1.29, 0.8).box("#ff9a4a", 0.2, 1.22, 0.2, p.w - 0.2, 1.24, 0.6, { glow: true }); for (const x of [0.14, p.w - 0.2]) k.box("#aab3bd", x, 0.84, 0.1, x + 0.06, 1.24, 0.16); for (let i = 0; i < 6; i++) k.at(0.4 + i * 0.44, 0.5, () => (i % 2 ? fries(k, TOMATO) : burger(k, 1.05)), 0, 0.84); for (let i = 0; i < 4; i++) k.soft("#f0dcb4", 0.3 + i * 0.6, 1.29, 0.2, 0.7 + i * 0.6, 1.55, 0.5, 0.02); },
      "order-kiosk": () => kiosk(k, TOMATO, (m) => m.at(0, 0, () => { disc(m, "#e3a758", 0, 0.08, 0.13); strip(m, "#58a65c", -0.15, 0.0, 0.15, 0.04, 0.006); strip(m, "#6e3f26", -0.14, -0.05, 0.14, 0.005, 0.007); strip(m, "#e3a758", -0.13, -0.11, 0.13, -0.05, 0.006); })),
    }),
    extra(k) {
      // Three finished orders wait on the counter, and the big bun turns on its stand beside it.
      k.at(6.6, 3.55, () => tray(k, TEAL, () => burger(k)), 0, 0.87); k.at(7.4, 3.55, () => tray(k, TEAL, () => fries(k, TOMATO), BUTTER), 0, 0.87); k.at(9.4, 3.5, () => { k.soft("#f0dcb4", -0.17, 0, -0.12, 0.17, 0.4, 0.12, 0.02); disc(k, TOMATO, 0, 0.2, 0.09, 0.125); }, 0, 0.87);
      k.cyl(TEAL, 12.95, 1.75, 0, 0.9, 0.52, 0.44).cyl(BUTTER, 12.95, 1.75, 0.9, 0.98, 0.5, 0.5).box(TEAL, 12.1, 0, 3.4, 13.9, 0.72, 3.6).box("#fff6e6", 12.05, 0.72, 3.32, 13.95, 0.78, 3.68);
      k.moving(12.95, 1.02, 1.75, (m) => burger(m, 3.7), from((o, home, t) => { o.rotation.y = t * 0.6; o.position.y = home.y + Math.sin(t * 1.4) * 0.04; }));
    },
  });
}

function cluck(map: WorldMap): RoomDesign {
  const MUSTARD = "#f0b03a", BARN = "#9c4a33", OAK = "#a8713f", GREEN = "#3f6b4f", STRAW = "#fdf0cf";
  const meal = (k: RoomKit, i: number) => { if (i % 3 === 0) return; k.at(0, 0, () => tray(k, GREEN, () => { if (i % 2) for (let j = 0; j < 3; j++) k.at(-0.02 + (j % 2) * 0.08, -0.05 + j * 0.06, () => drumstick(k, 0.85), j * 1.7); else fries(k, MUSTARD, 0.9); }, MUSTARD), i % 2 ? -0.2 : 0.15); };
  return diner(map, {
    wall: "#f7e3b2", dado: BARN, rail: "#f8e6bd", skirting: "#5f2d20", pot: MUSTARD, sign: [GREEN, STRAW], menu: ["#3a2a20", MUSTARD], bar: [OAK, BARN, MUSTARD],
    floor: zoned(STEEL_FLOOR, checks("#f6dfa8", "#c9764f"), (x, z) => ["#b98350", "#ad7845", "#c28d5a"][(z + (x > 7 ? 1 : 0)) % 3]),
    dining: { seat: MUSTARD, back: GREEN, top: "#d6a468", edge: "#8a5a30", lay: meal }, counter: { front: BARN, top: "#e7bd7f", stripe: "#f8e6bd" },
    menus: [
      { title: "CLUCKS", lines: [["3 PIECE", "4.60"], ["6 PIECE", "7.90"]] }, { title: "WRAPS", lines: [["HOT LEMON", "4.40"], ["HERBY", "4.20"]] },
      { title: "SIDES", lines: [["CORN COB", "1.60"], ["SLAW", "1.40"]] }, { title: "DIPS", lines: [["HONEY", "0.60"], ["SMOKY", "0.60"]] },
    ],
    pieces: (k) => ({
      fryers: (p) => fryers(k, p.w, (m) => { for (let i = 0; i < 4; i++) m.at(-0.08 + (i % 2) * 0.17, -0.08 + Math.floor(i / 2) * 0.16, () => drumstick(m, 0.9), i * 1.3, 0.04); }),
      grill: (p) => {
        // Rotisserie: birds turning in front of a warm glow.
        k.box("#c9d0d8", 0.03, 0.08, 0.05, p.w - 0.03, 0.5, 0.9).box("#57606b", 0.1, 0.5, 0.05, p.w - 0.1, 1.55, 0.2).box("#ff9a4a", 0.2, 0.56, 0.2, p.w - 0.2, 1.4, 0.215, { glow: true }).box("#57606b", 0.1, 1.45, 0.05, p.w - 0.1, 1.6, 0.86);
        for (const x of [0.1, p.w - 0.2]) k.box("#57606b", x, 0.5, 0.05, x + 0.1, 1.5, 0.86);
        k.moving(p.w / 2, 0.98, 0.56, (m) => { m.bar(STEEL, [-1.8, 0, 0], [1.8, 0, 0], 0.025); for (let i = 0; i < 5; i++) m.at(-1.4 + i * 0.7, 0, () => { m.ball("#c4752c", 0, 0, 0, 0.22, 0.82).ball("#d98b3c", 0.12, 0.05, 0.12, 0.09).ball("#d98b3c", 0.12, 0.05, -0.12, 0.09).ball("#b5651f", -0.16, 0.02, 0, 0.12); }); }, (o, t) => { o.rotation.x = t * 1.1; });
      },
      pass: (p) => { range(k, p.w); for (let i = 0; i < 3; i++) k.at(0.5 + i * 0.95, 0.5, () => { k.cyl("#c98f4e", 0, 0, 0, 0.14, 0.26, 0.32).ring("#8a5a30", 0, 0.14, 0, 0.31, 0.02, true); for (let j = 0; j < 5; j++) k.at(Math.cos(j * 1.26) * 0.15, Math.sin(j * 1.26) * 0.15, () => drumstick(k), j * 1.26, 0.1); }, 0, 0.84); k.box(OAK, 0.1, 1.2, 0.02, p.w - 0.1, 1.25, 0.32); for (let i = 0; i < 7; i++) k.cyl(["#d6343f", MUSTARD, GREEN][i % 3], 0.35 + i * 0.38, 0.17, 1.25, 1.45, 0.06, 0.05).cyl(WHITE, 0.35 + i * 0.38, 0.17, 1.45, 1.52, 0.03, 0.02); },
      "order-kiosk": () => kiosk(k, GREEN, (m) => { disc(m, "#d98b3c", 0.05, 0.02, 0.11); m.bar("#f7ecd6", [-0.02, -0.03, 0.005], [-0.14, -0.1, 0.005], 0.02); }),
    }),
    extra(k) {
      k.at(6.6, 3.55, () => tray(k, GREEN, () => { drumstick(k); k.at(0.02, 0.09, () => drumstick(k), 2); }, MUSTARD), 0, 0.87); k.at(7.5, 3.55, () => { k.cyl("#c98f4e", 0, 0, 0, 0.16, 0.2, 0.26); for (let j = 0; j < 4; j++) k.at(Math.cos(j * 1.6) * 0.11, Math.sin(j * 1.6) * 0.11, () => drumstick(k), j * 1.6, 0.12); }, 0, 0.87);
      for (let i = 0; i < 3; i++) k.at(9.1 + i * 0.28, 3.4, () => { k.cyl("#ffd84f", 0, 0, 0, 0.3, 0.05, 0.035); k.box("#6aa84f", -0.05, 0, -0.04, 0.05, 0.1, 0.05); }, 0, 0.87);
      // Hay bales stacked by the kitchen with the big drumstick turning above, and barn beams overhead.
      const bale = (x: number, y: number, z: number, w = 1.1) => { k.soft("#e6bd55", x, y, z, x + w, y + 0.48, z + 0.62, 0.05); for (const u of [0.26, 0.72]) k.box("#a8712f", x + w * u, y - 0.002, z - 0.005, x + w * u + 0.04, y + 0.485, z + 0.625); };
      bale(12.1, 0, 1.4); bale(12.75, 0, 2.1, 1.15); bale(12.35, 0.48, 1.5, 1.2);
      k.box(BARN, 12.1, 0, 3.4, 13.9, 0.72, 3.6).box("#e7bd7f", 12.05, 0.72, 3.32, 13.95, 0.78, 3.68);
      k.moving(12.95, 1.72, 1.75, (m) => m.at(0.35, 0, () => drumstick(m, 4.4), 0.35, -0.3), from((o, home, t) => { o.rotation.y = t * 0.7; o.position.y = home.y + Math.sin(t * 1.6) * 0.05; }));
      for (let x = 1; x < 21; x++) if (x % 2) k.box("#e9d196", x + 0.98, 1.0, 1, x + 1.0, 3, 1.012);
      for (const z of [2.4, 7.4]) festoon(k, [1.08, 2.8, z], [1.08, 2.8, z + 5], 9, ["#ffe3a0"], 0.35);
    },
  });
}

function pizzeria(map: WorldMap): RoomDesign {
  const GREEN = "#2c6a48", BRICK = "#b9563c", PLASTER = "#f3e2c0", OAK = "#9a6538", CLOTH = "#d6403a";
  return diner(map, {
    wall: PLASTER, dado: GREEN, rail: "#e2c07a", skirting: "#1c4630", pot: "#c56a3e", sign: [GREEN, "#fff0cf"], menu: ["#233128", "#ffcf7a"], bar: [OAK, GREEN, CLOTH],
    floor: zoned(checks("#ece6d8", "#cfc7b4"), checks("#d9825a", "#c96f49"), (x, z) => ((x + z) % 2 ? "#cf7a53" : (x % 2 ? "#dc8d64" : "#c4694a"))),
    dining: { seat: CLOTH, back: GREEN, top: "#fff7ea", edge: CLOTH, lay: (k, i) => {
      if (i % 2) { k.at(0, 0.02, () => pizza(k, 0.21, OAK)); return; }
      k.at(0, 0, () => plate(k)); k.at(0.2, -0.18, () => { k.cyl("#2f5e3f", 0, 0, 0, 0.16, 0.05).cyl("#2f5e3f", 0, 0, 0.16, 0.22, 0.05, 0.02).cyl("#fff1d0", 0, 0, 0.22, 0.32, 0.018).ball("#ffb347", 0, 0.35, 0, 0.025, 1.6, { glow: true }); });
    } },
    counter: { front: OAK, top: "#efe3cc", stripe: "#7d4f2a" },
    menus: [
      { title: "PIZZA", lines: [["MARGHERITA", "7.50"], ["PEPPERONI", "8.90"]] }, { title: "SPECIALS", lines: [["GARDEN", "8.20"], ["FOUR CHEESE", "8.80"]] },
      { title: "PASTA", lines: [["POMODORO", "6.90"], ["PESTO", "7.20"]] }, { title: "GELATO", lines: [["1 SCOOP", "1.80"], ["2 SCOOPS", "3.00"]] },
    ],
    pieces: (k) => ({
      // The signature: a brick dome with a live fire.
      "pizza-oven": () => {
        k.box("#a34a34", 0.02, 0, 0.02, 2.98, 0.66, 1.25).box("#e9dcc2", 0, 0.66, 0, 3, 0.74, 1.3);
        for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) k.box(i * 7 % 3 ? "#bf6146" : "#cd7355", 0.06 + i * 0.32 + (r % 2) * 0.1, 0.05 + r * 0.155, 1.25, 0.32 + i * 0.32 + (r % 2) * 0.1, 0.17 + r * 0.155, 1.262);
        k.ball(BRICK, 1.5, 0.74, 0.62, 1.1, 0.86).cyl("#8d3f2c", 1.5, 0.4, 1.5, 3.0, 0.24, 0.2);
        for (let i = 0; i < 11; i++) { const a = Math.PI * i / 10; k.at(1.5 + Math.cos(a) * 0.52, 1.5, () => k.box(i % 2 ? "#e9dcc2" : "#d98a68", -0.08, -0.08, -0.25, 0.08, 0.08, 0.13), 0, 0.82 + Math.sin(a) * 0.5); }
        k.box("#2a1712", 1.04, 0.75, 1.42, 1.96, 1.2, 1.58).box("#ff7a2b", 1.12, 0.76, 1.58, 1.88, 0.9, 1.585, { glow: true });
        flames(k, 1.5, 0.76, 1.63, 0.62, 0.36);
        for (let i = 0; i < 5; i++) k.cyl("#8a5a34", 2.3 + (i % 3) * 0.2, 0.9, 0.74 + Math.floor(i / 3) * 0.14, 0.88 + Math.floor(i / 3) * 0.14, 0.08);
      },
      "prep-line": (p) => {
        k.box(OAK, 0.03, 0.05, 0.05, p.w - 0.03, 0.78, 0.92).box("#f1ece2", 0, 0.78, 0.02, p.w, 0.85, 0.96);
        for (let i = 0; i < 5; i++) { const x = 0.12 + i * 0.36; k.box("#c9d0d8", x, 0.85, 0.08, x + 0.32, 0.93, 0.42); for (let j = 0; j < 5; j++) k.ball(["#e2553a", "#ffdc7a", "#4f9a45", "#7a4a3a", "#f4efe2"][i], x + 0.07 + (j % 3) * 0.09, 0.94, 0.16 + Math.floor(j / 3) * 0.14, 0.055); }
        k.at(0.6, 0.68, () => pizza(k, 0.24), 0, 0.85); k.at(1.35, 0.68, () => pizza(k, 0.24), 0, 0.85); for (let i = 0; i < 4; i++) k.ball("#f3e3c0", 2.3 + i * 0.24, 0.89, 0.72, 0.1, 0.7);
        // Dough that keeps being tossed and spun.
        k.moving(3.3, 1.1, 0.55, (m) => { m.cyl("#f5e6c4", 0, 0, 0, 0.03, 0.3, 0.3, undefined, 14).ring("#ecd7a8", 0, 0.02, 0, 0.29, 0.03, true); }, from((o, home, t) => { const p2 = Math.abs(Math.sin(t * 1.5)); o.position.y = home.y + p2 * 0.55; o.rotation.set(Math.sin(t * 3) * 0.12, t * 7, 0); }));
        k.box(OAK, 0.2, 1.35, 0.02, p.w - 0.2, 1.4, 0.34); for (let i = 0; i < 8; i++) k.cyl(i % 2 ? "#cf3f35" : "#e8c15a", 0.42 + i * 0.44, 0.18, 1.4, 1.58, 0.1).cyl(WHITE, 0.42 + i * 0.44, 0.18, 1.58, 1.6, 0.09);
      },
      "pasta-hob": (p) => { range(k, p.w); hood(k, p.w); for (let i = 0; i < 3; i++) { const x = 0.5 + i * 0.95; k.cyl(INK, x, 0.5, 0.84, 0.87, 0.26).cyl(i === 1 ? CLOTH : "#aeb7c1", x, 0.5, 0.87, 1.08, 0.23).cyl(i === 1 ? "#e2553a" : "#f7e6b0", x, 0.5, 1.08, 1.085, 0.2).box(INK, x - 0.32, 0.98, 0.46, x + 0.32, 1.02, 0.54); } steam(k, 0.5, 1.12, 0.5, 1.2); steam(k, 2.4, 1.12, 0.5, 1.2); },
      gelato: () => k.at(0.02, 2, () => {
        k.soft("#fff3dc", 0.05, 0.16, 0.06, 1.95, 0.8, 0.94, 0.06).box(CLOTH, 0.06, 0.3, 0.94, 1.94, 0.4, 0.95).box("#d9f2fb", 0.16, 0.76, 0.16, 1.84, 0.81, 0.84, { glow: true }); for (const x of [0.4, 1.6]) k.cyl("#e2c07a", x, 0.92, 0, 0.36, 0.17).cyl(OAK, x, 0.95, 0.05, 0.3, 0.12);
        for (let i = 0; i < 8; i++) k.ball(["#f7b6c4", "#c9e8b0", "#7a4a32", "#fff0cf", "#ffd257", "#b99be0", "#ff9e80", "#a6e0e6"][i], 0.34 + (i % 4) * 0.44, 0.83, 0.32 + Math.floor(i / 4) * 0.36, 0.16, 0.7);
      }, Math.PI / 2),
    }),
    extra(k) {
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) k.box(j % 2 ? "#f3e6c8" : "#e8d5ab", 6.5 + i * 0.62, 0.87 + j * 0.055, 3.3, 7.06 + i * 0.62, 0.92 + j * 0.055, 3.82);
      k.at(9.1, 3.5, () => pizza(k, 0.34, OAK), 0, 0.9);
      // The staff door flap, crates of tomatoes and strings of garlic by the kitchen.
      k.box(GREEN, 12.05, 0, 3.4, 13.95, 0.72, 3.6).box("#efe3cc", 12, 0.72, 3.32, 14, 0.78, 3.68);
      for (let c = 0; c < 2; c++) { k.box("#c89b62", 12.25, c * 0.36, 1.2, 13.75, c * 0.36 + 0.3, 1.95); for (let i = 0; i < 18; i++) if (c) k.ball(i % 5 ? "#e0412f" : "#f0793a", 12.42 + (i % 6) * 0.23, 0.72, 1.33 + Math.floor(i / 6) * 0.23, 0.12); }
      for (const x of [12.4, 13.0, 13.6]) { k.bar("#d9c08a", [x, 2.5, 1.1], [x, 1.5, 1.1], 0.015); for (let i = 0; i < 6; i++) k.ball("#fbf3e2", x + (i % 2 ? 0.05 : -0.05), 1.55 + i * 0.14, 1.13, 0.075); }
      for (let x = 14; x < 21; x++) k.box("#3e8a58", x, 1.5, 1, x + 1, 1.56, 1.08);
    },
  });
}

/** Hearth & Bean: a coffee house around a fire. */
function coffeeHouse(map: WorldMap): RoomDesign {
  const FOREST = "#2f4a41", OAK = "#a06b40", WALNUT = "#6b4229", CREAM = "#f3e6cf", COPPER = "#cf7f45", RUST = "#b5563a", SAGE = "#7c9a7c";
  return {
    floor: (x, z) => x < 8 && z < 5 ? ((x + z) % 2 ? "#efe6d3" : "#55695f") : ["#a87548", "#9b6a3f", "#b38052", "#a06f44"][(x + (z % 2) * 2 + (z % 3)) % 4],
    wall: (x, z) => (z === 0 && x > 7 && x < 13 ? "#8f4b36" : CREAM), skirting: WALNUT, dado: { colour: FOREST, height: 1.0, rail: COPPER },
    furnish(k) {
      dress(k, map, {
        "back-bar": (p) => {
          k.box(FOREST, 0.03, 0.05, 0.05, p.w - 0.03, 0.8, 0.9).soft(OAK, 0, 0.8, 0.02, p.w, 0.87, 0.95, 0.03);
          // The espresso machine: copper dome, group heads, cups warming on top.
          k.at(1.5, 0.5, () => { k.soft(COPPER, -0.75, 0.1, -0.3, 0.75, 0.62, 0.26, 0.1).box("#e8edf1", -0.7, 0, -0.26, 0.7, 0.1, 0.36).box("#3a2a22", -0.66, 0.16, 0.26, 0.66, 0.5, 0.27); for (const x of [-0.42, 0, 0.42]) { k.cyl(STEEL, x, 0.34, 0.34, 0.42, 0.07).bar(INK, [x, 0.36, 0.38], [x, 0.34, 0.58], 0.022); k.at(x, 0.32, () => mug(k), 0, 0.1); } for (let i = 0; i < 8; i++) k.at(-0.55 + (i % 4) * 0.36, -0.12 + Math.floor(i / 4) * 0.22, () => mug(k, i % 3 ? WHITE : RUST), 0, 0.62); k.ball("#ffd27a", 0.62, 0.34, 0.27, 0.035, 1, { glow: true }); }, 0, 0.87);
          steam(k, 1.1, 1.25, 0.86, 1.3); steam(k, 1.9, 1.25, 0.86, 1.3);
          for (let i = 0; i < 3; i++) k.at(2.75 + i * 0.4, 0.45, () => { k.soft(INK, -0.13, 0, -0.14, 0.13, 0.34, 0.16, 0.03).cyl("#d8c6a0", 0, 0, 0.34, 0.62, 0.09, 0.15).cyl("#5a3320", 0, 0, 0.6, 0.625, 0.14); }, 0, 0.87);
          k.box(OAK, 0.1, 1.5, 0.02, p.w - 0.1, 1.55, 0.36); for (let i = 0; i < 11; i++) k.cyl(["#e9dcc2", RUST, SAGE][i % 3], 0.35 + i * 0.43, 0.2, 1.55, 1.78, 0.11).cyl(WALNUT, 0.35 + i * 0.43, 0.2, 1.78, 1.82, 0.115);
          for (let i = 0; i < 4; i++) k.soft("#c99a62", 4.05 + (i % 2) * 0.45, 0.87 + Math.floor(i / 2) * 0.2, 0.25, 4.45 + (i % 2) * 0.45, 1.07 + Math.floor(i / 2) * 0.2, 0.75, 0.04);
        },
        "cafe-counter": (p) => {
          k.box(OAK, 0.03, 0.06, 0.12, p.w - 0.03, 0.8, 0.9).box(INK, 0.06, 0, 0.16, p.w, 0.06, 0.86).soft("#f1e4cd", -0.02, 0.8, 0.05, p.w, 0.87, 0.99, 0.04); for (let x = 0.1; x < p.w - 0.1; x += 0.2) k.box(x * 10 % 4 > 1.9 ? "#8f5d36" : "#b27a4a", x, 0.12, 0.9, x + 0.16, 0.76, 0.915);
          k.at(1.0, 0.42, () => till(k), Math.PI, 0.87); k.at(2.0, 0.45, () => { k.cyl("#dff1f2", 0, 0, 0, 0.24, 0.13); for (let i = 0; i < 6; i++) k.cyl("#b5763c", Math.cos(i) * 0.05, Math.sin(i) * 0.05, 0.03 + i * 0.03, 0.055 + i * 0.03, 0.06); k.cyl(COPPER, 0, 0, 0.24, 0.28, 0.135); }, 0, 0.87);
          for (let i = 0; i < 4; i++) k.at(2.7 + i * 0.3, 0.6, () => (i % 2 ? mug(k, RUST) : cup(k, "#c99a62", 1.1, WALNUT)), 0, 0.87);
        },
        "pastry-case": (p) => {
          k.box(OAK, 0.02, 0.06, 0.12, p.w - 0.03, 0.42, 0.92).box(INK, 0.06, 0, 0.16, p.w - 0.06, 0.06, 0.86).box("#fff0cc", 0.06, 0.42, 0.14, p.w - 0.06, 0.44, 0.9, { glow: true }).box(WALNUT, 0.02, 0.42, 0.1, p.w - 0.02, 1.22, 0.16);
          for (const x of [0.02, p.w - 0.07]) k.box(COPPER, x, 0.42, 0.1, x + 0.05, 1.2, 0.95); k.box(COPPER, 0.02, 1.2, 0.1, p.w - 0.02, 1.25, 0.62).box("#fff0cc", 0.07, 0.78, 0.16, p.w - 0.07, 0.8, 0.72, { glow: true });
          for (let i = 0; i < 5; i++) k.at(0.28 + i * 0.36, 0.68, () => (i % 2 ? croissant(k) : cake(k, ["#f3a6b8", "", "#fff4de", "", "#8a4b2a"][i], i ? "#8a5232" : "#e8b765", 0.13)), 0, 0.44);
          for (let i = 0; i < 6; i++) k.at(0.25 + i * 0.3, 0.45, () => { if (i % 2) k.cyl("#8a5232", 0, 0, 0, 0.09, 0.06, 0.08).ball(i > 3 ? "#f7d26a" : "#e7a3b4", 0, 0.11, 0, 0.085, 0.7); else croissant(k); }, 0, 0.8);
        },
        // The hearth that names the place.
        hearth: () => {
          k.box("#a35a41", 0, 0, 0, 3, 1.35, 0.78).box("#8f4b36", 0.55, 1.35, 0, 2.45, 3, 0.5).box(WALNUT, -0.1, 1.35, -0.02, 3.1, 1.48, 0.95).box("#23150f", 0.75, 0.12, 0.78, 2.25, 1.02, 0.79).box("#c9b79c", 0.3, 0, 0.7, 2.7, 0.12, 0.98).box("#ff7a2b", 0.85, 0.13, 0.79, 2.15, 0.24, 0.8, { glow: true });
          for (let r = 0; r < 8; r++) for (const side of [0.04, 2.3]) for (let i = 0; i < 2; i++) k.box((r + i) % 3 ? "#b8694d" : "#c87b5d", side + i * 0.34, 0.14 + r * 0.15, 0.78, side + 0.3 + i * 0.34, 0.26 + r * 0.15, 0.79);
          for (let i = 0; i < 3; i++) k.bar("#5a3320", [1.0 + i * 0.15, 0.2 + i * 0.03, 0.9], [1.9 - i * 0.1, 0.2 + i * 0.05, 0.86], 0.07);
          flames(k, 1.5, 0.2, 0.86, 0.85, 0.62); k.cyl(WHITE, 0.35, 0.45, 1.48, 1.7, 0.08).ball("#ffb347", 0.35, 1.76, 0.45, 0.04, 1.6, { glow: true }).cyl(WHITE, 2.7, 0.45, 1.48, 1.62, 0.08).ball("#ffb347", 2.7, 1.68, 0.45, 0.04, 1.6, { glow: true });
          poster(k, 1.5, 2.1, 0.5, 1.3, 0.8, "#f0d9ac", (m) => { disc(m, "#6b4229", -0.18, 0, 0.24); disc(m, "#8a5a36", 0.2, 0.02, 0.22); strip(m, "#f0d9ac", -0.2, -0.2, -0.16, 0.2, 0.008); strip(m, "#f0d9ac", 0.18, -0.18, 0.22, 0.2, 0.008); }, COPPER);
        },
        bookcase: () => bookcase(k, 1, WALNUT, 1.8),
        "cafe-armchair": (p, i) => k.at(0.5, 0.5, () => armchair(k, i % 2 ? RUST : FOREST, i % 2 ? "#d07a55" : SAGE), p.turn === 1 ? -Math.PI / 2 : Math.PI / 2),
        "coffee-table": (p) => { k.cyl(WALNUT, p.w / 2, 0.5, 0, 0.32, 0.09); if (p.w > 1) k.soft(OAK, 0.1, 0.32, 0.14, p.w - 0.1, 0.4, 0.86, 0.1); else k.cyl(OAK, 0.5, 0.5, 0.32, 0.39, 0.4, 0.4, undefined, 16); k.at(p.w / 2 - 0.18, 0.4, () => mug(k, RUST), 0, 0.4); k.at(p.w / 2 + 0.15, 0.6, () => { plate(k); k.at(0, 0, () => croissant(k), 0.5, 0.02); }, 0, 0.4); if (p.w > 1) k.box("#4b7fa8", 1.4, 0.4, 0.35, 1.65, 0.44, 0.65); },
        "two-table": (p, i) => { k.at(0.5, 0.45, () => diningChair(k, WALNUT, SAGE), Math.PI); k.at(0.5, 2.55, () => diningChair(k, WALNUT, SAGE)); k.cyl(INK, 0.5, 1.5, 0, 0.04, 0.26).cyl(INK, 0.5, 1.5, 0.04, 0.58, 0.04).cyl(OAK, 0.5, 1.5, 0.58, 0.64, 0.5, 0.5, undefined, 16); k.at(0.36, 1.35, () => mug(k), 0, 0.64); if (i % 2) k.at(0.66, 1.62, () => { k.box("#c4cbd4", -0.17, 0, -0.1, 0.17, 0.02, 0.12).box(INK, -0.17, 0.02, -0.12, 0.17, 0.24, -0.1).box("#9fd3ff", -0.15, 0.04, -0.1, 0.15, 0.22, -0.095, { glow: true }); }, Math.PI, 0.64); else k.at(0.66, 1.6, () => cake(k, "#fff4de", "#c9683f", 0.1), 0, 0.64); },
        "cafe-sofa": (p) => k.at(p.w, 1, () => { k.soft(RUST, 0.04, 0.1, 0.1, p.w - 0.04, 0.38, 0.92, 0.08).soft(RUST, 0.04, 0.3, 0.05, p.w - 0.04, 0.84, 0.32, 0.1); for (const x of [0.03, p.w - 0.23]) k.soft(RUST, x, 0.2, 0.08, x + 0.2, 0.6, 0.92, 0.07); for (let i = 0; i < 2; i++) k.soft("#d07a55", 0.25 + i * 0.76, 0.36, 0.3, 0.98 + i * 0.76, 0.48, 0.9, 0.06); k.soft(SAGE, 0.3, 0.46, 0.3, 0.62, 0.76, 0.42, 0.05); }, Math.PI),
        "study-table": (p) => { k.soft(OAK, 0.05, 0.56, 0.3, p.w - 0.05, 0.64, 1.7, 0.05); for (const x of [0.2, p.w - 0.3]) k.box(INK, x, 0, 0.5, x + 0.1, 0.56, 1.5); for (let i = 0; i < 3; i++) { k.cyl(INK, 0.5 + i, 0.14, 0, 0.04, 0.17).cyl(INK, 0.5 + i, 0.14, 0.04, 0.4, 0.03).cyl(SAGE, 0.5 + i, 0.14, 0.4, 0.46, 0.18).cyl(INK, 0.5 + i, 1.86, 0, 0.04, 0.17).cyl(INK, 0.5 + i, 1.86, 0.04, 0.4, 0.03).cyl(SAGE, 0.5 + i, 1.86, 0.4, 0.46, 0.18); k.box(["#c8503f", "#e0b04c", "#4b7fa8"][i], 0.3 + i, 0.64, 1.1, 0.62 + i, 0.68, 1.5).box(WHITE, 0.32 + i, 0.68, 0.5, 0.7 + i, 0.69, 0.85); } k.cyl(COPPER, 1.5, 1, 0.64, 0.67, 0.12).cyl(COPPER, 1.5, 1, 0.67, 1.0, 0.02).cyl("#3f7a58", 1.5, 1, 0.98, 1.12, 0.2, 0.1, { glow: true }); },
        "bean-shelf": (p) => { k.box(WALNUT, 0.02, 0, 0.02, p.w - 0.02, 1.5, 0.12); for (let s = 0; s < 3; s++) { const y = 0.14 + s * 0.46; k.box(OAK, 0.02, y - 0.05, 0.05, p.w - 0.02, y, 0.7); for (let i = 0; i < 11; i++) { const x = 0.12 + i * 0.35; k.soft([FOREST, "#c99a62", RUST, CREAM][(i + s) % 4], x, y, 0.22, x + 0.24, y + 0.32, 0.6, 0.04).box(WHITE, x + 0.05, y + 0.09, 0.6, x + 0.19, y + 0.2, 0.606); } } },
        "window-bar": (p) => { windowBar(k, p.w, OAK, FOREST, COPPER); for (let i = 0; i < 4; i++) k.at(0.5 + i, 1.4, () => (i % 2 ? mug(k, RUST) : cup(k, "#c99a62", 1.1, WALNUT)), 0, 0.9); },
        "tall-plant": () => k.at(0.5, 0.5, () => plant(k, COPPER, 1.35)),
      });
      k.rug("#7d2f2a", 8.2, 2.4, 12.8, 5.6).rug("#d9a35c", 8.4, 2.6, 12.6, 5.4, 0.024).rug("#7d2f2a", 8.6, 2.8, 12.4, 5.2, 0.028); k.rug(FOREST, 7.8, 8.6, 11.8, 12.3).rug(SAGE, 8.0, 8.8, 11.6, 12.1, 0.024);
      k.box("#34353b", 9.6, 0.011, 13.2, 12.4, 0.02, 14.95); text(k, "HELLO", 11, 0.022, 13.95, 0.42, "#e8c48c", { flat: true });
      board(k, 2.9, 2.36, 1, 3.3, 0.96, { bg: "#26302c", fg: "#f3efe4", head: "#f2c27a", title: "COFFEE AND TEA", lines: [["FLAT WHITE", "2.90"], ["LATTE", "3.10"], ["MATCHA", "3.30"]], frame: OAK, size: 0.13 });
      board(k, 5.9, 2.36, 1, 2.4, 0.96, { bg: "#26302c", fg: "#f3efe4", head: "#f2c27a", title: "BAKED TODAY", lines: [["CROISSANT", "2.10"], ["CARROT CAKE", "3.40"], ["BROWNIE", "2.60"]], frame: OAK, size: 0.11 });
      wallSign(k, map.name.toUpperCase(), 10.5, 2.76, 1.5, { bg: WALNUT, fg: "#f7dcae", w: 2.8, h: 0.36 }, COPPER);
      for (const x of [14.4, 16.6, 18.8]) upperWindow(k, x, x + 1.8, 1.98, 2.82, OAK);
      for (let i = 0; i < 4; i++) k.at(1.9 + i * 1.5, 3.5, () => pendant(k, COPPER, 2.1));
      wallClock(k, 13.5, 2.3, 1, COPPER);
      // The pavement-style chalkboard that greets you.
      k.at(8.99, 13.4, () => { k.box(OAK, -0.27, 0, -0.03, 0.27, 0.86, 0.03).box("#26302c", -0.25, 0.1, 0.03, 0.25, 0.8, 0.04); text(k, "SOUP", 0, 0.62, 0.045, 0.13, "#f3efe4"); text(k, "OF THE", 0, 0.45, 0.045, 0.08, "#f2c27a"); text(k, "DAY", 0, 0.28, 0.045, 0.13, "#f3efe4"); }, 0.15);
    },
  };
}

export const RESTAURANTS: Record<string, (map: WorldMap) => RoomDesign> = { "venue-mcdonalds": bigBun, "venue-kfc": cluck, "venue-pizzazz": pizzeria, "venue-starbucks": coffeeHouse };
