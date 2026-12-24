import { type Lot, addCarParks } from "./car-parks";
import { buildCityCentre } from "./city-centre";
import { COMPANIES } from "./companies";
import { expandLondon } from "./london-districts";
import { expandOutskirts } from "./london-outskirts";
import { universitiesInCity } from "./universities";

/**
 * London: the main IlluminatED world. A stylised map of central London with the
 * Thames, its bridges, the landmarks, the City (where the company simulations
 * have their HQs), terraced homes in Brixton and Underground stations that work
 * as teleports.
 *
 * This file is the single source of truth: it builds the walkable tile grid the
 * game uses AND the list of 3D things Blender builds and renders
 * (scripts/world/build_london.py reads `londonScene()` as JSON), so the picture
 * and the collisions always line up. Units are tiles (32px). North is up.
 */

export const LONDON_COLS = 256;
export const LONDON_ROWS = 200;

export type Thing =
  | {
      kind: "building";
      id: string;
      x: number;
      y: number;
      w: number;
      h: number;
      height: number;
      colour: string;
      roof: string;
      style:
        "terrace" | "shop" | "office" | "glass" | "brick" | "stone" | "company";
      accent?: string;
      label?: string;
      companyId?: string;
    }
  | {
      kind: "landmark";
      id: string;
      name:
        | "big-ben"
        | "parliament"
        | "eye"
        | "st-pauls"
        | "shard"
        | "gherkin"
        | "tower-bridge"
        | "tower"
        | "battersea"
        | "tate"
        | "palace"
        | "canary"
        | "town-hall"
        | "fountain";
      x: number;
      y: number;
      w: number;
      h: number;
    }
  | {
      kind: "tree" | "blossom" | "lamp" | "bench" | "phonebox" | "postbox" | "busstop";
      id: string;
      x: number;
      y: number;
    }
  | {
      /** A small stall on a square: solid, but not a building you can enter. */
      kind: "kiosk";
      id: string;
      model: "kiosk-cafe" | "kiosk-fruit" | "kiosk-ice-cream";
      label: string;
      x: number;
      y: number;
      w: number;
      h: number;
    }
  | {
      kind: "station";
      id: string;
      name: string;
      x: number;
      y: number;
      w: number;
      h: number;
    };

export interface Station {
  id: string;
  name: string;
  /** Exit spot in tiles (where you appear). */
  exit: { x: number; y: number };
  lines: string[];
}

/** Parody Underground lines (colours are our own). */
export const LINES: Record<string, { name: string; colour: string }> = {
  revision: { name: "Revision line", colour: "#2b5fd9" },
  careers: { name: "Careers line", colour: "#5fd3a5" },
  homeward: { name: "Homeward line", colour: "#ffb26b" },
  city: { name: "City line", colour: "#ff7a6b" },
};

export interface Built {
  tiles: string[];
  things: Thing[];
  stations: Station[];
  spawn: { x: number; y: number };
  /** River centre line (tiles) for the boats. */
  river: [number, number][];
  /** Road loops for buses and cabs (tile centres). */
  routes: [number, number][][];
}

/** River centre row for a column (the Thames' bends, simplified). */
function riverY(x: number) {
  const pts: [number, number][] = [
    [0, 39],
    [14, 40],
    [24, 44],
    [32, 45],
    [40, 42],
    [52, 40],
    [64, 41],
    [74, 41],
    [82, 44],
    [88, 49],
    [96, 47],
  ];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    if (x <= x1) return Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0));
  }
  return pts[pts.length - 1][1];
}

let cache: Built | null = null;

let carParks: Lot[] = [];
/** The city's car parks (tile rectangles and which way they face the road). */
export function cityCarParks(): Lot[] { buildLondon(); return carParks; }

export function buildLondon(): Built {
  if (cache) return cache;
  const W = 112;
  const H = 88;
  const t = Array.from({ length: H }, () =>
    Array.from({ length: W }, () => "g"),
  );
  const set = (x: number, y: number, ch: string) => {
    if (x >= 0 && y >= 0 && x < W && y < H) t[y][x] = ch;
  };
  const get = (x: number, y: number) => t[y]?.[x];
  const fill = (x: number, y: number, w: number, h: number, ch: string) => {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) set(i, j, ch);
  };
  const things: Thing[] = [];
  const stations: Station[] = [];
  // Reserve real front doors before adding later buildings or street furniture.
  const entrances = new Set<string>();
  const reserve = (x: number, y: number, w = 1, h = 1) => {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) entrances.add(`${i},${j}`);
  };
  let n = 0;
  const id = (p: string) => `${p}-${n++}`;
  const free = (x: number, y: number, w = 1, h = 1) => {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++)
        if (
          entrances.has(`${i},${j}`) ||
          !["g", "-", "_"].includes(get(i, j) ?? "#")
        )
          return false;
    return true;
  };

  // ── The Thames, with embankment walks on both banks ──────────────────────
  for (let x = 0; x < W; x++) {
    const c = riverY(x);
    for (let y = c - 3; y <= c + 2; y++) set(x, y, "w");
    set(x, c - 4, "-");
    set(x, c + 3, "-");
  }
  const north = (x: number) => riverY(x) - 5; // last row of north-bank land before the walk
  const south = (x: number) => riverY(x) + 4; // first row of south-bank land after the walk

  // ── Roads ─────────────────────────────────────────────────────────────────
  // Four driving tiles: two generous lanes, with a pavement on each side.
  // The centre is x + 1 / y + 1; traffic travels one tile either side of it.
  const isRoad = (ch: string | undefined) => ch === "=" || ch === ":";
  const hroad = (y: number, x0 = 0, x1 = W) => {
    fill(x0, y - 2, x1 - x0, 1, "-");
    fill(x0, y - 1, x1 - x0, 4, "=");
    fill(x0, y, x1 - x0, 1, ":");
    fill(x0, y + 3, x1 - x0, 1, "-");
  };
  const vroad = (x: number, y0: number, y1: number) => {
    for (let y = y0; y < y1; y++) {
      const bridge = [-1, 0, 1, 2].some((dx) => get(x + dx, y) === "w");
      if (!isRoad(get(x - 2, y))) set(x - 2, y, bridge ? "|" : "-");
      if (!isRoad(get(x + 3, y))) set(x + 3, y, bridge ? "|" : "-");
      fill(x - 1, y, 4, 1, "=");
    }
  };
  hroad(20);
  hroad(60);
  hroad(76);
  vroad(100, 0, H);
  for (const x of [15, 34, 52, 70]) vroad(x, 0, H);
  vroad(88, 0, 36);
  // Millennium-style footbridge.
  for (let y = 0; y < H; y++)
    if (get(44, y) === "w") {
      set(43, y, "|");
      set(44, y, "_");
      set(45, y, "|");
    }
  const routes: [number, number][][] = [
    // Every segment (including closure) follows a continuous road centreline.
    [
      [16, 21],
      [71, 21],
      [71, 61],
      [35, 61],
      [35, 21],
    ],
    [
      [53, 21],
      [101, 21],
      [101, 77],
      [71, 77],
      [71, 21],
      [53, 21],
    ],
    [
      [16, 21],
      [16, 61],
      [53, 61],
      [53, 21],
    ],
  ];

  // ── Paved districts: the West End, the City and the South Bank are streets and plazas, not lawns.
  const pave = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) if (get(x, y) === "g") set(x, y, "-");
  };
  pave(16, 0, 34, 37);
  pave(36, 16, 52, 37);
  pave(53, 0, 88, 37);
  pave(36, 46, 71, 58);

  // ── Hyde Park (north-west) with the Serpentine ──────────────────────────
  for (let y = 2; y < 18; y++)
    for (let x = 1; x < 13; x++)
      if (get(x, y) === "g" && (x + y) % 7 === 0) set(x, y, "f");
  fill(3, 8, 7, 3, "w");
  for (let x = 1; x < 14; x++) set(x, 14, "_");
  for (let y = 1; y < 19; y++) set(7, y, get(7, y) === "w" ? "w" : "_");
  for (const [x, y] of [
    [2, 3],
    [5, 2],
    [11, 3],
    [12, 7],
    [2, 13],
    [11, 12],
    [4, 17],
    [10, 17],
    [12, 16],
    [2, 6],
    [9, 5],
  ]) {
    set(x, y, "T");
    things.push({ kind: "tree", id: id("tree"), x, y });
  }
  for (const [x, y] of [
    [5, 14],
    [9, 14],
  ]) {
    set(x, y + 1, "B");
    things.push({ kind: "bench", id: id("bench"), x, y: y + 1 });
  }
  things.push({
    kind: "landmark",
    id: "palace",
    name: "palace",
    x: 1,
    y: 23,
    w: 12,
    h: 8,
  });
  fill(1, 23, 12, 8, "X");
  set(7, 31, "-");

  // ── Shared helpers for blocks of buildings ───────────────────────────────
  const COLOURS = [
    "#e8d6b9",
    "#cfd8e8",
    "#f1c6b5",
    "#d9e8cf",
    "#efe1a8",
    "#e6c9e8",
    "#c9e4ec",
    "#f0d2a0",
  ];
  const ROOFS = ["#5a4a6b", "#4a5a7a", "#6b4a4a", "#3f5a4a"];
  const land = (x: number, y: number, w = 1, h = 1) => {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++)
        if (
          entrances.has(`${i},${j}`) ||
          !["g", "f", "-"].includes(get(i, j) ?? "#")
        )
          return false;
    // Keep the pavement along every road clear.
    for (let j = y - 1; j <= y + h; j++)
      for (let i = x - 1; i <= x + w; i++)
        if (["=", ":", "|", "w"].includes(get(i, j) ?? "")) return false;
    return true;
  };
  const building = (
    x: number,
    y: number,
    w: number,
    h: number,
    height: number,
    style: Extract<Thing, { kind: "building" }>["style"],
    extra: Partial<Extract<Thing, { kind: "building" }>> = {},
  ) => {
    if (!land(x, y, w, h)) return false;
    for (let i = x; i < x + w; i++)
      if (!["g", "f", "-", "_"].includes(get(i, y + h) ?? "#")) return false;
    fill(x, y, w, h, "X");
    const k = (x * 7 + y * 13) % COLOURS.length;
    things.push({
      kind: "building",
      id: id("b"),
      x,
      y,
      w,
      h,
      height,
      colour: COLOURS[k],
      roof: ROOFS[(x + y) % ROOFS.length],
      style,
      ...extra,
    });
    reserve(x, y + h, w);
    // Keep key venues clear of later homes, trees and street furniture.
    if (extra.companyId || extra.label) reserve(x - 1, y + h, w + 2, 3);
    return true;
  };
  const station = (
    sid: string,
    name: string,
    x: number,
    y: number,
    lines: string[],
    exit: { x: number; y: number },
  ) => {
    fill(x, y, 3, 2, "X");
    things.push({ kind: "station", id: sid, name, x, y, w: 3, h: 2 });
    stations.push({ id: sid, name, exit, lines });
    reserve(x, y + 2, 5, 2);
    reserve(Math.floor(exit.x), Math.floor(exit.y));
  };
  const street = (x: number, y: number) => {
    const kinds = ["lamp", "lamp", "phonebox", "postbox", "busstop"] as const;
    let k: (typeof kinds)[number] = kinds[(x * 3 + y) % kinds.length];
    // Bus stops every other block, not on every corner.
    if (k === "busstop" && Math.floor(x / 10) % 2 === 1) k = "lamp";
    if (!free(x, y)) return;
    set(x, y, k === "lamp" ? "L" : "X");
    things.push({ kind: k, id: id(k), x, y });
  };

  // ── West End (north of the top road, between the park and St Paul's) ────
  for (let x = 19; x < 30; x += 4)
    building(x, 6, 4, 6, 3 + ((x / 4) % 2), "shop");
  for (let x = 19; x < 30; x += 5) building(x, 13, 4, 4, 2.5, "terrace");
  station("oxford", "Oxford Circus", 25, 2, ["revision", "homeward"], {
    x: 26.5,
    y: 4.6,
  });

  // ── Westminster: Parliament, Big Ben and the station ────────────────────
  things.push({
    kind: "landmark",
    id: "parliament",
    name: "parliament",
    x: 18,
    y: north(24) - 6,
    w: 12,
    h: 4,
  });
  fill(18, north(24) - 6, 12, 4, "X");
  things.push({
    kind: "landmark",
    id: "big-ben",
    name: "big-ben",
    x: 30,
    y: north(30) - 6,
    w: 2,
    h: 2,
  });
  fill(30, north(30) - 6, 2, 2, "X");
  station("westminster", "Westminster", 18, 24, ["revision", "careers"], {
    x: 19.5,
    y: 26.6,
  });

  // ── St Paul's and Covent Garden ──────────────────────────────────────────
  things.push({
    kind: "landmark",
    id: "st-pauls",
    name: "st-pauls",
    x: 38,
    y: 5,
    w: 10,
    h: 10,
  });
  fill(38, 5, 10, 10, "X");
  for (let x = 37; x < 51; x += 4) building(x, 24, 3, 4, 2.5, "brick");
  for (let x = 37; x < 51; x += 5) building(x, 30, 4, 3, 2, "shop");

  // ── Employer HQs across several London districts ────────────────────────
  // Keep a few offices in the City while placing others in the West End,
  // South Bank and eastern riverside so work destinations are not one cluster.
  const slots: [number, number][] = [
    [56, 12],
    [60, 12],
    [64, 12],
    [74, 12],
    [78, 12],
    [82, 12],
    [86, 37],
    [40, 46],
    [44, 51],
    [74, 25],
    [82, 25],
    [92, 25],
    [56, 69],
  ];
  COMPANIES.forEach((c, i) => {
    const [x, y] = slots[i];
    if (
      !building(x, y, 3, 5, 4 + (i % 3), "company", {
        accent: c.accent,
        label: c.name,
        companyId: c.id,
      })
    )
      throw new Error(`No room for ${c.id}`);
  });
  // A dedicated hospital plot replaces the old nearest-building guess. Its
  // address, entrance and model now refer to the same real ten-tile frontage.
  if (!building(56, 25, 10, 8, 8, "stone", {
    id: "city-hospital", label: "St Thomas' Hospital", accent: "#287a78", colour: "#edf3ed", roof: "#5f8182",
  })) throw new Error("No room for the city hospital");
  things.push({
    kind: "landmark",
    id: "gherkin",
    name: "gherkin",
    x: 82,
    y: 31,
    w: 4,
    h: 4,
  });
  fill(82, 31, 4, 4, "X");
  station("bank", "Bank", 62, 2, ["city", "revision"], { x: 63.5, y: 4.6 });
  for (let x = 54; x < 87; x += 6) building(x, 4, 4, 5, 3.5, "stone");

  // ── Tower of London, Tower Bridge and Tower Hill ─────────────────────────
  things.push({
    kind: "landmark",
    id: "tower",
    name: "tower",
    x: 74,
    y: north(76) - 6,
    w: 7,
    h: 5,
  });
  fill(74, north(76) - 6, 7, 5, "X");
  things.push({
    kind: "landmark",
    id: "tower-bridge",
    name: "tower-bridge",
    x: 69,
    y: riverY(70) - 4,
    w: 4,
    h: 7,
  });
  station("tower-hill", "Tower Hill", 82, north(84) - 4, ["city", "careers"], {
    x: 83.5,
    y: north(84) - 1.4,
  });

  // ── South Bank: the Eye, Waterloo, the Tate, the Shard ───────────────────
  things.push({
    kind: "landmark",
    id: "eye",
    name: "eye",
    x: 24,
    y: south(26),
    w: 6,
    h: 2,
  });
  fill(24, south(26), 6, 2, "X");
  station("waterloo", "Waterloo", 37, 50, ["revision", "homeward", "careers"], {
    x: 38.5,
    y: 52.6,
  });
  things.push({
    kind: "landmark",
    id: "tate",
    name: "tate",
    x: 46,
    y: south(48) + 1,
    w: 5,
    h: 5,
  });
  fill(46, south(48) + 1, 5, 5, "X");
  things.push({
    kind: "landmark",
    id: "shard",
    name: "shard",
    x: 58,
    y: 50,
    w: 4,
    h: 4,
  });
  fill(58, 50, 4, 4, "X");
  station("london-bridge", "London Bridge", 56, 54, ["city", "homeward"], {
    x: 57.5,
    y: 56.6,
  });
  for (let x = 63; x < 69; x += 4) building(x, 51, 3, 4, 3, "brick");

  // ── East: Canary Wharf towers ────────────────────────────────────────────
  things.push({
    kind: "landmark",
    id: "canary",
    name: "canary",
    x: 76,
    y: 53,
    w: 12,
    h: 5,
  });
  fill(76, 53, 12, 5, "X");
  station("canary", "Canary Wharf", 90, 55, ["careers"], { x: 91.5, y: 57.6 });

  // ── Battersea Power Station (south-west) ─────────────────────────────────
  things.push({
    kind: "landmark",
    id: "battersea",
    name: "battersea",
    x: 2,
    y: south(6) + 1,
    w: 10,
    h: 7,
  });
  fill(2, south(6) + 1, 10, 7, "X");

  // ── Brixton: rows of terraced homes, everyone's front door ──────────────
  for (let x = 1; x < 66; x += 3) {
    if (x >= 14 && x <= 18) continue;
    if (x >= 33 && x <= 37) continue;
    if (x >= 51 && x <= 55) continue;
    building(x, 64, 3, 3, 2.2, "terrace", {
      colour: COLOURS[(x * 5) % COLOURS.length],
    });
    building(x, 55 + (x > 40 ? 2 : 0), 3, 3, 2.2, "terrace", {
      colour: COLOURS[(x * 3 + 1) % COLOURS.length],
    });
  }
  station("brixton", "Brixton", 75, 64, ["homeward", "revision"], {
    x: 76.5,
    y: 66.6,
  });
  // Your front door (everyone sees their own house here).
  things.push({
    kind: "building",
    id: "my-house",
    x: 8,
    y: 68,
    w: 4,
    h: 3,
    height: 2.6,
    colour: "#f2d9a6",
    roof: "#2d1b69",
    style: "terrace",
    label: "Your house",
  });
  fill(8, 68, 4, 3, "X");
  reserve(8, 71, 4);
  for (let x = 0; x < 66; x++) if (get(x, 67) === "g") set(x, 67, "-");

  // Study Quarter: a connected new eastern district and a southern green walk.
  building(91, 65, 6, 5, 3.2, "brick", {
    id: "makerspace",
    label: "Makerspace",
    colour: "#bedbe2",
  });
  building(104, 65, 6, 5, 2.8, "shop", {
    id: "study-club",
    label: "Study Quarter Club",
    colour: "#d5c7eb",
  });
  station("study-quarter", "Study Quarter", 92, 79, ["revision", "careers"], {
    x: 94,
    y: 82.5,
  });
  for (let x = 2; x < 109; x++) if (get(x, 82) === "g") set(x, 82, "_");
  fill(87, 79, 3, 6, "_");
  things.push({ kind: "busstop", id: "study-quarter-bus", x: 97, y: 74 });
  for (const [x, y] of [
    [82, 80],
    [86, 84],
    [104, 82],
    [108, 84],
  ]) {
    things.push({ kind: "bench", id: id("bench"), x, y });
    set(x, y, "B");
  }
  for (let x = 91; x < 111; x++) if (get(x, 71) === "g") set(x, 71, "-");

  // Distinct roadside venues: each has a large building, its own landscaped
  // plot and a two-tile forecourt. They come after the original West End shops
  // so the pizza/dealership/supermarket/pharmacy keep their existing roles.
  const foodPlots = [
    {
      id: "mcdonalds",
      label: "Big Bun Burgers",
      x: 104,
      y: 33,
      colour: "#f0d4a0",
      accent: "#f5bd24",
      roof: "#c94739",
    },
    {
      id: "kfc",
      label: "Cluck & Co.",
      x: 80,
      y: 66,
      colour: "#f5e4d4",
      accent: "#dc3a38",
      roof: "#ae2d31",
    },
    {
      id: "starbucks",
      label: "Hearth & Bean",
      x: 104,
      y: 51,
      colour: "#e5dcc9",
      accent: "#287956",
      roof: "#315744",
    },
  ];
  for (const plot of foodPlots) {
    const { x, y } = plot;
    if (!building(x, y, 6, 4, 2.4, "shop", { ...plot, x, y }))
      throw new Error(`No room for ${plot.id}`);
    for (let j = y - 1; j <= y + 5; j++)
      for (let i = x - 1; i <= x + 6; i++) {
        if (["g", "f", "-", "_"].includes(get(i, j) ?? "")) set(i, j, "-");
      }
    reserve(x - 1, y - 1, 8, 7);
  }

  // Connected parks and small gardens take the place of vacant outer blocks.
  // Boundaries and crossing paths keep them legible from the street; a few
  // intentional trees and benches replace the old random field-wide scatter.
  const parks = [
    { x: 1, y: 1, w: 12, h: 17 }, // Hyde Park and the Serpentine.
    { x: 38, y: 34, w: 11, h: 3 }, // Cathedral riverside garden.
    { x: 2, y: 79, w: 11, h: 4 }, // South Walk pocket park.
    { x: 76, y: 79, w: 14, h: 7 }, // Reading garden.
    { x: 105, y: 40, w: 6, h: 3 }, // East riverside park.
    { x: 91, y: 5, w: 6, h: 12 }, // City pocket park.
  ];
  reserve(87, 79, 3, 6); // Reading-garden interaction and university approach.
  reserve(92, 82, 4, 3);
  for (const park of parks) {
    reserve(park.x, park.y, park.w, park.h);
    for (let y = park.y; y < park.y + park.h; y++)
      for (let x = park.x; x < park.x + park.w; x++) {
        if (!["g", "f", "-", "_"].includes(get(x, y) ?? "")) continue;
        const edge =
          x === park.x ||
          x === park.x + park.w - 1 ||
          y === park.y ||
          y === park.y + park.h - 1;
        const cross =
          x === park.x + Math.floor(park.w / 2) ||
          y === park.y + Math.floor(park.h / 2);
        set(x, y, edge || cross ? "_" : (x + y) % 9 === 0 ? "f" : "g");
      }
    for (const [dx, dy] of [
      [1, 1],
      [park.w - 2, park.h - 2],
    ]) {
      const x = park.x + dx,
        y = park.y + dy;
      if (!["g", "f"].includes(get(x, y) ?? "")) continue;
      set(x, y, "T");
      things.push({ kind: "tree", id: id("park-tree"), x, y });
    }
    for (const dx of [2, park.w - 3]) {
      const x = park.x + dx,
        y = park.y + Math.floor(park.h / 2) - 1;
      if (!["g", "f", "_", "-"].includes(get(x, y) ?? "")) continue;
      set(x, y, "B");
      things.push({ kind: "bench", id: id("park-bench"), x, y });
    }
  }

  // Terraced neighbourhoods occupy complete street blocks, with front paths
  // and small garden strips between rows. Never consume a door or park plot.
  // Hotels occupy real reserved plots before the smaller neighbourhood homes.
  let hotels = 0;
  for (const y of [25, 31, 49, 65, 71]) {
    for (const x of [24, 19, 38, 56, 74, 92, 104]) {
      if (hotels >= 2) break;
      if (building(x, y, 6, 4, 5.8 + hotels, "stone", {
        id: `hotel-${hotels}`, label: hotels === 0 ? "The Lantern Hotel" : "The Garden House Hotel",
        accent: hotels === 0 ? "#315b50" : "#704c47",
      })) hotels++;
    }
  }
  const blocks: [number, number][] = [
    [1, 13],
    [19, 32],
    [38, 50],
    [56, 68],
    [74, 86],
    [92, 98],
    [104, 111],
  ];
  let homes = 0;
  for (const y of [3, 9, 15, 25, 31, 49, 55, 65, 71, 81, 85])
    for (const [left, right] of blocks) {
      for (let x = left; x + 3 <= right; x += 3) {
        const h = y === 85 ? 2 : 3;
        if (
          !building(x, y, 3, h, 2 + (homes % 3), "terrace", {
            id: `neighbourhood-${homes}`,
            colour: COLOURS[homes % COLOURS.length],
          })
        )
          continue;
        for (let i = x; i < x + 3; i++)
          if (["g", "f", "-"].includes(get(i, y + h) ?? "")) set(i, y + h, "_");
        homes++;
      }
    }
  // Small mews fill leftover buildable pockets; reserved parks, doorways,
  // rivers and the full road width are still excluded by the plot builder.
  let mews = 0;
  for (const y of [6, 12, 28, 52, 68, 78])
    for (const [left, right] of blocks)
      for (let x = left; x + 3 <= right && mews < 10; x += 4)
        if (building(x,y,3,2,2,"terrace",{id:`mews-${mews}`})) mews++;
  // Public footpaths connect the fronts and divide remaining green land into
  // gardens and landscaped verges, instead of leaving uninterrupted fields.
  for (const y of [
    0, 5, 12, 18, 23, 29, 35, 48, 53, 58, 64, 68, 74, 79, 84, 87,
  ])
    for (let x = 0; x < W; x++)
      if (get(x, y) === "g" || get(x, y) === "f") set(x, y, "_");
  for (const x of [
    0, 4, 8, 12, 18, 22, 26, 30, 37, 41, 45, 49, 55, 59, 63, 67, 73, 77, 81, 85,
    91, 95, 98, 103, 107, 111,
  ])
    for (let y = 0; y < H; y++)
      if (get(x, y) === "g" || get(x, y) === "f") set(x, y, "_");

  // ── Street furniture and trees along the roads ───────────────────────────
  for (let x = 2; x < W - 2; x += 5) {
    street(x, 18);
    street(x, 23);
    street(x + 2, 58);
  }
  // Red telephone kiosks on city pavements, spaced across both river banks.
  // Existing entrance reservations keep doors and station exits clear.
  for (const [anchorX, anchorY] of [[8, 18], [28, 23], [48, 18], [68, 23], [88, 18], [103, 23], [8, 58], [28, 58], [48, 58], [68, 58], [88, 58], [103, 58], [8, 74], [28, 74], [48, 74], [68, 74], [88, 74], [8, 79], [28, 79], [48, 79], [68, 79], [88, 79]]) {
    for (let offset = 0; offset < 5; offset++) {
      const x = anchorX + offset, y = anchorY;
      if (!["-", "_"].includes(get(x, y) ?? "") || !free(x, y)) continue;
      if (things.some(thing => thing.kind === "phonebox" && Math.hypot(thing.x - x, thing.y - y) < 6)) break;
      // Leave an unobstructed pavement tile on either side of the kiosk.
      if (!free(x - 1, y) || !free(x + 1, y)) continue;
      set(x, y, "X");
      things.push({ kind: "phonebox", id: id("phonebox"), x, y });
      break;
    }
  }
  for (let x = 1; x < W - 1; x += 3) {
    const y = north(x) + 1;
    if (get(x, y) === "g" && free(x, y)) {
      set(x, y, x % 6 === 1 ? "T" : "L");
      things.push(
        x % 6 === 1
          ? { kind: "tree", id: id("tree"), x, y }
          : { kind: "lamp", id: id("lamp"), x, y },
      );
    }
  }

  // Planted pocket gardens spread throughout the city rather than concentrating
  // every tree in Hyde Park. Keep all reserved approaches and paved paths open.
  for (const thing of things) {
    if (thing.kind === "landmark" && thing.name === "battersea") reserve(thing.x + 4, thing.y + thing.h, 2, 1);
  }
  let planted = 0, gardenSeats = 0, gardenLamps = 0;
  const grassSpot = (x:number,y:number) =>
    ["g","f"].includes(get(x,y)??"") && !entrances.has(`${x},${y}`) &&
    Math.hypot(x-34,y-26)>4 &&
    !things.some(thing=>Math.hypot(thing.x-x,thing.y-y)<2);
  for(let cy=1;cy<H-2;cy+=11) for(let cx=1;cx<W-2;cx+=14) {
    if(planted>=36) break;
    const candidates:{x:number;y:number;score:number}[]=[];
    for(let y=cy;y<Math.min(cy+11,H-2);y++) for(let x=cx;x<Math.min(cx+14,W-2);x++) {
      if(!grassSpot(x,y)) continue;
      const path=[get(x-1,y),get(x+1,y),get(x,y-1),get(x,y+1)].some(tile=>tile==="_"||tile==="-");
      if(!path) continue;
      candidates.push({x,y,score:Math.hypot(x-(cx+7),y-(cy+5))});
    }
    candidates.sort((a,b)=>a.score-b.score||a.y-b.y||a.x-b.x);
    for(const {x,y} of candidates.slice(0,1)) {
      set(x,y,"T");things.push({kind:"tree",id:id("garden-tree"),x,y});planted++;
      // Nearby seats and lanterns occupy spare grass, never the public path.
      for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]) {
        const px=x+dx,py=y+dy;
        if(!grassSpot(px,py)) continue;
        const besidePath=[get(px-1,py),get(px+1,py),get(px,py-1),get(px,py+1)].some(tile=>tile==="_"||tile==="-");
        if(!besidePath) continue;
        const kind=gardenSeats<=gardenLamps?"bench":"lamp";
        if(kind==="bench"&&gardenSeats>=8||kind==="lamp"&&gardenLamps>=8) break;
        set(px,py,kind==="bench"?"B":"L");things.push({kind,id:id("garden-furniture"),x:px,y:py});
        if(kind==="bench")gardenSeats++;else gardenLamps++;
        break;
      }
    }
  }

  // Walkways to every door: make sure the tile in front of each building is walkable.
  for (const th of things) {
    if (th.kind === "building" || th.kind === "station") {
      const y = th.y + th.h;
      for (let x = th.x; x < th.x + th.w; x++)
        if (get(x, y) === "g" || get(x, y) === "f") set(x, y, "-");
    }
  }

  cache = {
    tiles: t.map((r) => r.join("")),
    things,
    stations,
    spawn: { x: 34 * 32 + 16, y: 26 * 32 },
    river: Array.from(
      { length: Math.ceil(W / 4) + 1 },
      (_, i) => [i * 4, riverY(i * 4) - 0.5] as [number, number],
    ),
    routes,
  };
  cache = buildCityCentre(expandOutskirts(expandLondon(cache, 176, 136), LONDON_COLS, LONDON_ROWS));
  // Car parks on spare grass beside the roads, each with a dropped kerb to drive in.
  const occupied = cache.things.map((th) => ({ x: th.x, y: th.y, w: "w" in th ? th.w : 1, h: "h" in th ? th.h : 1 }));
  const lotPlan = addCarParks(cache.tiles, 48, occupied);
  carParks = lotPlan.lots;
  cache = { ...cache, tiles: lotPlan.tiles };
  const plots = cache.things.filter((thing):thing is Extract<Thing,{kind:"building"}>=>thing.kind==="building"&&!thing.companyId&&["district-campus-labs","district-campus-library","district-campus-studios"].includes(thing.id));
  const extra = cache.things.find((thing):thing is Extract<Thing,{kind:"building"}>=>thing.kind==="building"&&!thing.companyId&&thing.style==="stone"&&thing.id.startsWith("district-")&&!thing.id.includes("hospital")&&!plots.includes(thing));
  if(extra)plots.push(extra);
  universitiesInCity("city").forEach((university,index)=>{const plot=plots[index];if(plot){plot.id=`university-site-${university.id}`;plot.label=university.fullName;plot.accent=university.colour;}});
  return cache;
}

/** What Blender needs to build the 3D city (scripts/world/export-london.mjs writes it out). */
export function londonScene() {
  const b = buildLondon();
  return {
    cols: LONDON_COLS,
    rows: LONDON_ROWS,
    tiles: b.tiles,
    things: b.things,
    stations: b.stations,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Your home: a private room everyone has. Rendered in Blender in three
// colourways (scripts/world/build_home.py); single player, nobody else can enter.
// ─────────────────────────────────────────────────────────────────────────────

export const HOME_COLS = 20;
export const HOME_ROWS = 14;
export const HOME_STYLES = 3;

export type HomeThing = {
  id: string;
  name:
    | "bed"
    | "desk"
    | "wardrobe"
    | "shelf"
    | "tv"
    | "sofa"
    | "plant"
    | "petbed"
    | "lamp"
    | "table";
  x: number;
  y: number;
  w: number;
  h: number;
};

export function buildHome() {
  const W = HOME_COLS;
  const H = HOME_ROWS;
  const t = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x): string =>
      y < 2 || x === 0 || x === W - 1 || y === H - 1 ? "#" : ".",
    ),
  );
  const things: HomeThing[] = [
    { id: "bed", name: "bed", x: 1, y: 2, w: 4, h: 4 },
    { id: "wardrobe", name: "wardrobe", x: 6, y: 2, w: 3, h: 1 },
    { id: "shelf", name: "shelf", x: 10, y: 2, w: 3, h: 1 },
    { id: "desk", name: "desk", x: 14, y: 2, w: 4, h: 2 },
    { id: "tv", name: "tv", x: 14, y: 7, w: 4, h: 1 },
    { id: "sofa", name: "sofa", x: 14, y: 10, w: 4, h: 2 },
    { id: "table", name: "table", x: 7, y: 7, w: 3, h: 2 },
    { id: "petbed", name: "petbed", x: 2, y: 10, w: 2, h: 2 },
    { id: "plant-1", name: "plant", x: 1, y: 7, w: 1, h: 1 },
    { id: "plant-2", name: "plant", x: 18, y: 5, w: 1, h: 1 },
    { id: "lamp", name: "lamp", x: 5, y: 2, w: 1, h: 1 },
  ];
  for (const th of things)
    for (let y = th.y; y < th.y + th.h; y++)
      for (let x = th.x; x < th.x + th.w; x++)
        t[y][x] = th.name === "petbed" ? "." : "X";
  // Rug and the front door.
  for (let y = 6; y < 11; y++)
    for (let x = 6; x < 12; x++) if (t[y][x] === ".") t[y][x] = "l";
  t[H - 1][9] = "e";
  t[H - 1][10] = "e";
  return { cols: W, rows: H, tiles: t.map((r) => r.join("")), things };
}

/** Which colourway a player's home uses (stable per player). */
export function homeStyle(userId: string) {
  let h = 0;
  for (const c of userId) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % HOME_STYLES;
}
