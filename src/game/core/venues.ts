import { TILE, type Portal, type PortalTarget, type Prop, type WorldMap } from "./world";

/**
 * Walk-in venues: every café, diner, shop and the town hall has a designed
 * inside (drawn by interiors/shops.ts), and the bigger
 * ones have an upstairs reached by a real staircase.
 *
 * Map ids: `venue-<id>` is the ground floor, `venue-<id>-up` the floor above.
 */
type Theme = "cafe" | "burger" | "chicken" | "pizza" | "shop" | "pharmacy" | "hall";
export interface Venue {
  id: string;
  name: string;
  theme: Theme;
  accent: string;
  /** What the counter does. */
  counter: { label: string; to: PortalTarget };
  /** The upstairs floor, when there is one. */
  upstairs?: { name: string; label: string; to: PortalTarget };
  /** A staff-only door (the restaurant's jobs). */
  staff?: { label: string; to: PortalTarget };
}

export const VENUES: Venue[] = [
  { id: "starbucks", name: "Hearth & Bean", theme: "cafe", accent: "#5b3a29",
    counter: { label: "Order at the counter: coffee break", to: { kind: "act", activity: "eat" } },
    upstairs: { name: "Upstairs lounge", label: "Study corner: revise and restore Focus", to: { kind: "act", activity: "study" } } },
  { id: "mcdonalds", name: "Big Bun Burgers", theme: "burger", accent: "#d6452a",
    counter: { label: "Order at the counter: grab a meal", to: { kind: "act", activity: "eat" } },
    upstairs: { name: "Big Bun Burgers · Upstairs seating", label: "Window booth: eat with a view", to: { kind: "act", activity: "eat" } } },
  { id: "kfc", name: "Cluck & Co.", theme: "chicken", accent: "#b72025",
    counter: { label: "Order at the counter: grab a meal", to: { kind: "act", activity: "eat" } },
    upstairs: { name: "Cluck & Co. · Upstairs seating", label: "Booth: eat with friends", to: { kind: "act", activity: "eat" } } },
  { id: "pizzazz", name: "Pizza Restaurant", theme: "pizza", accent: "#1f6b45",
    counter: { label: "Order at the counter: a slice and a drink", to: { kind: "act", activity: "eat" } },
    upstairs: { name: "Pizza Restaurant · Upstairs dining room", label: "Window table: share a pizza", to: { kind: "act", activity: "eat" } },
    staff: { label: "Staff door: work at the pizza restaurant", to: { kind: "work", workplace: "pizzazz" } } },
  { id: "tescow", name: "Tesco Express", theme: "shop", accent: "#1f5fa8",
    counter: { label: "Checkout: drinks and meal deals", to: { kind: "shop", shop: "tescow" } } },
  { id: "bootz", name: "Boots Pharmacy", theme: "pharmacy", accent: "#1d4e9e",
    counter: { label: "Pharmacy counter: medicine", to: { kind: "shop", shop: "bootz" } } },
  { id: "town-hall", name: "Town Hall", theme: "hall", accent: "#704c47",
    counter: { label: "Civic library: read and restore Focus", to: { kind: "act", activity: "study" } },
    upstairs: { name: "Town Hall · Council gallery", label: "Networking event: meet people from your future industry", to: { kind: "networking", venue: "town-hall" } } },
];
export const venueById = (id: string) => VENUES.find((v) => v.id === id);

/** Restaurants: the kitchen floor behind the counter, the queue in front of it and the doormat. */
const KITCHEN = { x: 1, y: 1, w: 13, h: 2 }, QUEUE = { x: 1, y: 3, w: 13, h: 3 }, MAT = { x: 9, y: 13, w: 4, h: 2 };
const zones = (kitchen: [string, string], queue: [string, string]) => [{ ...KITCHEN, floor: kitchen }, { ...QUEUE, floor: queue }, { ...MAT, floor: ["#3b3b3d", "#333335"] as [string, string] }];
const THEMES: Record<Theme, NonNullable<WorldMap["theme"]>> = {
  cafe: { floor: ["#a87548", "#9b6a3f"], wall: "#3d2c24", skirting: "#2a1d17", zones: [{ x: 1, y: 1, w: 7, h: 3, floor: ["#d9d2c3", "#3d3b38"] }, { ...MAT, floor: ["#3b3b3d", "#333335"] }] },
  burger: { floor: ["#f1d9b3", "#e8cc9f"], wall: "#f4efe6", skirting: "#c23a22", zones: zones(["#b8babc", "#aeb0b2"], ["#ece6da", "#d6452a"]) },
  chicken: { floor: ["#b98350", "#ad7845"], wall: "#f6f0e4", skirting: "#9e1c22", zones: zones(["#b8babc", "#aeb0b2"], ["#ece6da", "#9e1c22"]) },
  pizza: { floor: ["#cf7a53", "#c4694a"], wall: "#efe4cf", skirting: "#1f5e3c", zones: zones(["#e9e4d8", "#2f2f30"], ["#c9734a", "#bd6942"]) },
  shop: { floor: ["#e9ecef", "#dfe3e8"], wall: "#f4f6f8", skirting: "#1f5fa8" },
  pharmacy: { floor: ["#eef2f6", "#e3e9f0"], wall: "#f6f8fb", skirting: "#1d4e9e" },
  hall: { floor: ["#ece6da", "#bdb3a4"], wall: "#d9cbb3", skirting: "#4a2f22" },
};

const W = 22, H = 16;
/** The mezzanine: a raised deck along the east side, with stairs rising north onto it. */
export const DECK = { x: 14, y: 1, w: 7, h: 9, height: 1.8 } as const;
export const RAMP = { x: 14, y: 10, w: 2, h: 4 } as const;
const px = (x: number, y: number, w = 1, h = 1) => ({ x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE });

type Placed = Prop & { solid?: boolean; deck?: boolean };
/** What stands where on a venue's ground floor. The room design (interiors/shops.ts) draws each piece by its name. */
export const venueFurniture = (mapId: string): Placed[] => { const v = venueById(mapId.replace(/^venue-/, "")); return v ? layout(v).filter((p) => !p.deck) : []; };
/** Furniture for the ground floor and (for venues with one) the deck. */
function layout(v: Venue): Placed[] {
  const P = (model: string, x: number, y: number, w: number, d: number, extra: Partial<Placed> = {}): Placed => ({ model, x, y, w, d, solid: true, ...extra });
  const U = (model: string, x: number, y: number, w: number, d: number, extra: Partial<Placed> = {}) => P(model, x, y, w, d, { deck: true, lift: DECK.height, ...extra });
  const plants = [P("tall-plant", 1, 13, 1, 1), P("tall-plant", 20, 13, 1, 1)];
  switch (v.theme) {
    case "cafe":
      return [
        P("back-bar", 2, 1, 5, 1), P("cafe-counter", 1, 3, 4, 1), P("pastry-case", 5, 3, 2, 1),
        P("hearth", 9, 1, 3, 1), P("bookcase", 12, 1, 1, 1),
        P("cafe-armchair", 8, 3, 1, 1, { turn: 1 }), P("cafe-armchair", 12, 3, 1, 1, { turn: 3 }), P("coffee-table", 10, 4, 1, 1),
        P("two-table", 2, 6, 1, 3), P("two-table", 5, 6, 1, 3), P("two-table", 2, 10, 1, 3), P("two-table", 5, 10, 1, 3),
        P("cafe-sofa", 8, 11, 2, 1), P("coffee-table", 8, 9, 2, 1), P("cafe-armchair", 10, 9, 1, 1, { turn: 3 }), P("tall-plant", 11, 11, 1, 1),
        // Under the mezzanine: a long study table and the retail shelf of beans.
        P("study-table", 16, 3, 3, 2), P("bean-shelf", 16, 1, 4, 1), P("cafe-armchair", 19, 7, 1, 1, { turn: 3 }), P("coffee-table", 18, 7, 1, 1), P("cafe-armchair", 17, 7, 1, 1, { turn: 1 }),
        P("window-bar", 17, 12, 4, 2), P("tall-plant", 1, 13, 1, 1), P("tall-plant", 20, 10, 1, 1),
        // Upstairs lounge.
        U("cafe-sofa", 17, 1, 2, 1), U("cafe-table", 17, 2, 1, 1), U("cafe-armchair", 19, 2, 1, 1, { turn: 3 }),
        U("cafe-table", 15, 4, 1, 1), U("cafe-chair", 15, 3, 1, 1), U("cafe-chair", 15, 5, 1, 1, { turn: 2 }),
        U("cafe-table", 18, 6, 1, 1), U("cafe-chair", 18, 5, 1, 1), U("cafe-chair", 18, 7, 1, 1, { turn: 2 }),
        U("tall-plant", 20, 8, 1, 1),
      ];
    case "burger":
    case "chicken":
    case "pizza": {
      const t = v.theme, table = t === "pizza" ? "pizza-table" : `table-${t}`;
      return [
        // Open kitchen along the back wall; staff work between it and the counter.
        ...(t === "pizza" ? [P("pizza-oven", 2, 1, 3, 1), P("prep-line", 5, 1, 4, 1), P("pasta-hob", 9, 1, 3, 1)] : [P("fryers", 2, 1, 3, 1), P("grill", 5, 1, 4, 1), P("pass", 9, 1, 3, 1)]),
        P("counter", 2, 3, 8, 1), P("drinks", 10, 3, 2, 1),
        // Order kiosks (or the ice cream cart) by the side wall, then booths, tables and a window bar.
        ...(t === "pizza" ? [P("gelato", 1, 6, 1, 2)] : [5, 6, 7].map((y) => P("order-kiosk", 1, y, 1, 1))),
        ...[[4, 6], [7, 6], [10, 6], [4, 9], [7, 9], [10, 9]].map(([x, y]) => P("table", x, y, 2, 2)),
        P("booth", 1, 9, 2, 2), P("booth", 1, 12, 2, 2), P("window-bar", 4, 12, 4, 2),
        // Under the mezzanine.
        P("booth", 19, 1, 2, 2), P("booth", 19, 4, 2, 2), P("booth", 19, 7, 2, 2), P("table", 16, 2, 2, 2), P("table", 16, 5, 2, 2),
        P("window-bar", 17, 12, 4, 2), P("tall-plant", 20, 10, 1, 1),
        // Upstairs seating.
        U(`booth-${t}`, 19, 1, 2, 2), U(`booth-${t}`, 19, 4, 2, 2), U(`booth-${t}`, 19, 7, 2, 2),
        U(table, 15, 1, 2, 2), U(table, 15, 4, 2, 2), U("tall-plant", 14, 8, 1, 1),
      ];
    }
    case "shop":
      return [
        P("fridge", 1, 1, 9, 1), P("bakery", 11, 1, 5, 1), P("fridge", 17, 1, 4, 1),
        P("produce", 2, 4, 4, 2), P("shelf", 8, 4, 5, 1), P("shelf", 8, 7, 5, 1), P("freezer", 2, 8, 4, 1), P("shelf", 2, 11, 5, 1),
        P("checkout", 15, 7, 5, 1), P("checkout", 15, 10, 5, 1), P("self-checkout", 20, 3, 1, 3),
        P("flowers", 8, 12, 1, 1), P("baskets", 13, 12, 1, 1), P("trolleys", 16, 13, 4, 1), P("papers", 1, 13, 1, 1),
      ];
    case "pharmacy":
      return [
        // The dispensary behind the counter, with the consulting room beside it.
        P("dispensary", 2, 1, 10, 1), P("pharmacy-counter", 2, 3, 10, 1), P("consulting", 15, 1, 6, 3),
        P("shelf", 2, 7, 4, 1), P("shelf", 8, 7, 4, 1), P("shelf", 2, 10, 4, 1), P("shelf", 8, 10, 4, 1),
        P("beauty", 14, 6, 4, 1), P("checkout", 15, 9, 4, 1), P("waiting", 20, 5, 1, 4),
        P("scales", 1, 5, 1, 1), P("baskets", 13, 12, 1, 1), P("glasses", 16, 13, 4, 1), P("tall-plant", 1, 13, 1, 1), P("tall-plant", 20, 11, 1, 1),
      ];
    case "hall":
      return [
        // The council chamber: the mayor's bench on its dais, flags, and desks facing it either side of the aisle.
        P("flag", 2, 1, 1, 1), P("mayor-chair", 5, 1, 2, 1), P("flag", 9, 1, 1, 1), P("hall-desk", 4, 3, 4, 1),
        ...[6, 9].flatMap((y) => [P("council-desk", 1, y, 4, 2), P("council-desk", 7, y, 4, 2)]),
        P("rope", 1, 12, 4, 1), P("ballot", 7, 12, 1, 1),
        // The civic library beside the chamber and under the gallery.
        P("bookcase", 11, 1, 3, 1), P("bookcase", 16, 1, 5, 1), P("study-table", 17, 4, 3, 2), P("globe", 20, 7, 1, 1), P("model-town", 17, 12, 3, 2), P("tall-plant", 20, 10, 1, 1),
        U("departures", 16, 1, 3, 1), U("hall-bench", 17, 4, 2, 1), U("hall-bench", 17, 7, 2, 1), U("tall-plant", 20, 1, 1, 1),
      ];
  }
}

/** A venue as a walkable map; venues with an upstairs get a mezzanine deck in the same room. */
export function venueMap(mapId: string): WorldMap | null {
  const v = venueById(mapId.replace(/^venue-/, ""));
  if (!v || !mapId.startsWith("venue-")) return null;
  const blank = () => Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? "#" : ".")));
  const t: string[][] = blank();
  const props = layout(v);
  const deck = Boolean(v.upstairs);
  // Upstairs grid: only the deck and the stairs are walkable.
  const u: string[][] = blank().map((row, y) => row.map((c, x) => (x >= DECK.x && x < DECK.x + DECK.w && y >= DECK.y && y < DECK.y + DECK.h ? "." : "#")));
  // Restaurants: nobody but staff walks into the kitchen.
  if (["burger", "chicken", "pizza"].includes(v.theme)) for (const [x, y] of [[1, 1], [1, 3], [12, 3], [12, 1], [13, 1], [13, 3], ...Array.from({ length: 13 }, (_, i) => [i + 1, 2])]) t[y][x] = "X";
  // Likewise behind the coffee bar and the dispensary counter.
  if (v.theme === "cafe") for (const [x, y] of [[1, 1], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 1], [7, 2], [7, 3]]) t[y][x] = "X";
  if (v.theme === "pharmacy") for (const [x, y] of [[1, 1], [1, 2], [1, 3], ...Array.from({ length: 11 }, (_, i) => [i + 2, 2]), [12, 1], [12, 3]]) t[y][x] = "X";
  for (const p of props) {
    if (!p.solid) continue;
    const grid = p.deck ? u : t;
    for (let y = p.y; y < p.y + p.d; y++) for (let x = p.x; x < p.x + p.w; x++) grid[y][x] = "t";
  }
  // You look into the consulting room through its glass front.
  if (v.theme === "pharmacy") for (let x = 15; x < 21; x++) t[2][x] = "X";
  if (deck) {
    for (let y = RAMP.y; y < RAMP.y + RAMP.h; y++) {
      for (let x = RAMP.x; x < RAMP.x + RAMP.w; x++) { t[y][x] = "."; u[y][x] = "."; }
      // Balustrades either side of the flight, on both levels.
      for (const x of [RAMP.x - 1, RAMP.x + RAMP.w]) { t[y][x] = "X"; u[y][x] = "#"; }
    }
    // Under the top of the stairs: a closed cupboard, so you can't walk into the flight from behind.
    for (let x = RAMP.x; x < RAMP.x + RAMP.w; x++) { t[RAMP.y - 1][x] = "X"; u[RAMP.y - 1][x] = "."; }
  }
  const portals: Portal[] = [];
  t[H - 1][10] = t[H - 1][11] = "e";
  t[H - 2][10] = t[H - 2][11] = "e";
  portals.push({ id: "exit", rect: px(10, H - 2, 2, 1), label: `Leave ${v.name}`, to: { kind: "map", mapId: "city", label: "London" } });
  const first = v.theme === "hall" ? props.find((p) => p.model === "study-table") : props.find((p) => !p.deck && (p.model.includes("counter") || p.model === "checkout"));
  if (first) {
    const spot = { x: first.x, y: first.y + first.d, w: Math.min(first.w, 3) };
    portals.push({ id: "counter", rect: px(spot.x, spot.y, spot.w, 1), label: v.counter.label, to: v.counter.to });
  }
  if (v.staff) portals.push({ id: "staff", rect: px(12, 4, 1, 1), label: v.staff.label, to: v.staff.to });
  if (v.upstairs) portals.push({ id: "upstairs", level: 1, rect: px(15, 7, 2, 1), label: v.upstairs.label, to: v.upstairs.to });
  // The café lounge also hosts networking meet-ups by the window.
  if (v.id === "starbucks") portals.push({ id: "networking", level: 1, rect: px(19, 4, 2, 1), label: "Networking meet-up: swap cards over coffee", to: { kind: "networking", venue: "starbucks" } });
  return {
    id: mapId, kind: "office", name: v.name,
    cols: W, rows: H, width: W * TILE, height: H * TILE,
    tiles: t.map((r) => r.join("")),
    structures: [], rooms: [], portals,
    spawn: { x: 11 * TILE, y: (H - 3) * TILE },
    accent: v.accent,
    sign: { x: 6, y: 13, text: v.name },
    // Only the mezzanine is dressed with Blender furniture (it fades when you walk beneath); the rest is drawn by the room design.
    props: props.filter((p) => p.deck).map((p) => ({ model: p.model, x: p.x, y: p.y, w: p.w, d: p.d, lift: p.lift, turn: p.turn })),
    theme: THEMES[v.theme],
    deck: deck ? { tiles: u.map((r) => r.join("")), height: DECK.height, ramp: RAMP } : undefined,
  };
}
