import * as THREE from "three";

import type { RoomKit } from "./kit";
import { officeChair, sofa, wallClock } from "./props";
import {
  bottle, cabinet, car, CARD, clipboard, cone, drum, hazard, hose, INK, keyboard, monitor, mug, papers, parcel, place, type RoleDesign, serviceCounter, shelves, stations, STEEL, stripes, table, title, tyre, van, WHITE, WOOD,
} from "./roles-shared";

/** On the road: delivery depot, bus depot and taxi office. */

/** A street map on the wall: blocks, a river and coloured routes. */
function cityMap(k: RoomKit, w: number, h: number, routes: string[], frame = INK) {
  k.box(frame, -w / 2 - 0.05, -h / 2 - 0.05, 0, w / 2 + 0.05, h / 2 + 0.05, 0.04).box("#eee6d2", -w / 2, -h / 2, 0.04, w / 2, h / 2, 0.05);
  const nx = Math.round(w / 0.34), ny = Math.max(2, Math.round(h / 0.3));
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { if (j === 1) continue; const r = k.chance(i, j, w), x = -w / 2 + (i + 0.5) * (w / nx), y = -h / 2 + (j + 0.5) * (h / ny); k.box(r > 0.8 ? "#a9cf8f" : r > 0.4 ? "#d9cdb2" : "#e2d8c0", x - w / nx * 0.4, y - h / ny * 0.38, 0.05, x + w / nx * 0.4, y + h / ny * 0.38, 0.055); }
  for (let i = 0; i < 8; i++) { const a = -w / 2 + (i * w) / 8, y = -h / 2 + (1.5 * h) / ny; k.bar("#7cc0e0", [a, y + Math.sin(i) * 0.06, 0.055], [a + w / 8, y + Math.sin(i + 1) * 0.06, 0.055], 0.055); }
  routes.forEach((c, n) => { let y = -h / 2 + 0.15 + (n * (h - 0.3)) / Math.max(1, routes.length - 1), x = -w / 2 + 0.1; for (let i = 0; i < 5; i++) { const nxt = Math.max(-h / 2 + 0.1, Math.min(h / 2 - 0.1, y + (k.chance(i, n, 3) - 0.5) * 0.5)), b = x + (w - 0.2) / 5; k.bar(c, [x, y, 0.07], [b, nxt, 0.07], 0.02); drum(k, WHITE, b - 0.02, nxt, 0.08, 0.035, 0.02); x = b; y = nxt; } });
}
/** Metal lockers side by side. */
function lockers(k: RoomKit, n: number, colours: string[], w: number, h = 1.75) { for (let i = 0; i < n; i++) { const s = w / n, x = -w / 2 + (i + 0.5) * s; k.box(colours[i % colours.length], x - s / 2 + 0.02, 0.06, -0.38, x + s / 2 - 0.02, h, 0.34).box(INK, x + s * 0.22, h * 0.5, 0.34, x + s * 0.3, h * 0.6, 0.37); for (let j = 0; j < 3; j++) k.box(INK, x - s * 0.22, h - 0.25 - j * 0.07, 0.34, x + s * 0.22, h - 0.23 - j * 0.07, 0.346); } k.box(INK, -w / 2 + 0.03, 0, -0.35, w / 2 - 0.03, 0.06, 0.3); }

const PLUM = "#4a3f8c", AMBER = "#f2a541";
export const deliveryDriver: RoleDesign = (map) => ({
  floor: (x, z) => (z > 9 && x > 11 ? "#8f98a3" : (x + z) % 2 ? "#cfd3d9" : "#c6cbd2"), wall: "#eceaf4", skirting: PLUM, dado: { colour: PLUM, height: 0.8, rail: AMBER },
  furnish(k) {
    // Parcel shelves the length of the depot, sorted by coloured zone.
    const zones = ["#d8453a", "#3f86c4", "#5fa554", AMBER, "#8a5aa8"];
    for (let i = 0; i < 4; i++) { if (i === 3) continue; place(k, 1 + i * 4, 1, 4, 1, () => { shelves(k, 4, 2.15, 4, "#59626e", "#dfe3e8", (x, y, _l, r) => { if (r > 0.12) parcel(k, 0.34, 0.2 + r * 0.16, 0.5, [CARD, "#d8b07c", "#b98a5a", "#f4f1e6"][Math.floor(r * 40) % 4], x, y); }, 0.42); k.box(zones[i], -1.96, 2.15, -0.3, 1.96, 2.42, 0.42); for (let j = 0; j < 3; j++) k.box(WHITE, -0.3 + j * 0.24, 2.23, 0.42, -0.14 + j * 0.24, 2.34, 0.43); }); }
    // The pizza hatch: a warm window in its own little shopfront.
    place(k, 13, 1, 4, 2, () => { k.box("#c9432f", -1.95, 0, -0.95, 1.95, 0.72, 0.5).box("#c9432f", -1.95, 0.72, -0.95, -1.25, 2.1, 0.3).box("#c9432f", 0.95, 0.72, -0.95, 1.95, 2.1, 0.3).box("#ffcf87", -1.25, 0.72, -0.95, 0.95, 1.9, -0.9, { glow: true }).box("#a93625", -1.25, 1.85, -0.95, 0.95, 2.1, 0.3).soft("#f4ecdd", -1.95, 0.72, -0.4, 1.95, 0.8, 0.55, 0.03); for (let i = 0; i < 12; i++) k.add(new THREE.BoxGeometry(0.325, 0.03, 0.75).rotateX(0.5).translate(-1.79 + i * 0.325, 2.0, 0.55), i % 2 ? WHITE : "#e4584b"); for (const [x, n] of [[-0.8, 5], [0.55, 3]]) for (let i = 0; i < n; i++) k.box(i % 2 ? "#ead6b0" : "#dcc395", x - 0.27, 0.8 + i * 0.08, -0.6, x + 0.27, 0.87 + i * 0.08, -0.06); });
    stations(k, map, {
      scanner: () => { cabinet(k, 1, PLUM, "#e8ebef"); k.at(-0.12, -0.16, () => monitor(k, 0.56, 0.4, "#c9f2d8", 0.14, () => { for (let i = 0; i < 9; i++) k.box(INK, -0.2 + i * 0.045, -0.1, 0, -0.2 + i * 0.045 + (i % 3 ? 0.014 : 0.026), 0.1, 0.005); }), 0, 0.85); k.at(0.28, 0.16, () => { k.box(INK, -0.05, 0, -0.05, 0.05, 0.2, 0.06).soft(AMBER, -0.08, 0.18, -0.14, 0.08, 0.34, 0.16, 0.04).box("#ff5148", -0.05, 0.22, 0.16, 0.05, 0.3, 0.165, { glow: true }); }, -0.3, 0.85); parcel(k, 0.34, 0.2, 0.24, CARD, -0.2, 0.85, 0.26); },
      parcels: () => { k.box("#59626e", -0.48, 0, -0.42, 0.48, 0.08, 0.42); parcel(k, 0.8, 0.44, 0.7, CARD, 0, 0.08); parcel(k, 0.42, 0.34, 0.6, "#d8b07c", -0.2, 0.52); parcel(k, 0.34, 0.26, 0.5, "#b98a5a", 0.24, 0.52); parcel(k, 0.4, 0.24, 0.4, "#f4f1e6", -0.05, 0.86); k.box("#d8453a", -0.04, 0.86, 0.15, 0.02, 1.11, 0.156); },
      "pizza-hatch": () => { k.at(-0.02, 0, () => { k.box("#d43c34", -0.34, 0, -0.36, 0.34, 0.46, 0.3).box("#b52f28", -0.36, 0.42, -0.38, 0.36, 0.5, 0.32).box(WHITE, -0.22, 0.12, 0.3, 0.22, 0.36, 0.31); drum(k, "#f0b84a", 0, 0.24, 0.31, 0.09, 0.02); for (const [a, b] of [[-0.03, 0.26], [0.04, 0.21], [0.01, 0.28]]) drum(k, "#c9432f", a, b, 0.322, 0.018, 0.012); }, 0, 0.8); },
      trolley: () => { k.box("#3f86c4", -0.36, 0.1, -0.1, 0.36, 0.15, 0.4); for (const x of [-0.32, 0.32]) k.bar("#3f86c4", [x, 0.12, -0.12], [x, 1.35, -0.28], 0.035); k.bar("#3f86c4", [-0.32, 1.35, -0.28], [0.32, 1.35, -0.28], 0.04).bar("#3f86c4", [-0.32, 0.7, -0.2], [0.32, 0.7, -0.2], 0.025); for (const x of [-0.38, 0.38]) tyre(k, x, 0.15, -0.16, 0.15, "x", AMBER, 0.08); parcel(k, 0.6, 0.5, 0.42, CARD, 0, 0.15, 0.14); parcel(k, 0.46, 0.34, 0.36, "#d8b07c", 0.03, 0.65, 0.1); },
    });
    for (const x of [7, 9]) place(k, x, 2, 1, 1, () => { k.box("#59626e", -0.48, 0, -0.42, 0.48, 0.08, 0.42); parcel(k, 0.76, 0.5, 0.7, "#d8b07c", 0, 0.08); parcel(k, 0.5, 0.32, 0.5, CARD, 0.05, 0.58); });
    // Sorting belt.
    place(k, 5, 5, 6, 1, () => { k.box(PLUM, -2.95, 0.38, -0.42, 2.95, 0.58, -0.32).box(PLUM, -2.95, 0.38, 0.32, 2.95, 0.58, 0.42).box("#2f353d", -2.95, 0.44, -0.32, 2.95, 0.52, 0.32); for (let i = 0; i < 4; i++) { const x = -2.7 + i * 1.8; for (const z of [-0.34, 0.26]) k.box("#59626e", x, 0, z, x + 0.08, 0.4, z + 0.08); } zones.forEach((c, i) => k.box(c, -2.7 + i * 1.12, 0.42, 0.42, -2.0 + i * 1.12, 0.55, 0.43)); });
    for (let i = 0; i < 4; i++) k.moving(6 + i * 1.3, 0.54, 5.5, (m) => parcel(m, 0.42, 0.24 + (i % 2) * 0.12, 0.42, [CARD, "#f4f1e6", "#d8b07c", "#b98a5a"][i]), (o, t) => { o.position.x = 10.7 - ((t * 0.5 + i * 1.33) % 5.32); });
    // The van, loaded and ready, in a marked bay; the pizza scooter by the door.
    hazard(k, 12.75, 9.85, 16.1, 12.6); place(k, 13, 10, 3, 2, () => { van(k, "#fbfaf6", PLUM); k.box(AMBER, -1.0, 1.1, 0.7, -0.1, 1.5, 0.712); parcel(k, 0.3, 0.24, 0.006, CARD, -0.55, 1.18, 0.716); for (let i = 0; i < 3; i++) k.box(AMBER, -1.42 + i * 0.05, 1.18 + i * 0.1, 0.7, -1.08, 1.21 + i * 0.1, 0.712); });
    place(k, 2, 11, 2, 1, () => { for (const x of [-0.62, 0.62]) tyre(k, x, 0.24, 0, 0.24, "z", STEEL, 0.12); k.soft("#d43c34", -0.75, 0.3, -0.16, -0.05, 0.6, 0.16, 0.08).box("#d43c34", -0.1, 0.22, -0.13, 0.42, 0.3, 0.13).soft(INK, -0.62, 0.6, -0.14, -0.1, 0.69, 0.14, 0.04).bar("#d43c34", [0.6, 0.3, 0], [0.42, 1.0, 0], 0.06).soft("#d43c34", 0.36, 0.35, -0.16, 0.5, 0.85, 0.16, 0.05).bar(INK, [0.4, 1.0, -0.28], [0.4, 1.0, 0.28], 0.03).ball("#fff3c9", 0.54, 0.86, 0, 0.08, 1, { glow: true }); k.box(AMBER, -0.98, 0.7, -0.24, -0.5, 1.12, 0.24).box(WHITE, -0.88, 0.8, 0.24, -0.6, 1.02, 0.25); drum(k, "#c9432f", -0.74, 0.91, 0.25, 0.08, 0.02); });
    serviceCounter(k, PLUM, "#f4f1e6", () => { parcel(k, 0.5, 0.3, 0.4, CARD, -0.8); clipboard(k, 0.2, 0, 0.2); }, () => { k.at(-0.6, 0, () => { monitor(k); keyboard(k); }); mug(k, AMBER, 0.5, 0.1); parcel(k, 0.36, 0.2, 0.3, "#d8b07c", 1.0); }, (w) => stripes(k, AMBER, PLUM, -w / 2 + 0.05, 0.12, w / 2 - 0.05, 0.26, 0.4, 14));
    k.moving(15.9, 2.3, 2.4, (m) => { m.sign("HOT PIZZA", 0, 0, 0.04, { bg: "#ffe27a", fg: "#a92c1c", w: 1.3, h: 0.32 }); m.box("#a92c1c", -0.7, -0.2, -0.02, 0.7, 0.2, 0.03); }, (o, t) => { o.rotation.z = Math.sin(t * 1.5) * 0.04; });
    title(k, "SWIFT PARCELS", 4.5, PLUM, "#ffe3a8", 3.6, AMBER); wallClock(k, 12.98, 2.65, 1);
  },
});

const BUS = "#d3222a", NAVY = "#24364f";
export const busDriver: RoleDesign = (map) => ({
  floor: (x, z) => (x > 6 && x < 12 && z < 10 ? (x === 7 || x === 11 ? "#f2d25a" : "#7d868f") : (x + z) % 2 ? "#c5cad0" : "#bcc2c9"), wall: "#eef0ee", skirting: NAVY, dado: { colour: BUS, height: 1.0, rail: WHITE },
  furnish(k) {
    // A double-decker nosing out of the garage door.
    k.box("#59626e", 7.55, 0, 1, 7.95, 3, 1.35).box("#59626e", 11.05, 0, 1, 11.45, 3, 1.35).box("#23282f", 7.95, 0, 1, 11.05, 3, 1.05);
    place(k, 8, 1, 3, 4, () => {
      const z = 1.7;
      k.soft(BUS, -1.38, 0.28, -1.95, 1.38, 3.35, z, 0.16).box("#f4f1e6", -1.4, 1.62, -1.9, 1.4, 1.72, z + 0.012).box("#39424f", -1.3, 0.16, -1.9, 1.3, 0.32, z - 0.02);
      // Windscreens, upstairs and down, and the lit blind between them.
      k.box(INK, -1.24, 0.92, z, 1.24, 1.56, z + 0.02).box("#9fd0e4", -1.18, 0.97, z + 0.02, 1.18, 1.51, z + 0.03).box(INK, -1.24, 2.2, z, 1.24, 2.95, z + 0.02).box("#9fd0e4", -1.18, 2.26, z + 0.02, 1.18, 2.89, z + 0.03); for (const y of [[0.97, 1.51], [2.26, 2.89]]) k.box(INK, -0.025, y[0], z + 0.03, 0.025, y[1], z + 0.04).box("#d3edf6", -0.9, y[0] + 0.05, z + 0.03, -0.7, y[1] - 0.05, z + 0.034);
      k.box(INK, -0.95, 1.74, z, 0.95, 2.14, z + 0.03); k.sign("42 RIVERSIDE", 0, 1.94, z + 0.045, { bg: "#15181d", fg: "#ffc53a", w: 1.8, h: 0.34 });
      for (const x of [-1.05, 1.05]) { drum(k, STEEL, x, 0.62, z, 0.17, 0.05); drum(k, "#fff3c9", x, 0.62, z + 0.02, 0.13, 0.05, "z", true); k.soft(BUS, x * 1.36 - 0.05, 1.2, z - 0.05, x * 1.36 + 0.05, 1.6, z + 0.12, 0.03); } k.box(INK, -0.62, 0.42, z, 0.62, 0.78, z + 0.02); for (let i = 0; i < 4; i++) k.box(STEEL, -0.56, 0.46 + i * 0.08, z + 0.02, 0.56, 0.485 + i * 0.08, z + 0.03); k.box("#f2c230", -0.3, 0.33, z, 0.3, 0.42, z + 0.03);
      for (const x of [-1.4, 1.38]) for (let i = 0; i < 4; i++) { k.box("#35506a", x, 0.98, -1.6 + i * 0.78, x + 0.02, 1.5, -0.95 + i * 0.78).box("#35506a", x, 2.28, -1.6 + i * 0.78, x + 0.02, 2.85, -0.95 + i * 0.78); } for (const x of [-1.2, 1.2]) tyre(k, x, 0.32, 1.05, 0.32, "x", STEEL, 0.36);
    });
    for (const s of [-1, 1]) k.moving(9.5 + s * 0.6, 0.98, 4.76, (m) => m.bar(INK, [0, 0, 0], [0.28, 0.42, 0], 0.018).bar(INK, [0.14, 0.24, 0.01], [0.38, 0.48, 0.01], 0.02), (o, t) => { o.rotation.z = 0.15 + Math.max(0, Math.sin(t * 1.6)) * 0.9; });
    for (const s of [-1, 1]) k.moving(9.5 + s * 1.22, 0.86, 4.72, (m) => m.box("#ff9f2e", -0.08, -0.05, 0, 0.08, 0.05, 0.04, { glow: true }), (o, t) => { o.visible = Math.sin(t * 6) > -0.2; });
    stations(k, map, {
      "depot-desk": () => { table(k, 3, WOOD, NAVY, 0.72, 0.9); k.at(-0.62, -0.12, () => monitor(k, 0.56, 0.4, "#dff0f7", 0.12, () => { k.bar("#d43c34", [-0.2, -0.1, 0], [0, 0.05, 0], 0.012).bar("#d43c34", [0, 0.05, 0], [0.2, 0.08, 0], 0.012); }), 0, 0.8); clipboard(k, 0.3, 0.05, 0.12, 0.8); k.at(0.72, -0.15, () => { for (let i = 0; i < 3; i++) k.box([BUS, "#3f86c4", "#5fa554"][i], -0.16 + i * 0.11, 0, -0.1, -0.07 + i * 0.11, 0.3, 0.12); }, 0, 0.8); mug(k, BUS, -0.15, 0.22, 0.8); },
      ticket: () => { k.soft(BUS, -0.4, 0, -0.34, 0.4, 1.6, 0.34, 0.08).box("#9fe0f5", -0.27, 1.08, 0.34, 0.27, 1.42, 0.35, { glow: true }).box("#f2c230", -0.27, 0.8, 0.34, 0.03, 0.98, 0.37).box(INK, 0.1, 0.8, 0.34, 0.27, 0.98, 0.36).box(INK, -0.2, 0.45, 0.34, 0.2, 0.62, 0.36).box("#fff3c9", -0.09, 0.4, 0.34, 0.09, 0.56, 0.42); for (let i = 0; i < 3; i++) k.box([WHITE, "#5fb36a", "#d43c34"][i], -0.22 + i * 0.16, 1.13, 0.35, -0.1 + i * 0.16, 1.2, 0.356); k.box(WHITE, -0.34, 1.5, 0.3, 0.34, 1.56, 0.35); },
    });
    // Route map over the desk, lockers either side, uniform rail.
    k.at(4.4, 1.12, () => cityMap(k, 5.6, 1.2, [BUS, "#3f86c4", "#5fa554", "#f2a541"], NAVY), 0, 1.85);
    place(k, 1, 1, 3, 1, () => lockers(k, 4, ["#4f7196", "#5c80a7"], 2.9, 1.15)); place(k, 4, 1, 3, 1, () => { cabinet(k, 3, "#4f7196", "#dfe3e8", 0.78); for (let i = 0; i < 9; i++) k.box([BUS, "#f2c230", "#5fa554", "#3f86c4"][i % 4], -1.3 + i * 0.13, 0.85, -0.2, -1.2 + i * 0.13, 1.1, 0.1); });
    place(k, 12, 1, 5, 1, () => { for (const x of [-2.2, 2.2]) k.bar(STEEL, [x, 0, 0], [x, 1.7, 0], 0.035); k.bar(STEEL, [-2.2, 1.7, 0], [2.2, 1.7, 0], 0.035); for (let i = 0; i < 9; i++) { const x = -1.9 + i * 0.47; k.bar(STEEL, [x, 1.7, 0], [x, 1.6, 0], 0.012).soft(i % 3 === 2 ? "#e6f23a" : NAVY, x - 0.17, 0.85, -0.11, x + 0.17, 1.58, 0.11, 0.06); if (i % 3 === 2) k.box(WHITE, x - 0.17, 1.1, 0.11, x + 0.17, 1.18, 0.12); else k.box(BUS, x - 0.03, 1.15, 0.11, x + 0.03, 1.5, 0.12); } for (let i = 0; i < 6; i++) k.box(INK, -1.9 + i * 0.7, 0, -0.1, -1.68 + i * 0.7, 0.14, 0.24); });
    // Bus stop with a bench under its shelter; tyres and cones; a model of the seats.
    place(k, 13, 10, 3, 2, () => { for (const x of [-1.3, 1.3]) k.box("#39424f", x - 0.04, 0, -0.75, x + 0.04, 1.6, -0.67); k.box("#bfe0ef", -1.26, 0.35, -0.73, 1.26, 1.5, -0.7).box(BUS, -1.45, 1.6, -0.85, 1.45, 1.72, -0.2).box(WOOD, -1.0, 0.42, -0.6, 1.0, 0.5, -0.2).box("#39424f", -0.8, 0, -0.5, -0.72, 0.42, -0.3).box("#39424f", 0.72, 0, -0.5, 0.8, 0.42, -0.3).cyl(STEEL, 1.2, 0.5, 0, 1.75, 0.04).box("#39424f", -0.1, 0.65, -0.7, 0.55, 1.35, -0.68).box("#ffe9b8", -0.05, 0.7, -0.68, 0.5, 1.3, -0.675, { glow: true }); });
    k.moving(15.7, 1.5, 11.5, (m) => { m.box(BUS, 0.04, 0, -0.025, 0.62, 0.58, 0.025).soft(WHITE, 0.12, 0.16, 0.02, 0.54, 0.46, 0.04, 0.05).box(NAVY, 0.16, 0.3, 0.04, 0.5, 0.41, 0.05); for (const q of [0.22, 0.44]) drum(m, NAVY, q, 0.16, 0.035, 0.05, 0.03); }, (o, t) => { o.rotation.y = -0.15 + Math.sin(t * 0.7) * 0.25; });
    place(k, 2, 10, 3, 2, () => { for (const x of [-0.95, 0.05]) k.at(x, -0.1, () => { k.soft("#2f62b8", -0.42, 0.34, -0.3, 0.42, 0.52, 0.32).soft("#2f62b8", -0.42, 0.5, -0.42, 0.42, 1.15, -0.22); for (const q of [-0.21, 0.21]) for (let i = 0; i < 3; i++) k.box(i % 2 ? "#f2c230" : BUS, q - 0.12, 0.62 + i * 0.16, -0.22, q + 0.12, 0.7 + i * 0.16, -0.21); k.bar("#f2c230", [-0.4, 1.15, -0.32], [0.4, 1.15, -0.32], 0.035).box(INK, -0.36, 0, -0.2, -0.28, 0.34, 0.2).box(INK, 0.28, 0, -0.2, 0.36, 0.34, 0.2); }); k.at(1.05, 0, () => { for (let i = 0; i < 3; i++) k.cyl("#2a2d34", 0, 0, i * 0.24, i * 0.24 + 0.22, 0.38, 0.38, undefined, 14).cyl("#4a4f59", 0, 0, i * 0.24 + 0.22, i * 0.24 + 0.225, 0.2); }); });
    place(k, 3, 6, 2, 1, () => { k.box("#4f7196", -0.8, 0, -0.35, 0.8, 0.5, 0.35).box("#8fa8c0", -0.8, 0.5, -0.35, 0.8, 0.55, 0.35); k.soft("#f2c230", -0.7, 0.55, -0.2, -0.2, 0.85, 0.2, 0.04); hose(k, INK, [[-0.45, 0.85, 0], [-0.1, 1.05, 0.05], [0.2, 0.75, 0.1], [0.5, 0.6, 0]], 0.03); k.cyl("#d43c34", 0.45, -0.05, 0.55, 0.9, 0.12); });
    place(k, 16, 5, 1, 3, () => { shelves(k, 3, 1.4, 3, "#59626e", "#dfe3e8", (x, y, l, r) => { if (l === 0) tyre(k, x, y + 0.18, 0, 0.18, "z", STEEL, 0.3); else if (r > 0.5) bottle(k, "#3f86c4", x, y, 0.1, 0.3, INK, 0.08); else parcel(k, 0.28, 0.22, 0.4, "#7f97a8", x, y); }, 0.4); for (let i = 0; i < 4; i++) parcel(k, 0.5, 0.28 + (i % 2) * 0.1, 0.5, ["#7f97a8", CARD][i % 2], -1.1 + i * 0.73, 1.4); }, -Math.PI / 2);
    for (const [x, z] of [[8, 5.4], [11, 5.4]]) cone(k, x, z);
    serviceCounter(k, NAVY, "#f4f1e6", () => { k.at(-0.6, 0, () => { monitor(k); keyboard(k); }); papers(k, 0.6, 0); }, () => { k.at(-0.6, 0, () => { k.soft(BUS, -0.4, 0.05, -0.14, 0.4, 0.42, 0.14, 0.04).box("#d3edf6", -0.34, 0.26, 0.14, 0.34, 0.37, 0.145).box("#d3edf6", -0.34, 0.12, 0.14, 0.2, 0.22, 0.145); for (const x of [-0.24, 0.24]) drum(k, INK, x, 0.06, 0.1, 0.06, 0.1); }); for (let i = 0; i < 4; i++) k.box(["#f2c230", WHITE, "#5fa554", BUS][i], 0.4 + i * 0.2, 0, -0.1, 0.54 + i * 0.2, 0.22, 0.02); }, (w) => stripes(k, BUS, WHITE, -w / 2 + 0.05, 0.3, w / 2 - 0.05, 0.42, 0.4, 2));
    title(k, "THAMESIDE BUSES", 4.4, BUS, "#ffffff", 3.6, WHITE); wallClock(k, 13, 2.35, 1);
  },
});

const CAB = "#1f242c", YELLOW = "#f6c90e";
export const taxiDriver: RoleDesign = (map) => ({
  floor: (x, z) => (x > 5 && x < 12 && z < 4 ? "#6a727b" : ((x + z) % 2 ? "#e9dfc6" : "#3a4048")), wall: "#f7e9b8", skirting: CAB, dado: { colour: CAB, height: 0.9, rail: YELLOW },
  furnish(k) {
    // A gleaming black cab in the bay, its light on.
    k.box("#2f353d", 6.95, 0, 1, 11.05, 2.45, 1.14).box(YELLOW, 6.8, 0, 1, 6.98, 2.5, 1.2).box(YELLOW, 11.02, 0, 1, 11.2, 2.5, 1.2).box(YELLOW, 6.8, 2.38, 1, 11.2, 2.55, 1.2); for (let i = 0; i < 6; i++) k.box("#444c56", 7, 0.35 + i * 0.34, 1.14, 11, 0.39 + i * 0.34, 1.16);
    k.rug("#8b949d", 7, 1.1, 11, 4);
    k.at(9, 2.6, () => {
      k.soft(CAB, -1.75, 0.34, -0.8, 1.75, 0.95, 0.8, 0.2).soft("#5f8aa6", -1.25, 0.92, -0.7, 0.85, 1.55, 0.7, 0.24).soft(CAB, -1.12, 1.48, -0.64, 0.7, 1.64, 0.64, 0.12).box("#4a5058", -1.6, 0.22, -0.74, 1.6, 0.36, 0.74);
      for (const x of [-0.72, 0.02]) k.box(CAB, x - 0.05, 0.9, 0.62, x + 0.05, 1.52, 0.72); for (const x of [-0.72, 0.02, 0.8]) k.box("#4a5058", x - 0.01, 0.42, 0.8, x + 0.01, 0.92, 0.808); for (const x of [-0.6, 0.14]) k.box(STEEL, x, 0.76, 0.8, x + 0.2, 0.8, 0.83); k.box(YELLOW, -1.6, 0.52, 0.8, 1.6, 0.57, 0.81);
      for (const z of [-0.55, 0.55]) { drum(k, "#fff3c9", 1.74, 0.68, z, 0.14, 0.08, "x", true); k.box("#d43c34", -1.77, 0.58, z - 0.1, -1.72, 0.76, z + 0.1, { glow: true }); } k.box(STEEL, 1.72, 0.42, -0.32, 1.78, 0.86, 0.32); for (const x of [-1.08, 1.08]) for (const z of [-0.68, 0.7]) tyre(k, x, 0.33, z, 0.33, "z", STEEL, 0.22);
    });
    k.moving(9.0, 1.66, 2.6, (m) => { m.soft("#ffa928", -0.42, 0, -0.14, 0.42, 0.26, 0.14, 0.05, { glow: true }); m.sign("TAXI", 0, 0.13, 0.15, { bg: "#ffb636", fg: "#1f242c", w: 0.66, h: 0.2 }); }, (o, t) => { o.scale.setScalar(1 + Math.max(0, Math.sin(t * 3)) * 0.08); });
    stations(k, map, {
      dispatch: () => { table(k, 3, "#6d4b33", CAB, 0.72, 0.9); for (const [x, c] of [[-0.95, "#c9f2d8"], [-0.3, "#ffe9a8"]] as const) k.at(x, -0.14, () => monitor(k, 0.6, 0.42, c, 0.12, () => { for (let i = 0; i < 4; i++) k.box([CAB, "#d43c34", CAB, "#3f86c4"][i], -0.22, 0.1 - i * 0.07, 0, -0.02 + k.chance(i, x) * 0.2, 0.13 - i * 0.07, 0.004); }), 0, 0.8); k.at(-0.6, 0.0, () => keyboard(k), 0, 0.8); k.at(0.4, 0.05, () => { k.cyl(CAB, 0, 0, 0, 0.05, 0.14).bar(STEEL, [0, 0.05, 0], [0.06, 0.42, 0.04], 0.018).ball(CAB, 0.07, 0.46, 0.05, 0.08); }, 0, 0.8); k.at(0.95, 0, () => { k.soft("#d43c34", -0.22, 0, -0.18, 0.22, 0.16, 0.2, 0.05); k.cyl(WHITE, 0, 0.04, 0.16, 0.17, 0.1); }, 0, 0.8); },
      meter: () => { cabinet(k, 1, CAB, YELLOW); k.at(0, 0, () => { k.soft("#2f353d", -0.4, 0, -0.24, 0.4, 0.62, 0.2, 0.05).box(INK, -0.33, 0.3, 0.2, 0.33, 0.54, 0.21).box(YELLOW, -0.4, 0.62, -0.2, 0.4, 0.68, 0.16); for (let i = 0; i < 4; i++) drum(k, ["#5fb36a", YELLOW, "#d43c34", "#3f86c4"][i], -0.25 + i * 0.165, 0.15, 0.21, 0.055, 0.05); k.sign("£12.40", 0, 0.42, 0.22, { bg: "#14181c", fg: "#ff5a3c", w: 0.6, h: 0.2 }); }, 0, 0.85); },
    });
    k.moving(6.45, 1.0, 2.5, (m) => m.box("#2f353d", -0.2, 0, -0.06, 0.2, 0.09, 0.06).box("#2f353d", -0.24, -0.05, -0.07, -0.12, 0.07, 0.07).box("#2f353d", 0.12, -0.05, -0.07, 0.24, 0.07, 0.07), (o, t) => { o.rotation.z = Math.sin(t * 2) > 0.6 ? Math.sin(t * 50) * 0.09 : 0; });
    // The city map with lights for every cab out on a job; key hooks and pigeonholes.
    k.at(3.9, 1.12, () => cityMap(k, 5.2, 1.25, [YELLOW, "#d43c34", "#3f86c4"], CAB), 0, 1.75); [[2.2, 1.95], [3.6, 1.55], [5.4, 2.05]].forEach(([x, y], i) => k.moving(x, y, 1.24, (m) => m.ball(["#ffdf3a", "#ff5148", "#4fe08a"][i], 0, 0, 0, 0.09, 1, { glow: true }), (o, t) => { o.scale.setScalar(0.7 + Math.abs(Math.sin(t * 2 + i * 1.3)) * 0.6); o.position.x = x + Math.sin(t * 0.3 + i) * 0.35; }));
    place(k, 1, 1, 6, 1, () => { cabinet(k, 6, CAB, "#e8dcc0", 0.7); for (let i = 0; i < 7; i++) papers(k, -2.6 + i * 0.4, 0, 0.77, i % 2 ? YELLOW : WHITE); });
    place(k, 11, 1, 6, 1, () => { cabinet(k, 6, CAB, "#e8dcc0", 0.7); k.box("#6d4b33", -2.6, 0.77, -0.4, 2.6, 1.95, -0.32); for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) { const x = -2.35 + i * 0.52, y = 1.72 - r * 0.5; k.ring(STEEL, x, y, -0.29, 0.05, 0.012).box([YELLOW, "#d43c34", "#3f86c4", "#5fa554"][(i + r) % 4], x - 0.05, y - 0.25, -0.31, x + 0.05, y - 0.07, -0.27); } });
    place(k, 1, 5, 1, 3, () => { k.box("#6d4b33", -1.4, 0, -0.45, 1.4, 1.3, 0.1); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = -1.33 + i * 0.45, y = 0.12 + r * 0.38; k.box("#3b281b", x, y, 0.1, x + 0.4, y + 0.32, 0.105); if (k.chance(i, r) > 0.35) k.box(r % 2 ? WHITE : "#ffe9a8", x + 0.05, y, 0.1, x + 0.34, y + 0.1 + k.chance(i, r, 2) * 0.12, 0.22); } for (let i = 0; i < 3; i++) k.cyl(YELLOW, -0.8 + i * 0.7, -0.15, 1.3, 1.36, 0.17).ball(CAB, -0.8 + i * 0.7, 1.38, -0.15, 0.15, 0.6); }, Math.PI / 2);
    // Drivers' break table, sofa, and a yellow minicab waiting outside the counter.
    place(k, 12, 5, 2, 1, () => { k.cyl(CAB, 0, 0, 0, 0.6, 0.06).cyl(CAB, 0, 0, 0, 0.05, 0.28).cyl("#6d4b33", 0, 0, 0.6, 0.66, 0.46, 0.46, undefined, 16); mug(k, YELLOW, -0.16, 0.08, 0.66); mug(k, "#d43c34", 0.2, -0.05, 0.66); k.cyl(WHITE, 0.02, 0.22, 0.66, 0.68, 0.12).ring("#d8a45a", 0.02, 0.71, 0.22, 0.06, 0.03, true); for (const s of [-1, 1]) k.at(s * 0.75, 0, () => officeChair(k, YELLOW), s * -Math.PI / 2, 0, 0.9); });
    place(k, 13, 10, 3, 2, () => { car(k, { paint: YELLOW, stripe: CAB, extra: () => { for (let i = 0; i < 14; i++) k.box(i % 2 ? WHITE : CAB, -1.3 + i * 0.186, 0.44, 0.652, -1.114 + i * 0.186, 0.53, 0.656); k.soft(WHITE, -0.42, 1.2, -0.12, 0.02, 1.36, 0.12, 0.03, { glow: true }).box(CAB, -0.34, 1.25, 0.12, -0.06, 1.32, 0.125); } }); });
    k.at(2, 11, () => sofa(k, 3, "#6d4b33", "#96683f"));
    serviceCounter(k, CAB, YELLOW, () => { k.at(-0.7, 0, () => { monitor(k); keyboard(k); }); clipboard(k, 0.6, 0, 0.15); }, () => { k.at(-0.7, 0, () => { k.cyl("#d6a85a", 0, 0, 0, 0.03, 0.12).ball("#e6c06a", 0, 0.05, 0, 0.1, 0.8); }); for (let i = 0; i < 5; i++) k.box(i % 2 ? CAB : WHITE, 0.2 + i * 0.16, 0, -0.08, 0.32 + i * 0.16, 0.14, 0.06); }, (w) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 18; i++) k.box((i + r) % 2 ? YELLOW : CAB, -w / 2 + 0.05 + (i * (w - 0.1)) / 18, 0.3 + r * 0.14, 0.4, -w / 2 + 0.05 + ((i + 1) * (w - 0.1)) / 18, 0.44 + r * 0.14, 0.415); });
    title(k, "KNOWLEDGE CABS", 9, CAB, "#ffd83a", 3.6, YELLOW); wallClock(k, 16.3, 2.45, 1);
  },
});
