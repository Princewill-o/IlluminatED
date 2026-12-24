import type { RoomKit } from "./kit";
import { stool, wallClock } from "./props";
import {
  bottle, cabinet, CARD, clipboard, crate, CREAM, cutout, dome, drum, fridge, heap, INK, keyboard, lamp, monitor, mug, papers, parcel, place, type RoleDesign, serviceCounter, shelves, stations, STEEL, stripes, table, till, title, WHITE, WOOD,
} from "./roles-shared";

/** Food and shops: pizza kitchen, restaurant, supermarket tills and supermarket aisles. */

const CRUST = "#dfa65a", SAUCE = "#cf3f2c", CHEESE = "#f7d774";
function pizza(k: RoomKit, r: number, topping: "none" | "pepperoni" | "green" = "none", sauced = true) {
  k.cyl(CRUST, 0, 0, 0, 0.035, r, r * 0.97, undefined, 14);
  if (sauced) k.cyl(topping === "none" ? SAUCE : CHEESE, 0, 0, 0.035, 0.045, r * 0.84, r * 0.84, undefined, 14);
  if (topping !== "none") for (let i = 0; i < 7; i++) { const a = i * 0.9, q = i ? r * 0.55 : 0; k.cyl(topping === "pepperoni" ? "#b5312a" : i % 2 ? "#5fa554" : "#d8453a", Math.cos(a) * q, Math.sin(a) * q, 0.045, 0.06, r * 0.15, r * 0.15, undefined, 8); }
}
/** The front of a pizza box tower. */
function pizzaBoxes(k: RoomKit, n: number, x = 0, z = 0, w = 0.56) { for (let i = 0; i < n; i++) k.at(x, z, () => { k.box("#ead6b0", -w / 2, 0, -w / 2, w / 2, 0.07, w / 2).box("#c9563c", -w / 2 + 0.06, 0.02, w / 2, w / 2 - 0.06, 0.05, w / 2 + 0.004); }, (i % 3) * 0.06, i * 0.075); }
const flames = (k: RoomKit, x: number, y: number, z: number, s = 1) => {
  for (let i = 0; i < 3; i++) k.moving(x + (i - 1) * 0.2 * s, y, z - (i % 2) * 0.08, (m) => m.cyl("#ff8a2a", 0, 0, 0, 0.42 * s, 0.13 * s, 0.01, { glow: true }, 7).cyl("#ffe27a", 0, 0.06, 0, 0.24 * s, 0.08 * s, 0.01, { glow: true }, 7), (o, t) => { o.scale.set(1, 0.8 + Math.sin(t * 9 + i * 2.1) * 0.25, 1); });
};
/** A steel prep counter with one ingredient piled in a big dish and small ones behind. */
function topping(k: RoomKit, colour: string, second: string, size: number) {
  cabinet(k, 1, "#c3cbd3", "#e6ebef", 0.76);
  k.cyl("#f7f4ec", 0, 0.08, 0.83, 0.93, 0.28, 0.36, undefined, 14); heap(k, colour, 0, 0.92, 0.08, 0.3, size, second);
  for (const x of [-0.3, 0, 0.3]) k.box("#8d99a5", x - 0.12, 0.83, -0.38, x + 0.12, 0.87, -0.26).box(colour, x - 0.1, 0.87, -0.36, x + 0.1, 0.89, -0.28);
}

export const pizzaChef: RoleDesign = (map) => ({
  floor: (x, z) => ((x + z) % 2 ? "#e9d9bd" : "#c9714f"), wall: "#f6e7cd", skirting: "#8d3b2b", dado: { colour: "#fbfaf4", height: 1.1, rail: "#c9432f" },
  furnish(k) {
    // The big brick oven, arched mouth glowing, chimney up the wall.
    place(k, 7, 1, 3, 2, () => {
      k.soft("#b4553a", -1.45, 0, -0.95, 1.45, 0.72, 0.85, 0.1); dome(k, "#c9674a", 0, 0.7, -0.4, 1.28, 0.95);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) k.box(["#a2462f", "#c4694c", "#983f2a"][(i + r) % 3], -1.4 + i * 0.312 + (r % 2) * 0.06, 0.06 + r * 0.21, 0.85, -1.15 + i * 0.312 + (r % 2) * 0.04, 0.22 + r * 0.21, 0.875);
      k.box("#e6d6bd", -1.48, 0.7, 0.3, 1.48, 0.78, 0.97).box("#c9674a", -0.8, 0.78, 0.4, 0.8, 1.2, 0.86); drum(k, "#c9674a", 0, 1.2, 0.63, 0.8, 0.46);
      drum(k, "#7a2a12", 0, 1.14, 0.63, 0.56, 0.5, "z", true); k.box("#7a2a12", -0.56, 0.78, 0.4, 0.56, 1.14, 0.88, { glow: true }); k.box("#ff7a22", -0.5, 0.79, 0.84, 0.5, 0.84, 0.885, { glow: true });
      for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; k.at(0, 0.88, () => k.box(i % 2 ? "#e2a27f" : "#8d3b2b", Math.cos(a) * 0.68 - 0.09, 1.14 + Math.sin(a) * 0.68 - 0.09, 0, Math.cos(a) * 0.68 + 0.09, 1.14 + Math.sin(a) * 0.68 + 0.09, 0.03)); }
      k.box("#b4553a", -0.4, 1.7, -0.95, 0.4, 3, -0.3); k.cyl("#e8b27c", -0.95, 0.65, 0.78, 0.82, 0.22);
    });
    flames(k, 8.5, 0.84, 2.92, 1.15);
    stations(k, map, {
      dough: () => {
        table(k, 3, "#d9b17c", "#8f6644", 0.74, 0.9);
        k.cyl("#f8efdc", 0, 0.06, 0.82, 0.88, 0.32, 0.3, undefined, 14); for (const [x, z] of [[-1.15, 0.15], [-0.85, 0.2], [-1, -0.12]]) k.ball("#f3e3c4", x, 0.88, z, 0.15, 0.7);
        for (const x of [0.8, 1.12]) k.at(x, 0.1, () => { k.cyl("#f3e3c4", 0, 0, 0, 0.03, 0.17); }, 0, 0.82);
        k.bar("#a9774a", [-0.42, 0.93, 0.32], [0.42, 0.93, 0.26], 0.06).bar("#6d4b33", [-0.56, 0.93, 0.33], [0.56, 0.93, 0.25], 0.025); k.box("#fffdf6", -0.6, 0.821, -0.3, 0.6, 0.825, 0.38);
      },
      sauce: () => {
        cabinet(k, 1, "#c3cbd3", "#e6ebef", 0.76); k.cyl("#9aa5b1", 0, 0.02, 0.83, 1.12, 0.32, 0.34, undefined, 14).cyl(SAUCE, 0, 0.02, 1.12, 1.13, 0.31, 0.31, undefined, 14).ring(STEEL, 0, 1.13, 0.02, 0.33, 0.02, true);
        k.bar(STEEL, [0.05, 1.12, 0.05], [0.42, 1.42, -0.1], 0.02); for (const x of [-0.4, 0.42]) k.ball("#d94832", x, 0.89, 0.3, 0.07).ball("#5fa554", x, 0.95, 0.3, 0.025);
      },
      cheese: () => { topping(k, "#fbe9a2", CHEESE, 0.045); k.at(0.3, -0.3, () => cutout(k, "#f0b93a", [[-0.2, 0], [0.2, 0], [0.2, 0.22]], 0, 0.2), 0, 0.9); },
      pepperoni: () => { topping(k, "#b5312a", "#d2503e", 0.06); for (let i = 0; i < 3; i++) k.bar("#a02a24", [-0.35 + i * 0.12, 0.93, -0.32], [-0.3 + i * 0.12, 0.93, -0.02], 0.045); },
      mushrooms: () => { topping(k, "#ede0cb", "#d9c4a2", 0.05); k.at(0, 0.08, () => { k.cyl("#f3ead9", 0, 0, 0, 0.16, 0.05); dome(k, "#c2966b", 0, 0.14, 0, 0.15, 0.8); }, 0, 1); },
      peppers: () => { topping(k, "#5fa554", "#d8453a", 0.07); for (const [c, x] of [["#e8b32c", -0.2], ["#d8453a", 0.2]] as const) k.ball(c, x, 1.06, 0.08, 0.11, 0.9).cyl("#3f7d3c", x, 0.08, 1.13, 1.2, 0.02); },
      oven: () => {},
      box: () => { cabinet(k, 1, "#a9774a", "#f4ecdd", 0.76); pizzaBoxes(k, 4, -0.18, -0.12, 0.5); k.at(0.14, 0.16, () => { k.box("#ead6b0", -0.28, 0, -0.2, 0.28, 0.05, 0.22).box("#ead6b0", -0.28, 0.05, -0.24, 0.28, 0.5, -0.2).box("#c9563c", -0.18, 0.2, -0.2, 0.18, 0.34, -0.195); k.at(0, 0.02, () => pizza(k, 0.19, "pepperoni"), 0, 0.05); }, 0, 0.83); },
    });
    k.at(1.5, 5.5, () => pizzaBoxes(k, 6, -0.24, -0.14, 0.44), Math.PI / 2, 0.83);
    // Steel shelves of tins, oil and plates behind the line.
    const tins = (x: number, y: number, l: number, r: number) => { if (l === 0) k.box(r > 0.5 ? CARD : "#e0c79b", x - 0.14, y, -0.2, x + 0.14, y + 0.3, 0.2); else if (r > 0.6) bottle(k, "#c6b63f", x, y, 0.1, 0.34, "#5fa554", 0.07); else k.cyl(r > 0.3 ? SAUCE : "#f4ecdd", x, 0.1, y, y + 0.24, 0.1).cyl("#f4ecdd", x, 0.1, y + 0.07, y + 0.16, 0.103); };
    place(k, 1, 1, 3, 1, () => shelves(k, 3, 1.75, 4, "#8b96a3", "#c3cbd3", tins)); place(k, 4, 1, 3, 1, () => shelves(k, 3, 1.75, 4, "#8b96a3", "#c3cbd3", tins)); place(k, 10, 1, 7, 1, () => shelves(k, 7, 1.75, 4, "#8b96a3", "#c3cbd3", tins));
    for (const [x, w] of [[10, 1], [12, 2], [15, 2]]) place(k, x, 2, w, 1, () => { cabinet(k, w, "#c3cbd3", "#e6ebef", 0.76); for (let i = 0; i < w; i++) { const q = i - (w - 1) / 2; k.cyl("#f7f4ec", q, 0, 0.83, 0.9, 0.16, 0.22); heap(k, ["#3f7d3c", "#f1d28a", "#8a4f9c", "#4b7d3a"][(i + x) % 4], q, 0.9, 0, 0.18, 0.04); } });
    // The dressing island with pizzas in progress, pans hanging over it.
    place(k, 7, 5, 4, 1, () => {
      cabinet(k, 4, "#8d3b2b", "#f4ecdd", 0.76, 0.9);
      ["none", "pepperoni", "green"].forEach((t, i) => k.at(-1.25 + i * 0.95, 0.04, () => { k.cyl("#b98a5a", 0, 0, 0, 0.03, 0.38, 0.38, undefined, 14); k.at(0, 0, () => pizza(k, 0.32, t as "none"), 0, 0.03); }, 0, 0.83));
      k.cyl(STEEL, 1.55, 0, 0.83, 0.88, 0.14); k.bar("#a9774a", [1.1, 0.86, 0.3], [1.8, 0.86, 0.25], 0.03);
      k.bar(INK, [-1.6, 2.1, 0], [1.6, 2.1, 0], 0.03); for (const x of [-1.5, 1.5]) k.bar(INK, [x, 2.1, 0], [x, 3, 0], 0.015);
    });
    for (let i = 0; i < 4; i++) k.moving(7.7 + i * 0.86, 2.1, 5.5, (m) => { m.bar(INK, [0, 0, 0], [0, -0.3, 0], 0.02); drum(m, ["#b8703f", "#4a525e"][i % 2], 0, -0.52 - (i % 2) * 0.04, 0, 0.24, 0.1); drum(m, ["#d08a55", "#5d6672"][i % 2], 0, -0.52 - (i % 2) * 0.04, 0.03, 0.19, 0.06); }, (o, t) => { o.rotation.z = Math.sin(t * 1.3 + i) * 0.06; });
    // Flour sacks and tomatoes by the door; a table for people waiting.
    place(k, 2, 11, 3, 1, () => { for (const [x, h] of [[-1, 0.75], [-0.4, 0.6]]) k.soft("#ede0c4", x - 0.28, 0, -0.3, x + 0.28, h, 0.3, 0.14).box("#c9432f", x - 0.14, 0.24, 0.3, x + 0.14, 0.42, 0.306); crate(k, 0.9, 0.4, 0.7, WOOD, 0.85); heap(k, "#d94832", 0.85, 0.32, 0, 0.36, 0.1, "#e0603f"); });
    place(k, 13, 11, 3, 1, () => { k.cyl("#c9432f", 0, 0, 0.6, 0.66, 0.5, 0.5, undefined, 16).cyl(WHITE, 0, 0, 0.66, 0.67, 0.36, 0.36, undefined, 16).cyl(INK, 0, 0, 0, 0.6, 0.06); k.at(-1, 0, () => stool(k, "#c9432f")); k.at(1, 0, () => stool(k, "#c9432f")); k.at(0, 0, () => pizza(k, 0.24, "green"), 0, 0.67); mug(k, "#3f7d3c", 0.36, 0.2, 0.66); });
    serviceCounter(k, "#8d3b2b", "#f4ecdd", () => { k.at(-0.8, 0, () => till(k, "#8d3b2b")); pizzaBoxes(k, 3, 0.7); }, () => { dome(k, "#d9eef5", -0.6, 0.02, 0, 0.36, 0.7); k.at(0.5, 0, () => pizza(k, 0.34, "pepperoni")); clipboard(k, 1.15, 0.05, 0.2); }, (w) => stripes(k, "#fbfaf4", "#c9432f", -w / 2 + 0.05, 0.12, w / 2 - 0.05, 0.6, 0.4, 18));
    title(k, "VOLCANO PIZZA", 4.5, "#8d3b2b", "#ffe9b8", 3.6, "#e0b04c"); wallClock(k, 13, 2.35, 1);
  },
});

const PLUM = "#6e2f3c";
function dining(k: RoomKit, seats: "ends" | "all" = "ends") {
  k.cyl(INK, 0, 0, 0, 0.05, 0.3).cyl(INK, 0, 0, 0.05, 0.6, 0.05).cyl(CREAM, 0, 0, 0.42, 0.66, 0.68, 0.62, undefined, 16).cyl(WHITE, 0, 0, 0.66, 0.68, 0.62, 0.62, undefined, 16);
  for (const [x, z] of seats === "all" ? [[-0.36, 0], [0.36, 0], [0, 0.36], [0, -0.36]] : [[-0.36, 0], [0.36, 0]]) k.cyl("#cfe0e8", x, z, 0.68, 0.69, 0.16, 0.16, undefined, 12).cyl("#c9503c", x, z, 0.69, 0.71, 0.09);
  k.cyl("#e0b04c", 0, 0, 0.68, 0.74, 0.06).cyl("#fff6df", 0, 0, 0.74, 0.92, 0.035).ball("#ffb43a", 0, 0.97, 0, 0.045, 1.4, { glow: true });
  for (const s of [-1, 1]) k.at(s * 0.98, 0, () => { k.soft(PLUM, -0.24, 0.36, -0.24, 0.24, 0.46, 0.24).box("#7a4d31", s > 0 ? 0.19 : -0.25, 0.4, -0.22, s > 0 ? 0.25 : -0.19, 1.0, 0.22); for (const x of [-0.2, 0.16]) for (const z of [-0.2, 0.16]) k.box("#7a4d31", x, 0, z, x + 0.05, 0.38, z + 0.05); });
}
export const waiter: RoleDesign = (map) => ({
  floor: (x, z) => ["#a8724a", "#9c6842", "#b27c53"][(z + (x % 5 === z % 5 ? 1 : 0)) % 3], wall: "#efd9b8", skirting: "#5a2a30", dado: { colour: "#7d3f43", height: 1.0, rail: "#d6a85a" }, window: "#4a5a92",
  furnish(k) {
    // The kitchen seen through a wide serving hatch.
    place(k, 6, 1, 6, 1, () => {
      k.box("#fbfaf4", -3, 0, -0.5, 3, 0.78, 0.45).box("#33231d", -2.8, 0.78, -0.48, 2.8, 1.9, -0.42).box("#ffcf87", -2.7, 0.9, -0.42, 2.7, 1.8, -0.4, { glow: true }).box("#7a4d31", -3, 1.9, -0.5, 3, 2.25, 0.5).box("#7a4d31", -3, 0.78, -0.5, -2.8, 1.9, 0.5).box("#7a4d31", 2.8, 0.78, -0.5, 3, 1.9, 0.5);
      for (let i = 0; i < 5; i++) k.bar(INK, [-2 + i, 1.9, 0.3], [-2 + i, 1.72, 0.3], 0.012).cyl("#c9503c", -2 + i, 0.3, 1.58, 1.74, 0.17, 0.06).ball("#fff1c4", -2 + i, 1.58, 0.3, 0.07, 1, { glow: true });
      for (const x of [-2.2, -1.6, 1.7, 2.3]) k.cyl("#59626e", x, -0.25, 0.8, 1.1, 0.2).ring(STEEL, x, 1.1, -0.25, 0.2, 0.02, true);
      stripes(k, "#c9503c", "#fbfaf4", -3, 2.0, 3, 2.24, 0.5, 20);
    });
    stations(k, map, {
      menus: () => { k.soft("#7a4d31", -0.42, 0, -0.35, 0.42, 0.7, 0.3); k.at(0, 0.05, () => { for (let i = 0; i < 3; i++) k.at(-0.27 + i * 0.27, 0, () => { k.box(PLUM, -0.12, 0, -0.02, 0.12, 0.42, 0.02).box("#f6e7cd", -0.085, 0.24, 0.02, 0.085, 0.34, 0.025); for (let j = 0; j < 3; j++) k.box("#e0b04c", -0.07, 0.06 + j * 0.05, 0.02, 0.07, 0.075 + j * 0.05, 0.025); }); k.box("#5b3a26", -0.42, 0, 0.03, 0.42, 0.06, 0.1); }, 0, 0.7); },
      drinks: () => fridge(k, 1, "#c9503c", (x, y, l, r) => bottle(k, ["#f2d24e", "#e7793b", "#9bd05e", "#c23c52"][l], x, y, 0.1, 0.34, WHITE, 0.07 + r * 0.01), 1.95, 4, 0.19),
      pass: () => { k.box(STEEL, -0.5, 0.78, -0.5, 0.5, 0.85, 0.48).box("#fbfaf4", -0.5, 0, -0.5, 0.5, 0.78, 0.4); for (const [x, t] of [[-0.23, "pepperoni"], [0.24, "green"]] as const) k.at(x, 0.1, () => { k.cyl(WHITE, 0, 0, 0, 0.02, 0.23, 0.23, undefined, 14); k.at(0, 0, () => pizza(k, 0.19, t), 0, 0.02); }, 0, 0.85); },
      dessert: () => {
        k.box(PLUM, -0.48, 0, -0.42, 0.48, 0.55, 0.42).soft(CREAM, -0.5, 0.55, -0.44, 0.5, 0.62, 0.44).box("#d9eef5", -0.46, 0.95, -0.4, 0.46, 0.98, 0.3, { glow: true });
        for (const x of [-0.46, 0.43]) for (const z of [-0.4, 0.27]) k.box("#d6a85a", x, 0.62, z, x + 0.03, 0.95, z + 0.03);
        ["#f3a8bd", "#8a5a3c", "#fbf3d8", "#9fd6b4"].forEach((c, i) => { const x = -0.32 + i * 0.21; k.cyl("#f6f4ee", x, 0.1, 0.62, 0.72, 0.06, 0.09); k.ball(c, x, 0.78, 0.1, 0.09); });
        k.cyl(WHITE, 0, -0.14, 0.98, 1.0, 0.2).cyl("#f3a8bd", 0, -0.14, 1.0, 1.16, 0.17).cyl(WHITE, 0, -0.14, 1.16, 1.2, 0.18).ball("#c22f3a", 0, 1.24, -0.14, 0.05);
      },
      till: () => { cabinet(k, 1, "#7a4d31", CREAM); k.at(0, 0, () => till(k), 0, 0.85); },
    });
    for (const x of [7, 9]) place(k, x, 2, x === 7 ? 1 : 2, 1, () => { const w = x === 7 ? 0.5 : 1; k.box(STEEL, -w, 0.78, -0.5, w, 0.85, 0.48).box("#fbfaf4", -w, 0, -0.5, w, 0.78, 0.4); for (let i = 0; i < 4; i++) k.cyl(WHITE, 0, 0, 0.85 + i * 0.03, 0.87 + i * 0.03, 0.2); if (w > 0.5) k.cyl("#d9713c", 0.6, 0, 0.85, 0.93, 0.16, 0.2).cyl("#7a3a24", -0.6, 0, 0.85, 0.89, 0.2); });
    // Wine wall either side.
    for (const x of [1, 13]) place(k, x, 1, x === 1 ? 4 : 4, 1, () => shelves(k, 4, 1.5, 4, "#5b3a26", "#7a4d31", (q, y, l, r) => { if (l === 3 && r > 0.5) k.cyl("#cfe6ef", q, 0.1, y, y + 0.2, 0.05, 0.07); else bottle(k, r > 0.6 ? "#33553b" : r > 0.3 ? "#5a1f2c" : "#c6a647", q, y, 0.1, 0.3, "#d6a85a", 0.055); }, 0.2));
    for (const [x, z] of [[4, 5], [11, 5]]) place(k, x, z, 3, 2, () => dining(k, "all"));
    place(k, 13, 10, 3, 2, () => dining(k)); place(k, 2, 10, 3, 2, () => dining(k));
    serviceCounter(k, PLUM, "#d9a66b", () => { k.cyl("#33553b", -0.9, 0, 0, 0.3, 0.09).cyl("#f6e7cd", -0.9, 0, 0.1, 0.2, 0.093).ball("#4f9458", -0.9, 0.42, 0, 0.16); for (let i = 0; i < 3; i++) k.cyl("#dff0f7", 0.3 + i * 0.25, 0, 0, 0.2, 0.05, 0.07); }, () => { clipboard(k, -0.7, 0, 0.2); k.cyl("#d6a85a", 0.5, 0, 0, 0.03, 0.12); dome(k, "#e6c06a", 0.5, 0.03, 0, 0.1); });
    // Fans turning slowly, warm lamps over the tables.
    for (const x of [5.5, 12.5]) lamp(k, x, 6, "#c9503c", 2.05); 
    k.bar(INK, [9, 3, 6.4], [9, 2.6, 6.4], 0.03); k.moving(9, 2.6, 6.4, (m) => { m.cyl("#d6a85a", 0, 0, -0.08, 0.06, 0.12); for (let i = 0; i < 4; i++) m.at(0, 0, () => m.box("#7a4d31", 0.1, -0.02, -0.09, 0.85, 0.01, 0.09), (i * Math.PI) / 2); }, (o, t) => { o.rotation.y = t * 1.8; });
    k.moving(8.5, 1.02, 2.62, (m) => { for (let i = 0; i < 3; i++) m.ball("#ffffff", (i - 1) * 0.16, i * 0.12, 0, 0.05 + i * 0.01); }, (o, t) => { const f = (t * 0.5) % 1; o.scale.setScalar(0.6 + f * 0.6); o.position.y = 1.0 + f * 0.35; });
    title(k, "THE COPPER FORK", 9, PLUM, "#ffe3b0", 4.2, "#d6a85a"); wallClock(k, 15.6, 2.35, 1, "#7a4d31");
    k.rug("#8d3b45", 7.2, 10.2, 10.8, 12.9);
  },
});

const LEAF = "#2f8f5b";
const FRUIT: [string, string][] = [["#d8453a", "#e86a4a"], ["#f0a030", "#f5b64a"], ["#7cb342", "#96c65c"], ["#f3d23b", "#f8df6a"], ["#8a4f9c", "#6e3d82"]];
/** A goods shelf fill: boxes, tins and bags in cheerful packets. */
const goods = (k: RoomKit, palette: string[]) => (x: number, y: number, l: number, r: number) => { const c = palette[Math.floor(r * 31 + l) % palette.length]; if ((l + Math.floor(r * 7)) % 3 === 0) k.cyl(c, x, 0.12, y, y + 0.24, 0.1).cyl(WHITE, x, 0.12, y + 0.08, y + 0.17, 0.103); else k.box(c, x - 0.12, y, -0.05, x + 0.12, y + 0.24 + r * 0.08, 0.28).box(WHITE, x - 0.08, y + 0.08, 0.28, x + 0.08, y + 0.18, 0.285); };
const PACKETS = ["#d8453a", "#f0b030", "#3f86c4", "#5fa554", "#8a5aa8", "#e77b9b"];
const checkout = (k: RoomKit) => cabinet(k, 1, LEAF, "#e6ebef", 0.72, 0.9);
export const cashier: RoleDesign = (map) => ({
  floor: (x, z) => (z > 9 ? "#cfe3d3" : (x + z) % 2 ? "#eef1ee" : "#e2e8e4"), wall: "#eef6ee", skirting: LEAF, dado: { colour: "#bfe3c8", height: 0.9, rail: LEAF },
  furnish(k) {
    // One long checkout: conveyor, scanner, scales and card reader along the back.
    place(k, 5, 1, 12, 1, () => shelves(k, 12, 1.7, 4, "#dfe5e1", "#f6f8f6", goods(k, PACKETS), 0.33));
    place(k, 1, 1, 4, 1, () => shelves(k, 4, 1.7, 4, "#dfe5e1", "#f6f8f6", goods(k, ["#f3d23b", "#e7793b", "#c23c52"]), 0.33));
    for (const [x, w] of [[4, 1], [6, 2], [9, 2], [12, 2]]) place(k, x, 2, w, 1, () => { cabinet(k, w, LEAF, "#e6ebef", 0.72, 0.9); k.box("#2f353d", -w / 2, 0.79, -0.24, w / 2, 0.81, 0.3); });
    k.moving(6.2, 0.82, 2.5, (m) => { m.cyl("#d8453a", 0, 0, 0, 0.24, 0.1); m.box("#f0b030", 0.3, 0, -0.12, 0.54, 0.34, 0.12).ball("#7cb342", 0.8, 0.1, 0, 0.11).box("#3f86c4", 1.0, 0, -0.1, 1.2, 0.26, 0.1); }, (o, t) => { const f = (t * 0.25) % 1; o.position.x = 6.1 + f * 0.8; });
    stations(k, map, {
      scan: () => { checkout(k); k.box("#2f353d", -0.34, 0.79, -0.2, 0.34, 0.8, 0.34).box("#ff5148", -0.24, 0.8, 0.04, 0.24, 0.806, 0.1, { glow: true }).soft("#2f353d", -0.36, 0.79, -0.42, 0.36, 1.35, -0.24, 0.05).box("#ff5148", -0.22, 1.02, -0.24, 0.22, 1.06, -0.232, { glow: true }); k.at(0.02, 0.2, () => { k.box("#f0b030", -0.13, 0, -0.08, 0.13, 0.26, 0.08); for (let i = 0; i < 6; i++) k.box(INK, -0.08 + i * 0.028, 0.05, 0.08, -0.068 + i * 0.028, 0.16, 0.085); }, 0.3, 0.82); },
      scales: () => { checkout(k); k.soft("#f6f4ee", -0.3, 0.79, -0.3, 0.3, 0.95, 0.24).cyl(STEEL, 0, 0, 0.95, 1.02, 0.3, 0.34, undefined, 16); heap(k, "#d8453a", 0, 1.03, 0, 0.26, 0.09, "#7cb342"); k.box("#f6f4ee", -0.03, 0.9, -0.38, 0.03, 1.4, -0.32).soft(LEAF, -0.22, 1.36, -0.4, 0.22, 1.6, -0.3, 0.03).box("#c6f5a6", -0.17, 1.41, -0.3, 0.17, 1.55, -0.295, { glow: true }); },
      bag: () => { checkout(k); for (const [x, c] of [[-0.24, "#e7793b"], [0.22, "#3f86c4"]] as const) { k.soft(c, x - 0.19, 0.79, -0.14, x + 0.19, 1.16, 0.2, 0.03).ring(c, x, 1.18, 0.03, 0.1, 0.018); k.box(WHITE, x - 0.09, 0.9, 0.2, x + 0.09, 1.04, 0.206); } k.bar("#e2c08a", [-0.3, 1.1, 0], [-0.16, 1.44, -0.06], 0.045).ball("#7cb342", 0.24, 1.2, 0, 0.1); },
      card: () => { checkout(k); k.cyl(STEEL, 0, 0, 0.79, 0.95, 0.05); k.at(0, 0.02, () => { k.soft("#2f353d", -0.18, 0, -0.26, 0.18, 0.1, 0.28, 0.04).box("#9fe0f5", -0.13, 0.1, -0.21, 0.13, 0.112, -0.03, { glow: true }); for (let i = 0; i < 9; i++) k.box(i === 8 ? "#5fb36a" : i === 6 ? "#d8453a" : WHITE, -0.12 + (i % 3) * 0.09, 0.1, 0.02 + Math.floor(i / 3) * 0.075, -0.05 + (i % 3) * 0.09, 0.118, 0.075 + Math.floor(i / 3) * 0.075); k.box("#f0b030", -0.1, 0.03, 0.26, 0.1, 0.045, 0.44); }, 0, 0.95); },
      cash: () => { checkout(k); k.at(0, 0, () => { k.box("#2f353d", -0.42, 0, -0.36, 0.42, 0.18, 0.1).box("#59626e", -0.4, 0.02, 0.1, 0.4, 0.13, 0.44).box("#1f242b", -0.36, 0.13, 0.12, 0.36, 0.135, 0.4); ["#7fae72", "#c98e5c", "#9a86bd", "#c96a72"].forEach((c, i) => k.box(c, -0.33 + i * 0.17, 0.13, 0.14, -0.2 + i * 0.17, 0.17, 0.26)); for (let i = 0; i < 4; i++) k.cyl(i % 2 ? "#d6b04c" : "#c4ccd4", -0.26 + i * 0.17, 0.34, 0.13, 0.2, 0.05); }, 0, 0.79); k.at(0, -0.12, () => till(k, "#3d4650"), 0, 0.96); },
      receipt: () => { cabinet(k, 1, "#bfe3c8", "#f6f8f6"); k.soft("#3d4650", -0.24, 0.85, -0.3, 0.24, 1.12, 0.12).box("#1f242b", -0.15, 1.12, -0.12, 0.15, 1.125, -0.06).box(WHITE, -0.12, 1.1, -0.1, 0.12, 1.5, -0.085); for (let i = 0; i < 5; i++) k.box("#59626e", -0.08, 1.18 + i * 0.06, -0.085, 0.04 + (i % 2) * 0.04, 1.2 + i * 0.06, -0.08); k.cyl(WHITE, 0.3, 0.24, 0.85, 1.0, 0.08); },
    });
    // Fruit stands in the middle, trolleys and baskets by the door.
    for (const x of [4, 10]) place(k, x, 5, 4, 2, () => { k.box("#8f6644", -1.9, 0, -0.85, 1.9, 0.42, 0.85); for (let i = 0; i < 5; i++) for (const r of [0, 1]) { const q = -1.52 + i * 0.76, z = r ? 0.42 : -0.42, y = r ? 0.42 : 0.68; if (!r) k.box("#8f6644", q - 0.36, 0.4, z - 0.4, q + 0.36, 0.7, z + 0.4); crate(k, 0.7, 0.24, 0.72, "#d9b17c", q, y, z); heap(k, ...[FRUIT[(i + r * 2 + x) % 5][0]] as [string], q, y + 0.2, z, 0.3, 0.09, FRUIT[(i + r * 2 + x) % 5][1]); } });
    for (const x of [6, 12]) k.moving(x, 2.35, 6, (m) => { m.box(LEAF, -0.7, 0, -0.03, 0.7, 0.36, 0.03).box("#7cb342", -0.62, 0.05, 0.03, 0.62, 0.31, 0.04); m.sign(x === 6 ? "FRUIT" : "VEG", 0, 0.18, 0.05, { bg: LEAF, fg: "#fff7d6", w: 1.2, h: 0.26 }); for (const q of [-0.6, 0.6]) m.bar(INK, [q, 0.36, 0], [q, 0.65, 0], 0.01); }, (o, t) => { o.rotation.x = Math.sin(t * 1.1 + x) * 0.07; });
    place(k, 13, 10, 3, 2, () => { for (const x of [-1, 0, 1]) k.at(x * 0.85, 0, () => { for (const z of [-0.5, 0.55]) for (const q of [-0.26, 0.26]) k.cyl(INK, q, z, 0, 0.1, 0.05); for (let l = 0; l < 4; l++) { const y = 0.42 + l * 0.12, g = 0.22 + l * 0.035; k.bar(STEEL, [-g, y, -0.6], [g, y, -0.6]).bar(STEEL, [-g, y, 0.55], [g, y, 0.55]).bar(STEEL, [-g, y, -0.6], [-g, y, 0.55]).bar(STEEL, [g, y, -0.6], [g, y, 0.55]); } k.box(STEEL, -0.24, 0.38, -0.58, 0.24, 0.4, 0.53); for (const q of [-0.22, 0.22]) k.bar(STEEL, [q, 0.1, -0.5], [q, 0.42, 0.5]).bar(STEEL, [q, 0.42, 0.55], [q, 0.95, 0.7]); k.bar("#d8453a", [-0.28, 0.95, 0.7], [0.28, 0.95, 0.7], 0.04); }); });
    place(k, 2, 11, 2, 1, () => { for (const x of [-0.45, 0.45]) for (let i = 0; i < 4; i++) k.box(i % 2 ? "#d8453a" : "#e4584b", x - 0.36, i * 0.17, -0.3, x + 0.36, i * 0.17 + 0.14, 0.3); for (const x of [-0.45, 0.45]) k.bar(INK, [x - 0.3, 0.68, 0], [x + 0.3, 0.78, 0], 0.02); });
    serviceCounter(k, LEAF, "#f6f8f6", () => { k.at(-0.9, 0, () => till(k)); for (let i = 0; i < 4; i++) k.box(PACKETS[i], 0.1 + i * 0.27, 0, -0.1, 0.32 + i * 0.27, 0.2, 0.1); }, () => { k.at(-0.7, 0, () => monitor(k)); k.soft("#e7793b", 0.6, 0, -0.18, 1.0, 0.34, 0.16, 0.03); }, (w) => stripes(k, "#f3d23b", "#fbfaf4", -w / 2 + 0.05, 0.12, w / 2 - 0.05, 0.3, 0.4, 20));
    for (const [i, x] of [8.5, 11.5, 14.5].entries()) { k.bar(INK, [x, 3, 2.1], [x, 2.35, 2.1], 0.012); k.moving(x, 2.2, 2.1, (m) => m.soft(i === 1 ? "#ffd84a" : "#7be495", -0.2, -0.14, -0.06, 0.2, 0.2, 0.06, 0.05, { glow: true }), (o, t) => { o.visible = i !== 1 || Math.sin(t * 5) > -0.4; }); k.sign(String(i + 1), x, 2.23, 2.17, { bg: LEAF, fg: "#ffffff", w: 0.26, h: 0.24 }); }
    title(k, "GREENWAY MARKET", 5.5, LEAF, "#ffffff", 4.4, "#f3d23b"); wallClock(k, 1.6, 2.6, 1);
  },
});

const TEAL = "#1f7f78";
const milk = (k: RoomKit, x: number, y: number, z: number, cap = "#3f86c4") => k.soft("#fdfdfb", x - 0.075, y, z - 0.075, x + 0.075, y + 0.22, z + 0.075, 0.03).cyl(cap, x, z, y + 0.22, y + 0.28, 0.035).box(cap, x - 0.05, y + 0.05, z + 0.075, x + 0.05, y + 0.13, z + 0.08);
const loaf = (k: RoomKit, x: number, y: number, z: number, c = "#c98a45") => k.soft(c, x - 0.13, y, z - 0.09, x + 0.13, y + 0.17, z + 0.09, 0.06).box("#efd3a0", x - 0.08, y + 0.17, z - 0.02, x + 0.08, y + 0.176, z + 0.02);
const tin = (k: RoomKit, x: number, y: number, z: number, c = "#2f8f9f") => k.cyl(STEEL, x, z, y, y + 0.22, 0.09).cyl(c, x, z, y + 0.025, y + 0.195, 0.094).cyl("#f3a03b", x, z, y + 0.08, y + 0.14, 0.097);
export const stocker: RoleDesign = (map) => ({
  floor: (x, z) => (z < 4 ? "#b9bfc4" : (x + z) % 2 ? "#f3f1ea" : "#e5e9e4"), wall: (x) => (x < 9 ? "#d5dbdd" : "#eaf4f1"), skirting: TEAL, dado: { colour: "#9fc9c4", height: 0.8, rail: TEAL },
  furnish(k) {
    // Stockroom along the back, stacked high.
    const boxes = (n: number, x0: number) => { for (let i = 0; i < n; i++) { const r = k.chance(i, x0); parcel(k, 0.8, 0.5 + r * 0.1, 0.7, r > 0.5 ? CARD : "#b98a5a", (i - (n - 1) / 2) * 0.92, 0.1); parcel(k, 0.7, 0.45, 0.6, r > 0.4 ? "#d8b07c" : CARD, (i - (n - 1) / 2) * 0.92 + 0.04, 0.66 + r * 0.1); if (r > 0.35) parcel(k, 0.55, 0.4, 0.5, CARD, (i - (n - 1) / 2) * 0.92, 1.12 + r * 0.1); } };
    place(k, 1, 1, 9, 1, () => { k.box("#a67c50", -4.45, 0, -0.45, 4.45, 0.1, 0.45); boxes(9, 1); });
    place(k, 12, 1, 5, 1, () => { k.box("#a67c50", -2.45, 0, -0.45, 2.45, 0.1, 0.45); boxes(5, 4); });
    // Plastic strip door to the loading bay, strips swaying.
    k.box("#59626e", 9.95, 0, 1, 10.1, 2.3, 1.12).box("#59626e", 11.9, 0, 1, 12.05, 2.3, 1.12).box("#59626e", 9.95, 2.2, 1, 12.05, 2.4, 1.16).box("#2f3b46", 10.1, 0, 1, 11.9, 2.2, 1.03);
    k.moving(11, 2.2, 1.1, (m) => { for (let i = 0; i < 9; i++) m.box(i % 2 ? "#a9d8e0" : "#c4e8ee", -0.88 + i * 0.2, -2.1, -0.01 + (i % 2) * 0.02, -0.7 + i * 0.2, 0, 0.01 + (i % 2) * 0.02); }, (o, t) => { o.rotation.x = Math.sin(t * 1.4) * 0.035; });
    const aisle = (w: number, fill: (x: number, y: number, l: number, r: number) => void, top: string, step: number) => { shelves(k, w, 1.7, 4, "#f6f8f6", "#dfe7e5", fill, step); k.box(top, -w / 2 + 0.04, 1.7, -0.36, w / 2 - 0.04, 1.95, 0.36); };
    stations(k, map, {
      milk: () => { for (let l = 0; l < 3; l++) { const y = l * 0.42; k.box("#3f86c4", -0.42, y, -0.36, 0.42, y + 0.06, 0.36).box("#3f86c4", -0.42, y + 0.06, 0.32, 0.42, y + 0.2, 0.36).box("#3f86c4", -0.42, y + 0.06, -0.36, -0.38, y + 0.2, 0.36).box("#3f86c4", 0.38, y + 0.06, -0.36, 0.42, y + 0.2, 0.36); for (let i = 0; i < 4; i++) for (const z of l === 2 ? [-0.2, 0, 0.2] : [0.2]) milk(k, -0.28 + i * 0.187, y + 0.06, z, i % 2 ? "#3f86c4" : "#5fa554"); } },
      bread: () => { for (let l = 0; l < 4; l++) { const y = 0.12 + l * 0.32; k.box("#e0b04c", -0.45, y, -0.38, 0.45, y + 0.05, 0.38).box("#e0b04c", -0.45, y + 0.05, 0.35, 0.45, y + 0.12, 0.38); for (let i = 0; i < 3; i++) { loaf(k, -0.29 + i * 0.29, y + 0.05, 0.2, i % 2 ? "#b87333" : "#d09a52"); if (l === 3) loaf(k, -0.29 + i * 0.29, y + 0.05, -0.14, "#c98a45"); } } for (const x of [-0.45, 0.41]) for (const z of [-0.38, 0.34]) k.box(STEEL, x, 0.08, z, x + 0.04, 1.3, z + 0.04).cyl(INK, x + 0.02, z + 0.02, 0, 0.08, 0.05); },
      tins: () => { k.at(0, 0, () => { k.box("#a67c50", -0.46, 0, -0.42, 0.46, 0.1, 0.42); for (let l = 0; l < 5; l++) for (let i = 0; i < 4 - (l > 2 ? l - 2 : 0); i++) for (let j = 0; j < (l > 3 ? 2 : 3); j++) tin(k, (i - (3 - (l > 2 ? l - 2 : 0)) / 2) * 0.2, 0.1 + l * 0.225, 0.24 - j * 0.2, (i + l) % 2 ? "#2f8f9f" : "#37a0a8"); }); },
      dairy: () => fridge(k, 1, TEAL, (x, y, l, r) => (l > 1 ? milk(k, x, y, 0.16, r > 0.5 ? "#3f86c4" : "#d8453a") : void k.box(l ? "#f3d23b" : "#e77b9b", x - 0.075, y, 0.05, x + 0.075, y + 0.14 + r * 0.05, 0.24)), 1.95, 4, 0.18),
      bakery: () => {
        // Low and open, so the bread shows from any side.
        k.box("#a9774a", -0.46, 0, -0.44, 0.46, 0.5, 0.42); for (const [z, y] of [[-0.24, 0.72], [0.18, 0.5]]) { crate(k, 0.92, 0.2, 0.4, "#d9b17c", 0, y, z); for (let i = 0; i < 3; i++) loaf(k, -0.29 + i * 0.29, y + 0.12, z, (i + (z > 0 ? 1 : 0)) % 2 ? "#c98a45" : "#a9682f"); }
        for (let i = 0; i < 4; i++) k.bar("#d8a45a", [-0.3 + i * 0.2, 0.9, -0.4], [-0.26 + i * 0.2, 1.4, -0.44], 0.05);
      },
      tinned: () => aisle(1, (x, y, l, r) => { tin(k, x, y, 0.2, ["#2f8f9f", "#d8453a", "#5fa554", "#8a5aa8"][l]); if (r > 0.4) tin(k, x, y + 0.22, 0.2, ["#2f8f9f", "#d8453a", "#5fa554", "#8a5aa8"][l]); }, "#d8453a", 0.21),
      price: () => { cabinet(k, 1, TEAL, "#f6f8f6"); k.at(-0.05, 0.05, () => { k.soft("#f0a030", -0.1, 0.14, -0.28, 0.1, 0.32, 0.22, 0.05).box("#2f353d", -0.06, 0, -0.02, 0.06, 0.16, 0.12).box("#2f353d", -0.05, 0.1, 0.18, 0.05, 0.2, 0.28).box(WHITE, -0.07, 0.17, 0.22, 0.07, 0.18, 0.4); }, 0.7, 0.85); for (let i = 0; i < 4; i++) k.box("#ffe066", -0.38 + i * 0.2, 0.852, 0.26, -0.24 + i * 0.2, 0.86, 0.38); k.cyl(WHITE, 0.3, -0.2, 0.85, 0.95, 0.12).cyl("#f0a030", 0.3, -0.2, 0.85, 0.955, 0.05); },
    });
    // Shop aisles, a cage trolley half unpacked, a ladder.
    for (const [x, c] of [[4, "#e7793b"], [10, "#8a5aa8"]] as const) place(k, x, 5, 4, 1, () => { shelves(k, 4, 1.35, 3, "#f6f8f6", "#dfe7e5", goods(k, PACKETS), 0.31); k.box(c, -1.95, 1.35, -0.38, 1.95, 1.46, 0.38); for (let i = 0; i < 6; i++) parcel(k, 0.4, 0.22 + k.chance(i, x) * 0.14, 0.4, CARD, -1.6 + i * 0.64, 1.46); });
    place(k, 13, 10, 2, 2, () => { k.box("#3f86c4", -0.85, 0.12, -0.6, 0.85, 0.18, 0.6); for (const x of [-0.75, 0.75]) for (const z of [-0.5, 0.5]) k.cyl(INK, x, z, 0, 0.12, 0.07); for (let i = 0; i < 8; i++) { const x = -0.85 + i * 0.243; k.bar(STEEL, [x, 0.18, -0.6], [x, 1.5, -0.6], 0.015); } for (const x of [-0.85, 0.85]) { for (let i = 0; i < 4; i++) k.bar(STEEL, [x, 0.18, -0.6 + i * 0.4], [x, 1.5, -0.6 + i * 0.4], 0.015); for (const y of [0.8, 1.5]) k.bar(STEEL, [x, y, -0.6], [x, y, 0.6], 0.02); } k.bar(STEEL, [-0.85, 1.5, -0.6], [0.85, 1.5, -0.6], 0.02); parcel(k, 0.7, 0.45, 0.7, CARD, -0.4, 0.18); parcel(k, 0.65, 0.35, 0.7, "#b98a5a", 0.4, 0.18); parcel(k, 0.6, 0.35, 0.6, "#d8b07c", -0.4, 0.63); });
    place(k, 2, 11, 2, 1, () => { for (let i = 0; i < 3; i++) k.box(WHITE, -0.7 + i * 0.4, 0, -0.2, -0.36 + i * 0.4, 0.55 + i * 0.12, 0.2).box(PACKETS[i], -0.68 + i * 0.4, 0.3, 0.2, -0.38 + i * 0.4, 0.5, 0.21); for (const z of [-0.25, 0.25]) for (const x of [0.55, 0.9]) k.bar("#f0a030", [x, 0, z], [0.72, 1.4, z * 0.3], 0.025); for (let i = 1; i < 5; i++) k.box("#f0a030", 0.56 + i * 0.025, i * 0.27, 0.22 - i * 0.03, 0.88 - i * 0.025, i * 0.27 + 0.03, 0.3 - i * 0.03); });
    serviceCounter(k, TEAL, "#f6f8f6", () => { k.at(-0.7, 0, () => { monitor(k, 0.56, 0.38, "#bff0d8", 0.12, () => { for (let i = 0; i < 4; i++) k.box(i % 2 ? TEAL : "#f0a030", -0.2, 0.08 - i * 0.07, 0, -0.02 + i * 0.05, 0.12 - i * 0.07, 0.004); }); keyboard(k); }); papers(k, 0.5, 0); }, () => { clipboard(k, -0.6, 0, -0.2); for (let i = 0; i < 4; i++) tin(k, 0.2 + i * 0.22, 0, 0); }, (w) => stripes(k, "#9fc9c4", "#f6f8f6", -w / 2 + 0.05, 0.12, w / 2 - 0.05, 0.3, 0.4, 12));
    k.moving(3.2, 2.62, 1.08, (m) => m.box("#ff9f2e", -0.12, 0, 0, 0.12, 0.2, 0.12, { glow: true }), (o, t) => { o.scale.y = 0.7 + Math.abs(Math.sin(t * 2)) * 0.5; });
    for (const [x, s] of [[6, "PASTA AND RICE"], [12, "CEREAL"]] as const) k.moving(x, 2.7, 5.5, (m) => { m.sign(s, 0, -0.2, 0.03, { bg: "#f0a030", fg: "#3a2a10", w: 1.7, h: 0.34 }); m.box("#c97f1c", -0.9, -0.4, -0.02, 0.9, 0, 0.02); for (const q of [-0.8, 0.8]) m.bar(INK, [q, 0, 0], [q, 0.3, 0], 0.01); }, (o, t) => { o.rotation.x = Math.sin(t + x) * 0.06; });
    title(k, "STOCKROOM", 6.5, TEAL, "#ffffff", 3, "#f0a030");
  },
});
