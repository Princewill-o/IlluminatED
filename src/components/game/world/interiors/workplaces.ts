import type { RoomDesign, RoomKit } from "./kit";
import { counter, pendant, wallSign } from "./props";
import { type Look, mug, type Pieces, STEEL, WHITE } from "./wp-common";
import { LOOKS, officeLook } from "./wp-looks";
import { PIECES } from "./wp-pieces";

import type { Piece, WorkLayout } from "@/game/core/workplace-layouts";
import { layoutForMap } from "@/game/core/workplace-layouts";
import { TILE, type WorldMap } from "@/game/core/world";

/**
 * Company offices (workplace-*), office-* and the Venture Yard. Where things stand comes from
 * game/core/workplace-layouts.ts; how each room is painted from wp-looks.ts; and the furniture itself
 * from the wp-*.ts files, one drawing function per kind of piece.
 */

/** Turns a floor plan's pieces into furniture. */
export function drawPieces(k: RoomKit, pieces: Piece[], look: Look, library: Pieces = PIECES) {
  const moving = k.moving.bind(k);
  for (const p of pieces) {
    // Pieces move their parts around their own corner; the kit's movers work in room coordinates.
    k.moving = (x, y, z, part, tick) => moving(x, y, z, part, (o, t, dt, near) => { o.position.x -= p.x; o.position.z -= p.y; tick(o, t, dt, near); o.position.x += p.x; o.position.z += p.y; });
    const draw = library[p.kind];
    if (!draw) throw new Error(`No drawing for "${p.kind}" in ${k.map.id}`);
    k.at(p.x, p.y, () => draw(k, p.w, p.d, look, p.opt));
  }
  k.moving = moving;
}

/** The breakout kitchen under the raised floor of the east wing, in the company's colours. */
function wing(k: RoomKit, map: WorldMap, look: Look) {
  const lift = map.portals.find((p) => p.id === "lift");
  for (const s of k.runs("k").filter((r) => r.x >= (lift ? lift.rect.x / TILE : map.cols) && r.z === 1)) k.at(s.x, s.z, () => {
    counter(k, s.w, 0.95, look.a, look.top);
    k.soft("#c9d0d8", 0.25, 0.85, 0.2, 0.75, 1.25, 0.6, 0.04).box("#2b3340", 0.32, 0.92, 0.6, 0.68, 1.06, 0.62);
    k.box(STEEL, 1.2, 0.845, 0.3, 1.75, 0.86, 0.75).bar(STEEL, [1.48, 0.85, 0.25], [1.48, 1.12, 0.4], 0.02);
    for (let i = 0; i < 4; i++) mug(k, 2.15 + i * 0.18, 0.85, 0.5, [look.a, look.b, WHITE, look.a][i]);
  });
  for (const s of k.runs("F").filter((r) => r.z === 1)) k.at(s.x, s.z, () => k.soft("#e8ecef", 0.08, 0, 0.1, 0.92, 1.55, 0.85, 0.05).box(look.a, 0.08, 1.0, 0.85, 0.92, 1.03, 0.87).box(STEEL, 0.76, 0.6, 0.85, 0.82, 0.92, 0.9).box(STEEL, 0.76, 1.1, 0.85, 0.82, 1.35, 0.9));
  // Cladding round the lift shaft, just proud of the wall behind it.
  if (lift) { const x = lift.rect.x / TILE, z = lift.rect.y / TILE - 2; k.box("#8d949d", x - 0.012, 0, z - 0.012, x + 2.012, 3.012, z + 2.012); }
}

export function design(map: WorldMap): RoomDesign | null {
  const layout: WorkLayout | null = layoutForMap(map.id, map.design?.theme), look = map.id.startsWith("office-") ? officeLook(map.design?.theme, map.accent) : LOOKS[map.id.replace("workplace-", "")] ?? LOOKS.accenture;
  if (!layout) return null;
  const styleAt = (x: number, z: number) => look.zones?.[zone(x, z)?.tone ?? ""] ?? look.floor;
  const zone = (x: number, z: number) => layout.zones.findLast((a) => x >= a.x && x < a.x + a.w && z >= a.y && z < a.y + a.d);
  const c: Look = { ...look, name: map.name };
  return {
    floor(x, z) {
      const [style, p, q] = styleAt(x, z);
      if (style === "check") return (x + z) % 2 ? p : q;
      if (style === "boards") return z % 2 ? p : q;
      if (style === "stripes") return x % 2 ? p : q;
      if (style === "tiles") return x % 3 === 0 && z % 3 === 0 ? q : p;
      return ((x >> 1) + (z >> 1)) % 2 ? q : p; // "soft": big carpet squares
    },
    wall: look.wall, skirting: look.skirting ?? look.dark, dado: look.dado, window: look.window,
    furnish(k) {
      const mid = layout.cols / 2;
      for (const x of layout.windows) k.box("#fbfaf5", x + 0.04, 1.1, 1, x + 1.96, 2.5, 1.05).box(look.window ?? "#9fd2ef", x + 0.12, 1.18, 1.05, x + 1.88, 2.42, 1.06, { glow: true }).box("#fbfaf5", x + 0.97, 1.18, 1.06, x + 1.03, 2.42, 1.075).box("#fbfaf5", x, 1.03, 1, x + 2, 1.1, 1.13);
      // Floorboards: seams along each row and staggered board ends.
      for (let z = 1; z < layout.rows - 1; z++) for (let x = 1; x < map.cols - 1;) {
        const s = styleAt(x, z), from = x;
        while (x < map.cols - 1 && styleAt(x, z) === s && !"#WG".includes(map.tiles[z][x])) x++;
        if (x === from) { x++; continue; }
        if (s[0] !== "boards") continue;
        for (const y of [0, 0.5]) { k.box(look.seam ?? s[2], from, 0.008, z + y - 0.012, x, 0.0125, z + y + 0.012); for (let e = from + ((z * 5 + y * 6) % 4) + 0.5; e < x; e += 4) k.box(look.seam ?? s[2], e, 0.008, z + y, e + 0.024, 0.0125, z + y + 0.5); }
      }
      drawPieces(k, layout.pieces, c);
      wing(k, map, c);
      const [sx, sw] = look.sign ?? [mid, 5], mirrored = map.id.startsWith("office-") && layout.pieces.find((p) => p.kind === "rcpt")!.x > mid;
      if (sw) wallSign(k, map.name, mirrored ? layout.cols - sx : sx, 2.66, look.signZ ?? 1, { bg: look.dark, fg: look.signInk ?? "#ffffff", w: sw, h: 0.52 }, look.b);
      if (look.pendants) for (const [x, z] of look.pendants) k.at(x, z, () => pendant(k, look.b, 2.35));
      // A doormat in the company's colours.
      k.rug(look.dark, mid - 1.4, layout.rows - 2.9, mid + 1.4, layout.rows - 2.05, 0.02).rug(look.a, mid - 1.25, layout.rows - 2.78, mid + 1.25, layout.rows - 2.17, 0.026);
    },
  };
}
