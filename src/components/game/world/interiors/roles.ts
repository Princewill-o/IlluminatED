import type { RoomDesign, RoomKit } from "./kit";
import { bin, bookcase, counter, plant, sofa, wallClock, wallSign } from "./props";

import type { WorldMap } from "@/game/core/world";

/** The 25 training workplaces (role-*): each looks like the job it teaches. */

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
      // Cutting stations along the back wall: a lit mirror, a shelf of tools and the chair's footrest space.
      for (const s of k.runs("d")) k.at(s.x + 0.5, s.z, () => {
        k.soft(OAK, -0.75, 0.5, 0.1, 0.75, 0.6, 0.62).box(NAVY, -0.7, 0, 0.16, -0.4, 0.5, 0.56).box(NAVY, 0.4, 0, 0.16, 0.7, 0.5, 0.56);
        k.box("#d6b36a", -0.62, 0.82, -0.98, 0.62, 2.12, -0.92).box("#cfe6ef", -0.55, 0.89, -0.92, 0.55, 2.05, -0.91, { glow: true });
        for (const x of [-0.7, 0.7]) for (let i = 0; i < 4; i++) k.ball("#ffe9b8", x, 1.0 + i * 0.33, -0.9, 0.06, 1, { glow: true });
        k.cyl("#7fc4d8", -0.5, 0.34, 0.6, 0.84, 0.06).cyl("#c9d0d8", -0.5, 0.34, 0.84, 0.88, 0.065).cyl(RED, -0.3, 0.3, 0.6, 0.78, 0.04).cyl("#f0c14b", -0.18, 0.36, 0.6, 0.74, 0.04);
        k.soft("#2b3340", 0.2, 0.6, 0.24, 0.42, 0.68, 0.4, 0.02).bar("#c9d0d8", [0.5, 0.61, 0.3], [0.62, 0.61, 0.46], 0.012);
      });
      for (const s of k.runs("t")) k.at(s.x + 0.5, s.z + 0.5, () => barberChair(k, RED));
      // Backwash basin with its reclining seat, then the colour bar.
      for (const s of k.runs("s").filter((r) => r.z < 4)) k.at(s.x + 0.5, s.z + 0.5, () => {
        k.soft("#fbfaf6", -0.36, 0.5, -0.46, 0.36, 0.78, 0.02, 0.1).box("#9fb4c0", -0.24, 0.76, -0.36, 0.24, 0.785, -0.08).bar("#c9d0d8", [0.2, 0.78, -0.4], [0.05, 0.98, -0.28], 0.02);
        k.box("#dfe4ea", -0.2, 0, -0.4, 0.2, 0.5, -0.06).soft(NAVY, -0.3, 0.26, 0.04, 0.3, 0.4, 0.46);
      });
      for (const s of k.runs("k")) k.at(s.x, s.z, () => {
        counter(k, s.w, 0.9, OAK, "#efe7d8", 0.7);
        for (let i = 0; i < 4; i++) k.cyl(["#8a5aa8", "#d9713c", "#4b9a8d", "#c9507a"][i], 0.18 + i * 0.21, 0.35, 0.77, 0.98, 0.05).cyl("#2b3340", 0.18 + i * 0.21, 0.35, 0.98, 1.02, 0.03);
        k.box(OAK, 0, 1.5, -0.98, 1, 1.55, -0.62); for (let i = 0; i < 5; i++) k.soft(["#e8d9c0", "#fff", "#c43b37", "#fff", "#24364f"][i], 0.06 + i * 0.18, 1.55, -0.94, 0.2 + i * 0.18, 1.72, -0.68, 0.02);
      });
      // The till, waiting sofa, magazines and towels.
      for (const s of k.runs("r")) k.at(s.x, s.z, () => {
        counter(k, s.w, s.d, s.w > 1 ? NAVY : OAK, "#f4ecdd");
        if (s.w < 2) { k.soft("#fbfaf6", 0.2, 0.86, 0.2, 0.8, 1.02, 0.7, 0.03); return; }
        for (let i = 0; i < s.w * 3; i++) k.box(i % 2 ? RED : "#fbfaf6", 0.08 + i * 0.32, 0.2, 0.915, 0.24 + i * 0.32, 0.66, 0.925);
        if (s.x < 9) k.soft("#2b3340", 0.5, 0.85, 0.3, 1.0, 1.1, 0.6, 0.03).box("#8fd0f2", 0.55, 0.9, 0.29, 0.95, 1.05, 0.3, { glow: true });
        else for (let i = 0; i < 3; i++) k.cyl(["#d6b36a", "#24364f", "#c43b37"][i], 0.6 + i * 0.24, 0.45, 0.85, 1.05, 0.07);
      });
      for (const s of k.runs("s").filter((r) => r.z > 4)) k.at(s.x, s.z, () => sofa(k, s.w, "#7a4a34", "#94603f"));
      for (const s of k.runs("o")) k.at(s.x, s.z, () => { k.soft(OAK, 0.1, 0.3, 0.15, s.w - 0.1, 0.38, 0.85).box("#2b3340", 0.25, 0, 0.3, 0.32, 0.3, 0.7).box("#2b3340", s.w - 0.32, 0, 0.3, s.w - 0.25, 0.3, 0.7); k.box(RED, 0.4, 0.38, 0.3, 0.72, 0.4, 0.66).box("#4b7fa8", 1.0, 0.38, 0.36, 1.32, 0.41, 0.72); });
      for (const s of k.runs("b")) k.at(s.x + 1, s.z, () => bookcase(k, s.d, OAK, 1.7), -Math.PI / 2);
      for (const s of k.runs("p")) k.at(s.x + 0.5, s.z + 0.5, () => plant(k, NAVY, 1.3));
      k.at(6.05, 2.5, () => bin(k)); k.rug("#8d3532", 12.6, 8.4, 16.4, 12.6);
      // Swept hair on the floor, and the turning pole by the door.
      for (let i = 0; i < 14; i++) k.box(["#5b3a26", "#2b2320", "#b98a4a"][i % 3], 7 + (i * 1.37) % 7, 0.011, 4.2 + (i * 0.73) % 1.6, 7.12 + (i * 1.37) % 7, 0.018, 4.24 + (i * 0.73) % 1.6);
      for (const x of [6.5, 12.5]) {
        k.box("#d6b36a", x - 0.14, 1.0, 1, x + 0.14, 1.1, 1.3).box("#d6b36a", x - 0.14, 2.12, 1, x + 0.14, 2.22, 1.3);
        k.moving(x, 1.1, 1.16, (m) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const a = ((j + i * 0.5) / 8) * Math.PI * 2; m.at(Math.sin(a) * 0.085, Math.cos(a) * 0.085, () => m.box(["#fbfaf6", RED, "#fbfaf6", "#2f62b8"][j % 4], -0.036, i * 0.127, -0.02, 0.036, i * 0.127 + 0.127, 0.02), a); } }, (o, t) => { o.rotation.y = t * 1.6; });
      }
      wallSign(k, map.name.split(" · ")[0].toUpperCase(), 9.5, 2.6, 1, { bg: NAVY, fg: "#f0d89c", w: 4.6, h: 0.5 }, "#d6b36a");
      wallClock(k, 16.4, 2.3, 1);
    },
  };
}

const DESIGNS: Record<string, (map: WorldMap) => RoomDesign> = { "role-barber": barber };
export function design(map: WorldMap): RoomDesign | null {
  return DESIGNS[map.id]?.(map) ?? null;
}
