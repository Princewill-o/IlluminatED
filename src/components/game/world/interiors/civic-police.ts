import { bars, disc, letters, microscope, panel, partitions, plaque, seatRow, trace } from "./civic-parts";
import type { RoomDesign, RoomKit } from "./kit";
import { bin, chair, computer, counter, desk, officeChair, plant, stool, wallClock, wallSign } from "./props";

import type { WorldMap } from "@/game/core/world";

const NAVY = "#1d3461", BLUE = "#2f62b8", YELLOW = "#f4c83f", WHITE = "#f6f4ee", STEEL = "#b8c0ca", INK = "#2b3340", GREY = "#8e99a8", CORK = "#c99b62";

/** The blue-and-yellow check band. */
export function checks(k: RoomKit, x0: number, x1: number, y: number, z: number, size = 0.16) {
  k.box(YELLOW, x0, y, z, x1, y + size * 2, z + 0.01);
  for (let i = 0; i * size < x1 - x0 - 0.01; i++) k.box(NAVY, x0 + i * size, y + (i % 2 ? size : 0), z + 0.01, Math.min(x1, x0 + (i + 1) * size), y + (i % 2 ? size * 2 : size), z + 0.018);
}
/** A traditional blue lamp on a post. */
function blueLamp(k: RoomKit) {
  k.cyl(INK, 0, 0, 0, 0.12, 0.24, 0.2).cyl(INK, 0, 0, 0.12, 1.35, 0.05).cyl(INK, 0, 0, 1.35, 1.42, 0.15, 0.2).cyl("#3f86ff", 0, 0, 1.42, 1.86, 0.17, 0.25, { glow: true }, 6).cyl(INK, 0, 0, 1.86, 2.02, 0.29, 0.08, undefined, 6).ball("#d6b36a", 0, 2.06, 0, 0.05);
  letters(k, "POLICE", 0, 1.66, 0.19, 0.1, WHITE, true);
}
function motorbike(k: RoomKit) {
  // Seen side-on, nose to the right.
  for (const x of [0.5, 2.42]) { k.ring(INK, x, 0.42, 0.5, 0.31, 0.085); disc(k, STEEL, x, 0.42, 0.5, 0.2, 0.05); disc(k, INK, x, 0.42, 0.53, 0.05, 0.04); }
  k.soft(INK, 0.95, 0.25, 0.32, 1.85, 0.62, 0.68, 0.08).box(STEEL, 1.1, 0.3, 0.68, 1.35, 0.5, 0.72).box(STEEL, 1.45, 0.3, 0.68, 1.7, 0.5, 0.72).bar(STEEL, [0.2, 0.34, 0.72], [1.4, 0.3, 0.72], 0.05);
  k.soft(WHITE, 1.35, 0.6, 0.3, 2.1, 0.96, 0.7, 0.1).soft(INK, 0.62, 0.66, 0.34, 1.4, 0.8, 0.66, 0.05).soft(WHITE, 1.95, 0.55, 0.28, 2.5, 1.02, 0.72, 0.12);
  k.box(YELLOW, 1.4, 0.7, 0.7, 2.08, 0.86, 0.715); for (let i = 0; i < 4; i++) k.box(NAVY, 1.4 + i * 0.17, i % 2 ? 0.7 : 0.78, 0.71, 1.57 + i * 0.17, i % 2 ? 0.78 : 0.86, 0.725);
  k.soft(YELLOW, 0.3, 0.72, 0.14, 0.84, 1.08, 0.36, 0.04).soft(YELLOW, 0.3, 0.52, 0.62, 0.86, 0.98, 0.86, 0.04); checks(k, 0.34, 0.82, 0.68, 0.86, 0.08);
  k.bar(STEEL, [2.42, 0.42, 0.5], [2.1, 1.06, 0.5], 0.04).bar(INK, [2.06, 1.1, 0.22], [2.06, 1.1, 0.78], 0.03).box("#a9d8ee", 2.14, 1.0, 0.34, 2.2, 1.34, 0.66).ball("#fff1c4", 2.54, 0.78, 0.5, 0.1, 1, { glow: true }).bar(STEEL, [1.2, 0.3, 0.7], [1.0, 0.03, 0.9], 0.025);
}
/** A blue plastic mattress on a moulded bench, blanket folded at the end. */
export function cellBunk(k: RoomKit, len: number, base = "#a9b1bd", mattress = "#3d6fb4", blanket = "#8d6c56") {
  k.soft(base, 0.06, 0, 0.04, 0.94, 0.34, len - 0.04, 0.04).soft(mattress, 0.1, 0.34, 0.08, 0.9, 0.46, len - 0.08, 0.05).soft(WHITE, 0.2, 0.46, 0.12, 0.8, 0.54, 0.44, 0.04).soft(blanket, 0.12, 0.46, len - 0.5, 0.88, 0.53, len - 0.12, 0.02);
}
/** Steel toilet and basin in one unit. */
export function cellToilet(k: RoomKit) {
  k.soft(STEEL, 0.14, 0, 0.06, 0.86, 0.95, 0.36, 0.03).box("#8f9aa7", 0.24, 0.9, 0.1, 0.76, 0.96, 0.32).bar("#dfe5ea", [0.5, 0.95, 0.12], [0.5, 1.08, 0.2], 0.02).cyl(STEEL, 0.5, 0.56, 0, 0.36, 0.16, 0.22).cyl("#e9eef2", 0.5, 0.56, 0.36, 0.4, 0.23).cyl("#7f8b98", 0.5, 0.56, 0.4, 0.41, 0.15);
}
export function lockers(k: RoomKit, w: number, a = "#5c7fae", b = "#54759f", h = 1.7) {
  for (let i = 0; i < w * 2; i++) { const x = i * 0.5; k.box(i % 2 ? a : b, x + 0.02, 0.06, 0.16, x + 0.48, h, 0.82); for (let j = 0; j < 3; j++) k.box(INK, x + 0.14, h - 0.24 - j * 0.07, 0.82, x + 0.36, h - 0.21 - j * 0.07, 0.827); k.box(WHITE, x + 0.38, h * 0.5, 0.82, x + 0.42, h * 0.5 + 0.12, 0.845); }
  k.box(INK, 0.02, 0, 0.2, w - 0.02, 0.06, 0.78);
}
function noteBoard(k: RoomKit, w: number, title: string, bg: string) {
  for (const x of [0.12, w - 0.18]) k.box(INK, x, 0, 0.42, x + 0.06, 1.75, 0.5).box(INK, x - 0.02, 0, 0.24, x + 0.08, 0.05, 0.72);
  k.box(INK, 0.04, 0.5, 0.42, w - 0.04, 1.82, 0.5).box(CORK, 0.1, 0.56, 0.5, w - 0.1, 1.52, 0.51).box(bg, 0.04, 1.54, 0.48, w - 0.04, 1.82, 0.53);
  letters(k, title, w / 2, 1.68, 0.53, 0.17, WHITE);
}

export function police(map: WorldMap): RoomDesign {
  const zone = (x: number, z: number) => (x > 12 && z < 7 ? "cells" : x < 10 && z < 7 ? "interview" : x > 9 && z < 7 ? "evidence" : z < 12 ? "office" : "front");
  return {
    floor: (x, z) => { const s = (x + z) % 2; switch (zone(x, z)) { case "cells": return s ? "#a9b3c0" : "#a0abb9"; case "interview": return s ? "#5b7290" : "#566c8a"; case "evidence": return s ? "#c7b99d" : "#bfb093"; case "office": return s ? "#7f93ab" : "#788ca5"; default: return s ? "#e6e8ea" : "#cfd6df"; } },
    wall: "#e9edf1", skirting: NAVY, dado: { colour: "#6b86ad", height: 1, rail: NAVY }, window: "#bfe0f2",
    furnish(k) {
      partitions(k, (x, z) => (z === 5 && x > 12 && !(x === 13 || (x - 13) % 4 === 0) ? null : x > 12 ? { colour: "#d3d9e0", cap: NAVY, h: 1.5, lower: "#8fa3bd", thick: 0.3 } : { colour: "#dfe5ec", cap: NAVY, h: 1.15, lower: "#6b86ad", thick: 0.26 }));
      // Custody cells: bars with a sliding door, bunk, steel basin and a number over each.
      for (const [i, x] of [14, 18, 22].entries()) {
        const end = x + (i < 2 ? 3.35 : 3); bars(k, x - 0.35, end, 5.5, 1.95); k.box("#3b4452", x - 0.35, 1.95, 5.38, end, 2.1, 5.62);
        for (const e of [x + 0.95, x + 2.05]) k.box("#3b4452", e - 0.04, 0, 5.42, e + 0.04, 2, 5.62); k.box("#3b4452", x + 0.95, 0.86, 5.44, x + 2.05, 1.14, 5.62).soft("#d6b36a", x + 1.8, 0.92, 5.62, x + 1.96, 1.08, 5.68, 0.01);
        k.rug("#8f9bac", x + 0.1, 5.9, x + 2.9, 6.0, 0.016).rug(YELLOW, x + 0.1, 6.0, x + 2.9, 6.08, 0.017);
        plaque(k, `CELL ${i + 1}`, x + 1.5, 2.3, 5.62, 0.18, NAVY, WHITE, 1.3);
        k.box("#3b4452", x + 1.0, 2.05, 1, x + 1.9, 2.55, 1.05).box("#bfe0f2", x + 1.05, 2.1, 1.05, x + 1.85, 2.5, 1.06, { glow: true }); for (let j = 1; j < 5; j++) k.box("#3b4452", x + 1.05 + j * 0.16, 2.1, 1.06, x + 1.08 + j * 0.16, 2.5, 1.09);
        // Tally marks and a painted mind-the-step stripe.
        for (let j = 0; j < 4; j++) k.box("#66758a", x + 2.0 + j * 0.06, 1.2, 1.045, x + 2.02 + j * 0.06, 1.36, 1.05); k.bar("#66758a", [x + 1.95, 1.22, 1.05], [x + 2.26, 1.34, 1.05], 0.01);
      }
      for (const s of k.runs("s").filter((r) => r.z < 5)) k.at(s.x, s.z, () => cellBunk(k, s.d));
      for (const s of k.runs("k").filter((r) => r.z < 5)) k.at(s.x, s.z, () => cellToilet(k));
      // Custody desk: height chart, fingerprint reader, camera, keys.
      for (const s of k.runs("k").filter((r) => r.z > 5)) k.at(s.x, s.z, () => {
        counter(k, s.w, 0.95, NAVY, "#dfe5ec", 0.82); checks(k, 0.06, s.w - 0.06, 0.14, 0.87, 0.13); letters(k, "CUSTODY", s.w / 2, 0.6, 0.87, 0.22, WHITE);
        k.at(1.0, 0.4, () => computer(k), Math.PI, 0.89); k.soft(INK, 3.6, 0.89, 0.4, 3.95, 1.0, 0.7, 0.02).box("#7ee0a8", 3.66, 1.0, 0.46, 3.89, 1.01, 0.64, { glow: true });
        k.box(CORK, 4.5, 0.89, 0.36, 4.9, 0.92, 0.72).box(WHITE, 4.53, 0.92, 0.4, 4.87, 0.93, 0.68); k.cyl("#c8503f", 2.0, 0.5, 0.89, 1.0, 0.05); for (let i = 0; i < 3; i++) k.ring("#d6b36a", 5.35 + i * 0.12, 0.93, 0.5, 0.05, 0.012, true);
        k.soft("#e6d08f", 2.3, 0.89, 0.35, 2.7, 1.02, 0.68, 0.02);
      });

      // Interview room: table with a recorder, chairs either side, one-way mirror, camera.
      for (const s of k.runs("t").filter((r) => r.z === 3)) k.at(s.x, s.z, () => {
        k.soft("#a98a63", 0.02, 0.56, 0.08, s.w - 0.02, 0.63, 0.92, 0.04).box(INK, 0.2, 0, 0.44, 0.28, 0.56, 0.56).box(INK, s.w - 0.28, 0, 0.44, s.w - 0.2, 0.56, 0.56).box(INK, 0.1, 0, 0.2, 0.38, 0.04, 0.8).box(INK, s.w - 0.38, 0, 0.2, s.w - 0.1, 0.04, 0.8);
        k.soft(INK, 1.15, 0.63, 0.2, 1.75, 0.78, 0.5, 0.03).box("#e65a4a", 1.2, 0.68, 0.5, 1.26, 0.74, 0.51, { glow: true }); disc(k, GREY, 1.42, 0.71, 0.505, 0.05); disc(k, GREY, 1.6, 0.71, 0.505, 0.05);
        k.box(WHITE, 0.4, 0.63, 0.5, 0.7, 0.64, 0.86).cyl("#e9eef2", 2.3, 0.4, 0.63, 0.76, 0.05).cyl("#e9eef2", 2.55, 0.6, 0.63, 0.76, 0.05).soft("#d8b27a", 1.9, 0.63, 0.56, 2.2, 0.66, 0.86, 0.01);
      });
      k.at(2.5, 3.5, () => chair(k, INK, BLUE), Math.PI / 2 + Math.PI); k.at(6.5, 3.5, () => chair(k, INK, BLUE), Math.PI / 2);
      k.box(INK, 2.6, 1.15, 1, 6.4, 2.3, 1.06).box("#54708c", 2.7, 1.25, 1.06, 6.3, 2.2, 1.075); for (let i = 0; i < 3; i++) panel(k, "#7d9ab4", [[3.0 + i * 1.1, 1.25], [3.3 + i * 1.1, 1.25], [3.9 + i * 1.1, 2.2], [3.6 + i * 1.1, 2.2]], 1.072, 0.008);
      k.moving(8.3, 2.55, 1.35, (m) => m.box(WHITE, -0.09, -0.08, -0.2, 0.09, 0.08, 0.2).box(INK, -0.06, -0.05, 0.2, 0.06, 0.05, 0.24).ball("#ff5747", 0.06, 0.1, 0.1, 0.03, 1, { glow: true }), (o, t) => { o.rotation.y = -0.4 + Math.sin(t * 0.5) * 0.7; });
      k.box(INK, 1.3, 2.28, 1, 2.3, 2.6, 1.05); letters(k, "ON TAPE", 1.8, 2.44, 1.05, 0.13, "#ff8a6b", true);

      // The case: a pinned board with photographs, a map and red string, above bagged evidence.
      k.box("#8a5c38", 10.0, 0.98, 1, 13.0, 2.75, 1.06).box(CORK, 10.08, 1.06, 1.06, 12.92, 2.67, 1.075);
      const pins: [number, number, string][] = [[10.4, 2.35, "#f0c9a0"], [10.42, 1.5, "#b98260"], [11.1, 1.4, "#e8b48c"], [11.95, 2.38, "#8a5a3c"], [12.55, 1.55, "#f0c9a0"], [12.6, 2.3, "#c98f66"]];
      k.box("#bfe0b4", 11.0, 1.62, 1.075, 11.85, 2.2, 1.085).box("#7fc0e6", 11.0, 1.82, 1.085, 11.85, 1.92, 1.09).box(WHITE, 11.3, 1.62, 1.085, 11.34, 2.2, 1.09).box("#e65a4a", 11.5, 2.0, 1.09, 11.58, 2.08, 1.1);
      pins.forEach(([x, y, face], i) => { k.box(WHITE, x - 0.17, y - 0.22, 1.075, x + 0.17, y + 0.2, 1.09).box(["#8fb4de", "#a9c9a4", "#d9b6d6"][i % 3], x - 0.13, y - 0.12, 1.09, x + 0.13, y + 0.16, 1.095); disc(k, face, x, y + 0.03, 1.1, 0.075, 0.015); k.box(["#4a2f20", "#222831", "#d9a441"][i % 3], x - 0.08, y + 0.07, 1.1, x + 0.08, y + 0.12, 1.11).ball("#e2423a", x, y + 0.19, 1.11, 0.025); });
      const hub: [number, number] = [11.54, 2.04]; for (const [x, y] of pins) trace(k, "#e2423a", [[x, y + 0.19], hub], 1.12, 0.009, false); trace(k, "#e2423a", [[10.4, 2.54], [11.95, 2.57], [12.6, 2.49]], 1.12, 0.009, false);
      for (const [x, y] of [[10.95, 2.5], [12.0, 1.35], [11.62, 1.4]]) k.box(YELLOW, x - 0.09, y - 0.08, 1.075, x + 0.09, y + 0.09, 1.085);
      for (const s of k.runs("t").filter((r) => r.z === 1)) k.at(s.x, s.z, () => {
        k.box(STEEL, 0.04, 0.5, 0.2, s.w - 0.04, 0.57, 0.9); for (const x of [0.1, s.w - 0.18]) for (const z of [0.24, 0.78]) k.box(INK, x, 0, z, x + 0.08, 0.5, z + 0.08); k.box(GREY, 0.1, 0.16, 0.24, s.w - 0.1, 0.2, 0.84);
        for (const x of [0.24, 1.0, 2.1]) k.soft(CORK, x, 0.2, 0.3, x + 0.6, 0.46, 0.78, 0.02).box(WHITE, x + 0.16, 0.28, 0.78, x + 0.44, 0.38, 0.785);
        k.at(0.4, 0.55, () => microscope(k), 0, 0.57); k.soft("#d9eaf2", 0.85, 0.57, 0.34, 1.25, 0.72, 0.8, 0.05).box("#c8503f", 0.86, 0.68, 0.34, 1.24, 0.73, 0.4).soft("#d9eaf2", 1.45, 0.57, 0.34, 1.9, 0.66, 0.8, 0.05).box("#c8503f", 1.46, 0.63, 0.34, 1.89, 0.68, 0.4); k.at(2.3, 0.55, () => k.ring(INK, 0, 0.18, 0, 0.13, 0.025).cyl("#cfe6ef", 0, 0, 0.17, 0.19, 0.12).bar(INK, [0.12, 0.18, 0.05], [0.3, 0.18, 0.14], 0.025), 0, 0.43);
        k.box(YELLOW, 2.62, 0.57, 0.5, 2.82, 0.8, 0.54); letters(k, "7", 2.72, 0.685, 0.54, 0.13, INK);
      });

      // Officers' desks, lockers, kit rack.
      for (const s of k.runs("d")) k.at(s.x, s.z, () => { desk(k, s.w, 1, "#c7a77c", NAVY); k.at(1.5, 0.45, () => computer(k), 0, 0.62); k.soft("#e6d08f", 0.3, 0.62, 0.3, 0.7, 0.7, 0.7, 0.01).cyl("#c8503f", 2.5, 0.4, 0.62, 0.74, 0.05).soft(NAVY, 2.2, 0.62, 0.55, 2.55, 0.72, 0.85, 0.05).box(INK, 0.95, 0.62, 0.3, 1.05, 0.88, 0.38); });
      for (const x of [4.5, 9.5]) k.at(x, 10.45, () => officeChair(k, NAVY));
      for (const s of k.runs("v")) k.at(s.x, s.z, () => { lockers(k, s.w); for (const [x, c] of [[0.5, NAVY], [2.4, YELLOW], [3.9, NAVY]] as const) k.cyl(c, x, 0.5, 1.7, 1.82, 0.17, 0.14).box(INK, x - 0.12, 1.7, 0.62, x + 0.12, 1.72, 0.76); });
      for (const s of k.runs("F")) k.at(s.x, s.z, () => { // shields, helmets, cones
        k.box(INK, 0.06, 0, 0.2, 1.94, 0.1, 0.8).box(INK, 0.06, 0.1, 0.2, 0.12, 1.5, 0.3).box(INK, 1.88, 0.1, 0.2, 1.94, 1.5, 0.3).box(INK, 0.06, 1.44, 0.18, 1.94, 1.52, 0.6);
        for (const x of [0.2, 0.74]) k.soft("#cfe3ee", x, 0.12, 0.34, x + 0.46, 1.3, 0.42, 0.08).box(NAVY, x + 0.04, 0.72, 0.42, x + 0.42, 0.9, 0.43); letters(k, "POLICE", 0.43, 0.81, 0.43, 0.08, WHITE); letters(k, "POLICE", 0.97, 0.81, 0.43, 0.08, WHITE);
        for (let i = 0; i < 3; i++) k.ball(NAVY, 0.4 + i * 0.58, 1.6, 0.42, 0.16, 0.8).box("#a9d8ee", 0.29 + i * 0.58, 1.54, 0.5, 0.51 + i * 0.58, 1.64, 0.58);
        k.cyl("#f26a2e", 1.6, 0.52, 0.1, 0.14, 0.2).cyl("#f26a2e", 1.6, 0.52, 0.14, 0.66, 0.14, 0.03).cyl(WHITE, 1.6, 0.52, 0.32, 0.46, 0.105, 0.075);
      });
      // Briefing corner and public notices.
      for (const s of k.runs("b")) k.at(s.x, s.z, () => {
        if (s.z < 12) {
          noteBoard(k, s.w, "BRIEFING", NAVY); k.box("#d8e6cf", 0.2, 0.62, 0.51, 1.5, 1.46, 0.52).box("#7fc0e6", 0.2, 0.92, 0.52, 1.5, 1.06, 0.525).box(WHITE, 0.6, 0.62, 0.52, 0.66, 1.46, 0.53).box(WHITE, 0.2, 1.2, 0.52, 1.5, 1.25, 0.53).box(WHITE, 1.1, 0.62, 0.52, 1.15, 1.46, 0.53);
          for (const [x, y] of [[0.45, 1.32], [0.9, 0.8], [1.3, 1.12]]) k.ball("#e2423a", x, y, 0.54, 0.045); for (let i = 0; i < 4; i++) k.box(WHITE, 1.7, 1.32 - i * 0.18, 0.51, 1.84, 1.42 - i * 0.18, 0.52).box(INK, 1.95, 1.35 - i * 0.18, 0.51, 2.7 - (i % 2) * 0.2, 1.38 - i * 0.18, 0.52);
        } else { noteBoard(k, s.w, "COMMUNITY", BLUE); const C = ["#f7e08a", "#bfe0f2", "#f3b7a6", "#cfe8c6", WHITE]; for (let i = 0; i < 10; i++) { const x = 0.24 + (i % 5) * 0.52, y = i < 5 ? 1.08 : 0.62; k.box(C[(i * 3) % 5], x, y, 0.51, x + 0.4, y + 0.36, 0.52).box(NAVY, x + 0.05, y + 0.26, 0.52, x + 0.35, y + 0.31, 0.525); for (let j = 0; j < 2; j++) k.box(GREY, x + 0.05, y + 0.08 + j * 0.08, 0.52, x + 0.3, y + 0.1 + j * 0.08, 0.525); } }
      });
      for (const s of k.runs("s").filter((r) => r.z > 5)) k.at(s.x, s.z, () => seatRow(k, s.w, s.z < 12 ? NAVY : BLUE, STEEL, s.z < 12));

      // Public front desk: a hatch frame, checks along the front, counter clutter.
      for (const s of k.runs("r")) k.at(s.x, s.z, () => {
        counter(k, s.w, 0.95, NAVY, "#e8dcc4", 0.8); checks(k, 0.06, s.w - 0.06, 0.16, 0.87, 0.2);
        for (const x of [0.04, 1.96, 3.96, s.w - 0.12]) k.box(NAVY, x, 0.87, 0.3, x + 0.08, 1.86, 0.4); for (const [a, b] of [[0.12, 1.96], [4.04, s.w - 0.12]]) { k.box("#a9d4e8", a, 1.5, 0.34, b, 1.84, 0.36).box(NAVY, a, 1.47, 0.33, b, 1.5, 0.38); }
        k.box(NAVY, 0, 1.84, 0.24, s.w, 2.22, 0.46); letters(k, "FRONT DESK", s.w / 2, 2.03, 0.46, 0.22, WHITE);
        k.at(2.35, 0.42, () => computer(k), Math.PI, 0.87); k.box(WHITE, 4.5, 0.87, 0.5, 4.8, 0.89, 0.86).bar(INK, [4.9, 0.88, 0.6], [5.05, 0.9, 0.8], 0.012).cyl("#d6b36a", 3.6, 0.7, 0.87, 0.89, 0.08).ball("#e9cf8a", 3.6, 0.91, 0.7, 0.06, 0.8).soft("#c8503f", 0.4, 0.87, 0.5, 0.7, 0.96, 0.8, 0.02);
      });
      k.at(6.5, 12.35, () => stool(k, NAVY, 0.34));
      for (const s of k.runs("o")) k.at(s.x + 0.5, s.z + 0.5, () => blueLamp(k));
      // Beacons turning inside the two lamps.
      for (const s of k.runs("o")) k.moving(s.x + 0.5, 2.12, s.z + 0.5, (m) => m.box("#8fc0ff", -0.3, -0.03, -0.025, 0.3, 0.03, 0.025, { glow: true }).ball("#dcebff", 0, 0, 0, 0.08, 1, { glow: true }), (o, t) => { o.rotation.y = t * 4; });
      for (const s of k.runs("A")) k.at(s.x, s.z, () => { k.box("#a9b3c0", 0.02, 0, 0.06, s.w - 0.02, 0.05, 0.98); checks(k, 0.02, s.w - 0.02, 0.0, 0.981, 0.02); motorbike(k); });
      for (const s of k.runs("p")) k.at(s.x + 0.5, s.z + 0.5, () => plant(k, NAVY, 1.2));
      k.at(15.8, 13.98, () => bin(k), 0, 0, 0.8); k.rug(NAVY, 11.7, 14.9, 15.3, 16.9).rug("#2f4f8a", 11.85, 15.05, 15.15, 16.75, 0.026);
      // Height chart on the end of the evidence wall.
      k.box(WHITE, 13.1, 0, 5.72, 13.9, 1.9, 5.78); for (let i = 1; i < 9; i++) k.box(i % 2 ? "#e2423a" : INK, 13.1, i * 0.21, 5.78, i % 2 ? 13.4 : 13.6, i * 0.21 + 0.02, 5.785); for (let i = 0; i < 3; i++) letters(k, `${i + 4}`, 13.76, 0.48 + i * 0.42, 5.78, 0.13, INK);
      checks(k, 13.2, 25, 1.62, 1.0, 0.13);
      wallSign(k, "POLICE", 19.5, 2.68, 1, { bg: NAVY, fg: "#ffffff", w: 2.6, h: 0.42 }, YELLOW); wallClock(k, 7.2, 2.4, 1);
      void map;
    },
  };
}
