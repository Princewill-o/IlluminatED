import { column, disc, letters, panel, pew, plaque } from "./civic-parts";
import type { RoomDesign, RoomKit } from "./kit";
import { bookcase, computer, plant, stool, wallClock } from "./props";

import type { WorldMap } from "@/game/core/world";

const OAK = "#8a5a35", DARK = "#5f3b22", LIGHT = "#b27c4c", GOLD = "#d9b45c", GREEN = "#2f5a48", LEATHER = "#7d2a2c", PAPER = "#f6f0de", INK = "#2b3340";

/** Oak joinery: a front panel with raised fields and a rail on top. */
function panelled(k: RoomKit, x0: number, x1: number, z0: number, z1: number, h: number, y = 0, step = 0.75) {
  k.box(OAK, x0, y, z0, x1, h, z1).box(DARK, x0 - 0.03, y, z0 - 0.03, x1 + 0.03, y + 0.1, z1 + 0.03).box(LIGHT, x0 - 0.05, h, z0 - 0.05, x1 + 0.05, h + 0.07, z1 + 0.05);
  const n = Math.max(1, Math.round((x1 - x0) / step)), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) k.box(DARK, x0 + i * w + 0.08, y + 0.18, z1, x0 + (i + 1) * w - 0.08, h - 0.08, z1 + 0.012).box(LIGHT, x0 + i * w + 0.13, y + 0.23, z1 + 0.01, x0 + (i + 1) * w - 0.13, h - 0.13, z1 + 0.03);
}
/** A high-backed leather chair with a carved top. */
function throne(k: RoomKit, h: number) {
  k.box(DARK, -0.36, 0, -0.1, 0.36, h, 0).soft(LEATHER, -0.28, 0.5, -0.02, 0.28, h - 0.18, 0.07, 0.04).box(GOLD, -0.36, h, -0.12, 0.36, h + 0.05, 0.03);
  panel(k, DARK, [[-0.36, h + 0.05], [0.36, h + 0.05], [0, h + 0.3]], -0.1, 0.1); k.ball(GOLD, 0, h + 0.32, -0.05, 0.05);
  for (const x of [-0.18, 0, 0.18]) for (const y of [h * 0.45, h * 0.65]) k.ball(GOLD, x, y, 0.07, 0.018);
}
function papers(k: RoomKit, x: number, y: number, z: number, ribbon = "#c8504a") { k.box(PAPER, x - 0.13, y, z - 0.17, x + 0.13, y + 0.04, z + 0.17).box(ribbon, x - 0.135, y, z - 0.02, x + 0.135, y + 0.045, z + 0.02); }
function deskLamp(k: RoomKit, x: number, y: number, z: number) { k.cyl(GOLD, x, z, y, y + 0.02, 0.07).bar(GOLD, [x, y, z], [x, y + 0.24, z], 0.012); k.soft("#3f8f62", x - 0.12, y + 0.22, z - 0.06, x + 0.12, y + 0.31, z + 0.07, 0.03, { glow: true }); }

export function court(map: WorldMap): RoomDesign {
  return {
    floor: (x, z) => (x === 10 || x === 11) && z > 9 ? ((z % 2) ? "#9a2f33" : "#a3363a") : z > 1 && z < 10 ? ((x + z) % 2 ? "#3c6b56" : "#376450") : z % 2 ? "#b98a5c" : "#ad7f52",
    wall: "#efe6d2", skirting: DARK, dado: { colour: OAK, height: 1.95, rail: LIGHT }, window: "#cfe6ee",
    furnish(k) {
      // Raised oak panels along the back and side walls.
      for (let x = 1; x < 21; x++) if (k.tile(x, 0) === "#" && (x < 8 || x > 13)) k.box(DARK, x + 0.1, 0.24, 1.02, x + 0.9, 1.8, 1.035).box(LIGHT, x + 0.16, 0.3, 1.03, x + 0.84, 1.74, 1.05).box(OAK, x + 0.2, 0.34, 1.04, x + 0.8, 1.7, 1.06);
      for (let z = 1; z < 15; z++) for (const s of [0, 1]) { const x = s ? 21 : 1, o = (a: number, b: number): [number, number] => (s ? [x - b, x - a] : [x + a, x + b]); const [a, b] = o(0.02, 0.05), [c, d] = o(0.04, 0.065); k.box(LIGHT, a, 0.26, z + 0.12, b, 1.78, z + 0.88).box(OAK, c, 0.34, z + 0.2, d, 1.7, z + 0.8); }

      // The judge's bench under a pillared canopy, with a great pair of scales as the crest.
      k.box(DARK, 8, 0, 1.0, 15, 0.4, 2.1).box(LEATHER, 8.05, 0.4, 1.02, 14.95, 0.415, 2.1);
      for (const x of [7.7, 14.3]) column(k, x, 1.16, 0, 3.05, 0.14, "#caa06d");
      k.box(LEATHER, 7.95, 0.2, 1.02, 14.05, 3.3, 1.06);
      for (let i = 0; i < 12; i++) k.box("#8f3336", 8.05 + i * 0.5, 0.2, 1.06, 8.25 + i * 0.5, 3.0, 1.1);
      k.box(OAK, 7.4, 3.05, 0.7, 14.6, 3.3, 1.42); letters(k, map.name, 11, 3.175, 1.42, 0.17, GOLD); k.box(GOLD, 7.36, 3.3, 0.66, 14.64, 3.36, 1.46);
      panel(k, OAK, [[7.4, 3.36], [14.6, 3.36], [11, 4.5]], 0.86, 0.4); panel(k, GOLD, [[7.9, 3.44], [14.1, 3.44], [11, 4.38]], 1.24, 0.04); panel(k, LEATHER, [[8.4, 3.5], [13.6, 3.5], [11, 4.28]], 1.27, 0.03);
      // The crest: laurel round an open book and a star, an invented device.
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = -1.2 + i * 0.42; k.ball(GOLD, 11 + s * Math.cos(a) * 0.36, 3.82 + Math.sin(a) * 0.3, 1.32, 0.055, 0.8); }
      k.at(11, 1.32, () => { panel(k, PAPER, [[-0.2, -0.08], [0, -0.13], [0.2, -0.08], [0.2, 0.12], [0, 0.07], [-0.2, 0.12]], 0, 0.04); k.box(GOLD, -0.01, -0.13, 0.03, 0.01, 0.08, 0.05); }, 0, 3.8);
      k.at(11, 1.2, () => throne(k, 1.45), 0, 0.4); for (const x of [9.4, 12.6]) k.at(x, 1.2, () => throne(k, 1.2), 0, 0.4);
      for (const s of k.runs("A")) k.at(s.x, s.z, () => {
        panelled(k, 0.05, s.w - 0.05, 0.22, 0.86, 0.86, 0, 0.8);
        panelled(k, 3.1, s.w - 3.1, 0.3, 1.0, 1.0, 0, 0.94);
        for (const x of [3.7, 6.3]) { disc(k, GOLD, x, 0.5, 1.03, 0.13, 0.04); disc(k, LEATHER, x, 0.5, 1.045, 0.09, 0.04); }
        for (const x of [2.3, 6.3]) deskLamp(k, x, x < 3 ? 0.93 : 1.07, 0.5);
        papers(k, 4.1, 1.07, 0.6); papers(k, 1.2, 0.93, 0.5, "#4b7fa8"); papers(k, 8.6, 0.93, 0.5, "#5f9a6b");
        // Gavel and block, water carafe, open book.
        k.cyl(DARK, 5.75, 0.72, 1.07, 1.11, 0.11).bar(LIGHT, [5.75, 1.16, 0.72], [6.08, 1.14, 0.78], 0.02).bar(DARK, [5.72, 1.16, 0.62], [5.76, 1.16, 0.82], 0.055);
        k.cyl("#cfe8ee", 7.6, 0.5, 0.93, 1.12, 0.06, 0.04, { glow: true }).cyl("#cfe8ee", 7.8, 0.56, 0.93, 1.02, 0.035);
        k.box(LEATHER, 2.68, 0.93, 0.36, 3.02, 0.96, 0.66).box(PAPER, 2.7, 0.96, 0.38, 3.0, 0.98, 0.64);
        for (const x of [0.4, s.w - 0.4]) k.cyl(GOLD, x, 0.5, 0.93, 0.98, 0.1).cyl(GOLD, x, 0.5, 0.98, 1.3, 0.025).ball("#fff1c4", x, 1.38, 0.5, 0.11, 1, { glow: true });
      });
      // The scales of justice stand high above the bench and gently find their balance.
      k.box(GOLD, 10.93, 2.0, 1.12, 11.07, 2.92, 1.2).cyl(GOLD, 11, 1.18, 2.0, 2.06, 0.2);
      k.moving(11, 2.86, 1.24, (m) => {
        m.box(GOLD, -0.95, -0.03, -0.03, 0.95, 0.04, 0.03).ball(GOLD, 0, 0.06, 0, 0.09);
        for (const x of [-0.93, 0.93]) { m.ball(GOLD, x, 0, 0, 0.05); for (const o of [-0.2, 0.2]) m.bar(GOLD, [x, 0, 0], [x + o, -0.52, 0.02], 0.01); m.cyl(GOLD, x, 0.02, -0.6, -0.52, 0.1, 0.24); }
      }, (o, t) => { o.rotation.z = Math.sin(t * 0.8) * 0.07; });

      // Jury box: two rows of numbered seats behind a panelled rail.
      for (const s of k.runs("s").filter((r) => r.z < 8)) k.at(s.x, s.z, () => {
        for (const x of [0, 1]) { k.box(OAK, x + 0.1, 0, 0.02, x + 0.8, 0.36, s.d - 0.02).box(DARK, x + 0.02, 0, 0.02, x + 0.12, 0.85, s.d - 0.02).box(LIGHT, x, 0.85, 0, x + 0.15, 0.9, s.d); for (let i = 0; i < 3; i++) k.soft(LEATHER, x + 0.16, 0.36, 0.08 + i * 1.0, x + 0.78, 0.44, 0.96 + i * 1.0, 0.03); }
      });
      for (const s of k.runs("k").filter((r) => r.x === 4)) k.at(s.x, s.z, () => { k.at(0.72, s.d / 2, () => panelled(k, -s.d / 2, s.d / 2, -0.3, 0, 0.72, 0, 0.6), Math.PI / 2); for (let i = 0; i < 3; i++) papers(k, 0.55, 0.79, 0.5 + i, ["#c8504a", "#4b7fa8", "#5f9a6b"][i]); });
      k.at(3.3, 6.12, () => { k.box(DARK, -0.55, 0.32, -0.02, 0.55, 0.6, 0.03); letters(k, "JURY", 0, 0.46, 0.03, 0.17, GOLD); });

      // Clerk between the two barristers' desks, with lecterns, bundles and a recorder.
      for (const s of k.runs("t")) k.at(s.x, s.z, () => {
        panelled(k, 0.06, s.w - 0.06, 0.16, 0.8, 0.6, 0, 0.8);
        if (s.w === 4) { k.at(1.35, 0.42, () => computer(k), Math.PI, 0.67); k.soft(INK, 2.6, 0.67, 0.3, 3.1, 0.76, 0.6, 0.02).box("#e65a4a", 2.68, 0.76, 0.5, 2.74, 0.775, 0.56, { glow: true }); papers(k, 3.5, 0.67, 0.5); papers(k, 0.5, 0.67, 0.5, "#8a6bb0"); }
        else { const left = s.x < 10; for (let i = 0; i < 4; i++) papers(k, (left ? 0.4 : 1.9) + (i % 2) * 0.36, 0.67 + Math.floor(i / 2) * 0.05, 0.46, left ? "#c8504a" : "#4b7fa8"); k.at(left ? 1.6 : 0.9, 0.46, () => k.box(DARK, -0.2, 0, -0.12, 0.2, 0.18, 0.12).box(PAPER, -0.17, 0.18, -0.1, 0.17, 0.2, 0.12), 0, 0.67); k.cyl("#cfe8ee", left ? 2.5 : 0.35, 0.4, 0.67, 0.84, 0.05, 0.04, { glow: true }); }
      });
      k.at(11, 3.68, () => stool(k, LEATHER, 0.34));

      // Witness box: a panelled pulpit with a step, a Bible stand and a microphone.
      k.box(LIGHT, 18.05, 0, 3.0, 19, 0.05, 4.0);
      k.at(17.4, 3.5, () => panelled(k, -1.2, 1.2, -0.14, 0.14, 0.78), -Math.PI / 2); k.at(18.2, 2.45, () => panelled(k, -0.8, 0.8, -0.14, 0.14, 0.78)); k.at(18.2, 4.5, () => panelled(k, -0.8, 0.8, -0.14, 0.14, 0.78));
      letters(k, "WITNESS", 18.2, 0.46, 4.685, 0.15, GOLD);
      k.bar(INK, [17.4, 0.85, 3.2], [17.6, 1.12, 3.3], 0.012).ball(INK, 17.62, 1.13, 3.3, 0.04); k.box(LEATHER, 17.28, 0.85, 3.62, 17.52, 0.9, 3.92); k.cyl("#cfe8ee", 17.4, 2.75, 0.85, 0.98, 0.04, 0.04, { glow: true });

      // The dock: panelled sides, brass posts and a glass screen you can see through.
      k.at(8, 7, () => panelled(k, 0, 6, 0.3, 0.62, 0.62, 0, 0.75));
      for (const x of [7.5, 14.5]) k.at(x, 8, () => panelled(k, -0.95, 0.95, -0.16, 0.16, 0.62), Math.PI / 2);
      for (let x = 7.5; x <= 14.51; x += 1) k.cyl(GOLD, x, 7.46, 0.66, 1.25, 0.03).ball(GOLD, x, 1.28, 7.46, 0.05); k.bar(GOLD, [7.5, 1.22, 7.46], [14.5, 1.22, 7.46], 0.022);
      for (const x of [7.5, 14.5]) { k.cyl(GOLD, x, 8.9, 0.66, 1.25, 0.03).ball(GOLD, x, 1.28, 8.9, 0.05).bar(GOLD, [x, 1.22, 7.46], [x, 1.22, 8.9], 0.022); }
      k.box(DARK, 10.1, 0.68, 7.4, 11.9, 0.98, 7.52); letters(k, "THE DOCK", 11, 0.83, 7.52, 0.17, GOLD);
      k.rug("#6d2427", 8, 7.75, 14, 9.6, 0.02);

      // Exhibits, tagged and bagged.
      for (const s of k.runs("o").filter((r) => r.z < 10)) k.at(s.x, s.z, () => {
        k.box(LIGHT, 0.06, 0.5, 0.14, s.w - 0.06, 0.57, 0.86); for (const x of [0.12, s.w - 0.2]) for (const z of [0.18, 0.74]) k.box(DARK, x, 0, z, x + 0.08, 0.5, z + 0.08);
        k.soft("#d8b27a", 0.2, 0.57, 0.24, 0.72, 0.88, 0.66, 0.02).box("#e9d9b8", 0.42, 0.57, 0.23, 0.5, 0.885, 0.67); disc(k, "#5aa9d6", 1.05, 0.72, 0.5, 0.14, 0.04); disc(k, PAPER, 1.05, 0.72, 0.51, 0.09, 0.04); k.box("#f2c14e", 1.3, 0.57, 0.5, 1.46, 0.76, 0.53).box("#f2c14e", 0.84, 0.57, 0.66, 1.0, 0.72, 0.69); k.cyl("#c8504a", 1.66, 0.42, 0.57, 0.86, 0.07);
        letters(k, "A", 1.38, 0.67, 0.53, 0.1, INK); letters(k, "B", 0.92, 0.645, 0.69, 0.08, INK);
      });

      // Law reports either side, public gallery pews behind a low brass rope.
      for (const s of k.runs("b")) k.at(s.x, s.z, () => { bookcase(k, s.w, DARK, 1.85); for (let i = 0; i < 3; i++) k.box(GOLD, 0.1, 0.32 + i * 0.44, 0.58, s.w - 0.1, 0.335 + i * 0.44, 0.6); });
      for (const s of k.runs("s").filter((r) => r.z > 8)) k.at(s.x, s.z, () => pew(k, s.w, OAK, GREEN));
      for (const [a, b] of [[2, 6.8], [15.2, 20]]) { for (let x = a; x <= b + 0.01; x += (b - a) / 3) k.cyl(GOLD, x, 9.97, 0, 0.06, 0.12).cyl(GOLD, x, 9.97, 0.06, 0.72, 0.025).ball(GOLD, x, 0.76, 9.97, 0.045); for (let i = 0; i < 3; i++) { const p = a + (i * (b - a)) / 3, q = p + (b - a) / 3, m = (p + q) / 2; k.bar(LEATHER, [p, 0.68, 9.97], [m, 0.52, 9.97], 0.028).bar(LEATHER, [m, 0.52, 9.97], [q, 0.68, 9.97], 0.028); } }
      for (const s of k.runs("p")) k.at(s.x + 0.5, s.z + 0.5, () => plant(k, LEATHER, 1.4));
      for (const s of k.runs("o").filter((r) => r.z > 10)) k.at(s.x + 0.5, s.z + 0.5, () => {
        if (s.x < 10) { k.box(OAK, -0.4, 0, -0.2, 0.4, 1.15, 0.0); for (let i = 0; i < 3; i++) { k.box(LIGHT, -0.4, 0.2 + i * 0.32, 0, 0.4, 0.23 + i * 0.32, 0.18 - i * 0.03); for (let j = 0; j < 3; j++) k.box(["#c8504a", "#4b7fa8", "#e6d08f", "#5f9a6b"][(i + j) % 4], -0.35 + j * 0.25, 0.23 + i * 0.32, 0.02, -0.16 + j * 0.25, 0.48 + i * 0.32, 0.08); } }
        else { k.cyl(DARK, 0, 0, 0, 0.06, 0.26, 0.2).cyl(DARK, 0, 0, 0.06, 1.6, 0.035); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; k.bar(GOLD, [0, 1.45, 0], [Math.cos(a) * 0.22, 1.56, Math.sin(a) * 0.22], 0.018); } k.soft("#4b5d78", -0.34, 0.62, -0.08, -0.08, 1.48, 0.14, 0.08).soft("#a8623f", 0.06, 0.7, -0.02, 0.32, 1.48, 0.2, 0.08).cyl(INK, 0.02, 0, 1.58, 1.7, 0.13, 0.1).cyl(INK, 0.02, 0, 1.56, 1.59, 0.2); }
      });
      // Things people have left on the gallery pews.
      k.soft("#a8623f", 3.1, 0.47, 10.3, 3.5, 0.62, 10.6, 0.05).box("#4b7fa8", 6.2, 0.47, 10.3, 6.5, 0.5, 10.55).soft("#5f7fa8", 15.4, 0.47, 12.3, 15.9, 0.66, 12.62, 0.06).box(PAPER, 17.5, 0.47, 10.3, 17.8, 0.49, 10.6).ball("#c8504a", 4.4, 0.58, 12.45, 0.12, 0.6);
      k.rug("#c9a25a", 9.94, 10, 10.0, 15.9, 0.018).rug("#c9a25a", 12, 10, 12.06, 15.9, 0.018);
      plaque(k, "PUBLIC GALLERY", 5.5, 0.2, 14.99, 0.14, DARK, GOLD); plaque(k, "SILENCE PLEASE", 16.5, 0.2, 14.99, 0.14, DARK, GOLD);
      wallClock(k, 4.0, 2.5, 1, GOLD);
      // The lamp that shows the court is sitting, and pendant globes.
      k.box(DARK, 17.35, 2.3, 1, 19.05, 2.72, 1.05); letters(k, "IN SESSION", 18.2, 2.51, 1.05, 0.17, "#ffd27a", true);
      k.moving(17.05, 2.51, 1.1, (m) => m.ball("#ff6b57", 0, 0, 0, 0.11, 1, { glow: true }), (o, t) => { o.scale.setScalar(0.85 + Math.sin(t * 2.4) * 0.15); });
    },
  };
}
