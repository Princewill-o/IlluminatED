import type { RoomDesign, RoomKit } from "./kit";
import { bin, bookcase, counter, sofa, wallClock, wallSign } from "./props";
import { doctor, firefighter, nurse, police, security, teacher } from "./roles-care";
import { cashier, pizzaChef, stocker, waiter } from "./roles-food";
import { cabinet, stations, till } from "./roles-shared";
import { builder, cleaner, fisher, gardener, mechanic, warehouse } from "./roles-trades";
import { busDriver, deliveryDriver, taxiDriver } from "./roles-transport";

import type { WorldMap } from "@/game/core/world";

/** The 20 training workplaces (role-*): each looks like the job it teaches. */

/** A barber's chair facing the mirror: hydraulic base, footrest, arms and headrest. */
function barberChair(k: RoomKit, colour: string) {
  k.cyl("#c9d0d8", 0, 0, 0, 0.06, 0.28, 0.24).cyl("#aeb6c0", 0, 0, 0.06, 0.34, 0.07);
  k.soft(colour, -0.27, 0.34, -0.26, 0.27, 0.48, 0.26).soft(colour, -0.25, 0.48, 0.16, 0.25, 1.0, 0.3).soft(colour, -0.13, 1.02, 0.18, 0.13, 1.18, 0.28);
  for (const x of [-0.31, 0.25]) k.box("#c9d0d8", x + 0.01, 0.48, -0.2, x + 0.05, 0.62, 0.2).soft(colour, x, 0.62, -0.24, x + 0.07, 0.68, 0.22, 0.02);
  k.box("#c9d0d8", -0.16, 0.12, -0.52, 0.16, 0.16, -0.36).bar("#c9d0d8", [0, 0.14, -0.4], [0, 0.34, -0.2], 0.03);
}

function barber(map: WorldMap): RoomDesign {
  const NAVY = "#24364f", CREAM = "#f4ecdd", RED = "#c43b37", OAK = "#a9774a";
  return {
    floor: (x, z) => ((x + z) % 2 ? "#f3efe6" : "#3a4350"),
    wall: CREAM, skirting: NAVY, dado: { colour: NAVY, height: 0.95, rail: "#d6b36a" },
    furnish(k) {
      const shelf = () => k.soft(OAK, -0.75, 0.5, -0.4, 0.75, 0.6, 0.12).box(NAVY, -0.7, 0, -0.34, -0.4, 0.5, 0.06).box(NAVY, 0.4, 0, -0.34, 0.7, 0.5, 0.06);
      // A lit mirror on the wall behind each station.
      for (const x of [5.5, 8.5, 11.5, 14.5]) {
        k.box("#d6b36a", x - 0.62, 1.0, 1, x + 0.62, 2.3, 1.14).box("#cfe6ef", x - 0.55, 1.07, 1.14, x + 0.55, 2.23, 1.15, { glow: true });
        for (const s of [-0.7, 0.7]) for (let i = 0; i < 4; i++) k.ball("#ffe9b8", x + s, 1.15 + i * 0.33, 1.14, 0.06, 1, { glow: true });
      }
      const bottles = (x: number) => k.cyl("#7fc4d8", x, -0.26, 0.6, 0.84, 0.06).cyl("#c9d0d8", x, -0.26, 0.84, 0.88, 0.065).cyl("#f0c14b", x + 0.16, -0.26, 0.6, 0.76, 0.045);
      stations(k, map, {
        // The backwash: a deep basin with running tap and a seat tipped back against it.
        sink: () => { k.box("#dfe4ea", -0.24, 0, -0.45, 0.24, 0.62, -0.05).soft("#fbfaf6", -0.44, 0.6, -0.5, 0.44, 0.9, 0.1, 0.12).box("#8fc4da", -0.3, 0.885, -0.4, 0.3, 0.905, -0.02).bar("#c9d0d8", [0, 0.88, -0.46], [0, 1.2, -0.44], 0.03).bar("#c9d0d8", [0, 1.2, -0.44], [0, 1.12, -0.2], 0.03).cyl("#bfe6f5", 0, -0.2, 0.9, 1.1, 0.02); k.soft(NAVY, -0.32, 0.26, 0.08, 0.32, 0.42, 0.5).box("#c9d0d8", -0.06, 0, 0.2, 0.06, 0.26, 0.34); for (const x of [-0.34, 0.34]) k.ball(x < 0 ? "#3f86c4" : RED, x, 0.95, -0.4, 0.05); },
        chair: () => barberChair(k, RED),
        clippers: () => { shelf(); bottles(-0.6); k.at(0.05, -0.08, () => { k.soft("#2b3340", -0.11, 0, -0.1, 0.11, 0.46, 0.1, 0.05).box("#d6b36a", -0.115, 0.12, -0.105, 0.115, 0.17, 0.105).box("#c9d0d8", -0.13, 0.46, -0.07, 0.13, 0.52, 0.08); for (let i = 0; i < 6; i++) k.box("#eef2f5", -0.12 + i * 0.042, 0.52, -0.05, -0.098 + i * 0.042, 0.58, 0.06); k.box(RED, -0.025, 0.26, 0.1, 0.025, 0.34, 0.115); }, 0.2, 0.6); for (let i = 0; i < 3; i++) k.box("#2b3340", 0.34 + i * 0.12, 0.6, -0.2, 0.43 + i * 0.12, 0.68 + i * 0.03, -0.05); },
        scissors: () => { shelf(); bottles(-0.6); k.at(0.05, -0.1, () => { for (const s of [-1, 1]) k.ring(RED, s * 0.12, 0.12, 0, 0.09, 0.028).bar("#c9d0d8", [s * 0.09, 0.2, 0], [-s * 0.1, 0.66, 0], 0.028); k.ball("#d6b36a", 0, 0.42, 0.02, 0.035); }, 0.1, 0.6); k.box("#2b3340", 0.36, 0.6, -0.16, 0.66, 0.64, -0.08); for (let i = 0; i < 8; i++) k.box("#2b3340", 0.37 + i * 0.036, 0.6, -0.08, 0.387 + i * 0.036, 0.63, 0.02); },
        dryer: () => { shelf(); bottles(-0.6); k.at(0.02, -0.1, () => { k.soft("#b5179e", -0.06, 0, -0.06, 0.06, 0.28, 0.06, 0.03).bar("#b5179e", [-0.2, 0.38, 0], [0.18, 0.38, 0], 0.14).bar("#2b3340", [0.18, 0.38, 0], [0.32, 0.38, 0], 0.1).ball("#b5179e", -0.2, 0.38, 0, 0.14); }, 0.25, 0.6); k.bar("#2b3340", [0.02, 0.62, 0], [0.5, 0.61, 0.04], 0.018).bar("#2b3340", [0.5, 0.61, 0.04], [0.62, 0.3, 0.14], 0.018); },
        till: () => { cabinet(k, 1, NAVY, CREAM); k.at(0, 0, () => till(k), 0, 0.85); },
      }, NAVY);
      for (const s of k.runs("t")) k.at(s.x + 0.5, s.z + 0.5, () => barberChair(k, RED));
      // Colour bar and folded towels above the basin.
      k.box(OAK, 1.3, 1.4, 1, 3.7, 1.46, 1.36).box(OAK, 1.3, 1.92, 1, 3.7, 1.98, 1.36);
      for (let i = 0; i < 9; i++) k.cyl(["#8a5aa8", "#d9713c", "#4b9a8d", "#c9507a"][i % 4], 1.5 + i * 0.25, 1.24, 1.98, 2.21, 0.07).cyl("#2b3340", 1.5 + i * 0.25, 1.24, 2.21, 2.27, 0.035);
      for (let i = 0; i < 8; i++) k.soft([CREAM, "#fff", RED, "#fff", NAVY][i % 5], 1.4 + i * 0.28, 1.46, 1.12, 1.64 + i * 0.28, 1.7, 1.36, 0.03);
      // The till, waiting sofa, magazines and towels.
      for (const s of k.runs("r")) k.at(s.x, s.z, () => {
        if (s.w < 2) return;
        counter(k, s.w, s.d, NAVY, "#f4ecdd");
        for (let i = 0; i < s.w * 3; i++) k.box(i % 2 ? RED : "#fbfaf6", 0.08 + i * 0.32, 0.2, 0.915, 0.24 + i * 0.32, 0.66, 0.925);
        if (s.x < 9) k.soft("#2b3340", 0.5, 0.85, 0.3, 1.0, 1.1, 0.6, 0.03).box("#8fd0f2", 0.55, 0.9, 0.29, 0.95, 1.05, 0.3, { glow: true });
        else for (let i = 0; i < 3; i++) k.cyl(["#d6b36a", "#24364f", "#c43b37"][i], 0.6 + i * 0.24, 0.45, 0.85, 1.05, 0.07);
      });
      for (const s of k.runs("s").filter((r) => r.z > 4)) k.at(s.x, s.z, () => sofa(k, s.w, "#7a4a34", "#94603f"));
      for (const s of k.runs("o")) k.at(s.x, s.z, () => { k.soft(OAK, 0.1, 0.3, 0.15, s.w - 0.1, 0.38, 0.85).box("#2b3340", 0.25, 0, 0.3, 0.32, 0.3, 0.7).box("#2b3340", s.w - 0.32, 0, 0.3, s.w - 0.25, 0.3, 0.7); k.box(RED, 0.4, 0.38, 0.3, 0.72, 0.4, 0.66).box("#4b7fa8", 1.0, 0.38, 0.36, 1.32, 0.41, 0.72); });
      for (const s of k.runs("b")) k.at(s.x + 1, s.z, () => bookcase(k, s.d, OAK, 1.7), -Math.PI / 2);
      k.at(3.9, 2.4, () => bin(k)); k.rug("#8d3532", 12.6, 8.4, 16.4, 12.6);
      // Swept hair on the floor, and the turning pole by the door.
      for (let i = 0; i < 14; i++) k.box(["#5b3a26", "#2b2320", "#b98a4a"][i % 3], 7 + (i * 1.37) % 7, 0.011, 4.2 + (i * 0.73) % 1.6, 7.12 + (i * 1.37) % 7, 0.018, 4.24 + (i * 0.73) % 1.6);
      for (const x of [7, 13]) {
        k.box("#d6b36a", x - 0.14, 1.0, 1, x + 0.14, 1.1, 1.3).box("#d6b36a", x - 0.14, 2.12, 1, x + 0.14, 2.22, 1.3);
        k.moving(x, 1.1, 1.16, (m) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const a = ((j + i * 0.5) / 8) * Math.PI * 2; m.at(Math.sin(a) * 0.085, Math.cos(a) * 0.085, () => m.box(["#fbfaf6", RED, "#fbfaf6", "#2f62b8"][j % 4], -0.036, i * 0.127, -0.02, 0.036, i * 0.127 + 0.127, 0.02), a); } }, (o, t) => { o.rotation.y = t * 1.6; });
      }
      wallSign(k, map.name.split(" · ")[0].toUpperCase(), 9.5, 2.6, 1, { bg: NAVY, fg: "#f0d89c", w: 4.6, h: 0.5 }, "#d6b36a");
      wallClock(k, 16.4, 2.3, 1);
    },
  };
}

const DESIGNS: Record<string, (map: WorldMap) => RoomDesign> = {
  "role-barber": barber, "role-pizza-chef": pizzaChef, "role-waiter": waiter, "role-cashier": cashier, "role-stocker": stocker,
  "role-mechanic": mechanic, "role-builder": builder, "role-cleaner": cleaner, "role-gardener": gardener, "role-warehouse": warehouse, "role-fisher": fisher,
  "role-delivery-driver": deliveryDriver, "role-bus-driver": busDriver, "role-taxi-driver": taxiDriver,
  "role-doctor": doctor, "role-nurse": nurse, "role-police": police, "role-firefighter": firefighter, "role-teacher": teacher, "role-security": security,
};
export function design(map: WorldMap): RoomDesign | null {
  return DESIGNS[map.id]?.(map) ?? null;
}
