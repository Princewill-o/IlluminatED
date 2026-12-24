import { officeSeed } from "./office-design";
import { officePlan, PLANS, VENTURE_PLAN, type Plan } from "./workplace-plans";

/**
 * Floor plans for the company offices, one short drawing per workplace. The map takes its solid tiles
 * from here and the 3D room (components/game/world/interiors) draws each piece on the same footprint,
 * so furniture always stands exactly where it blocks you.
 *
 * One thing per line:
 *   kind x y w d :option     a piece filling w by d tiles (1 by 1 if left out)
 *   ~kind x y w d :option    decoration that blocks nobody: on a wall, hanging, or flat on the floor
 *   chair x y :n|s|e|w       a seat (you can walk through it), facing that way; north if left out
 *   zone x y w d :a|b|c      a differently coloured patch of floor
 *   window x x x             windows in the back wall
 *   @ x y label              a work point, three tiles wide
 */
export interface Piece { kind: string; x: number; y: number; w: number; d: number; opt: string; solid: boolean }
export interface WorkLayout {
  cols: number; rows: number;
  pieces: Piece[];
  zones: { x: number; y: number; w: number; d: number; tone: string }[];
  windows: number[];
  stations: { x: number; y: number; label: string }[];
}

/** The tile each kind of furniture stands on; anything else is a counter ("k"). */
const TILE_OF: Record<string, string> = { rcpt: "r", desk: "d", sofa: "s", armchair: "s", plant: "p", shelf: "b", coffee: "o", meet: "t", board: "v" };
export const pieceTile = (p: Piece) => (p.kind === "chair" ? "c" : p.solid ? (TILE_OF[p.kind] ?? "k") : null);

export function parseLayout(cols: number, rows: number, text: string): WorkLayout {
  const out: WorkLayout = { cols, rows, pieces: [], zones: [], windows: [], stations: [] };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const [head, ...rest] = line.split(/\s+/);
    if (head === "window") { out.windows.push(...rest.map(Number)); continue; }
    if (head === "@") { out.stations.push({ x: Number(rest[0]), y: Number(rest[1]), label: rest.slice(2).join(" ") }); continue; }
    const opt = rest.at(-1)?.startsWith(":") ? rest.pop()!.slice(1) : "";
    const [x, y, w = 1, d = 1] = rest.map(Number);
    if (head === "zone") out.zones.push({ x, y, w, d, tone: opt || "a" });
    else out.pieces.push({ kind: head.replace("~", ""), x, y, w, d, opt, solid: !head.startsWith("~") && head !== "chair" });
  }
  return out;
}

const cache = new Map<string, WorkLayout>();
export function workplaceLayout(id: string): WorkLayout {
  const key = PLANS[id] ? id : "accenture";
  return parsed(key, PLANS[key]);
}
const parsed = (key: string, plan: Plan): WorkLayout => {
  let layout = cache.get(key);
  if (!layout) cache.set(key, (layout = parseLayout(plan.cols ?? 24, plan.rows ?? 19, plan.text)));
  return layout;
};
export const ventureLayout = () => parsed("venture-hub", VENTURE_PLAN);
export const officeLayout = (slug: string, theme: string) => { const seed = officeSeed(slug); return parsed(`office-${theme}-${seed}`, officePlan(theme, seed)); };
/** The floor plan behind a map, for the room that is drawn on it. */
export function layoutForMap(mapId: string, theme = "technology"): WorkLayout | null {
  if (mapId.startsWith("workplace-")) return workplaceLayout(mapId.slice(10));
  if (mapId.startsWith("office-")) return officeLayout(mapId.slice(7), theme);
  return mapId === "venture-hub" ? ventureLayout() : null;
}
