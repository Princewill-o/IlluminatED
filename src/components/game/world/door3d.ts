import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { SOLID, TILE, type Portal, type WorldMap } from "@/game/core/world";

/**
 * Doors at building entrances. As you or another player walks up they slide or swing open, the
 * lobby lights up and light spills onto the ground; walk through and the journey card takes
 * over. Inside, the way out has its own doors. They are built only near the player.
 */
type Facing = "n" | "s" | "w" | "e";
/** sliding: glass doors that part by themselves (shops, offices, hotels). hinged: a front door. exit: low glass doors on your way out of a room. */
type DoorKind = "sliding" | "hinged" | "exit";
export type DoorSpot = { portal: Portal; x: number; z: number; facing: Facing; width: number; kind: DoorKind };

type Rect = { x: number; y: number; w: number; h: number };
const NOT_A_WALL = new Set(["T", "B", "L"]);
const wallAt = (map: WorldMap, x: number, y: number) => { const tile = map.tiles[y]?.[x] ?? ""; return SOLID.has(tile) && !NOT_A_WALL.has(tile); };
const NO_DOOR = new Set(["bus", "bike", "tube", "lift", "lift-controls", "lift-exit"]);
const DOUBLE = 1.5, SINGLE = 0.78;

/** Is this the front door of something, with the building right behind it? */
export function hasFrontDoor(map: WorldMap, portal: Portal) {
  const r = portal.rect;
  return !NO_DOOR.has(portal.to.kind) && wallAt(map, Math.floor((r.x + r.w / 2) / TILE), Math.floor(r.y / TILE) - 1);
}

/**
 * Where a portal's door sits: on a building's wall face beside it, facing out. Null unless the
 * portal is right at the front of one of `buildings` (tile rects), so stations, trains and parks
 * keep no door.
 */
export function doorSpot(map: WorldMap, portal: Portal, buildings: readonly Rect[]): DoorSpot | null {
  if (NO_DOOR.has(portal.to.kind) || portal.id.startsWith("tube-")) return null;
  const r = portal.rect;
  const x = (r.x + r.w / 2) / TILE, y = (r.y + r.h / 2) / TILE;
  if (!buildings.some((b) => x > b.x - 0.6 && x < b.x + b.w + 0.6 && y > b.y - 0.6 && y < b.y + b.h + 1.6)) return null;
  const cx = Math.floor(x), cy = Math.floor(y);
  const top = Math.floor(r.y / TILE) - 1, bottom = Math.floor((r.y + r.h) / TILE), left = Math.floor(r.x / TILE) - 1, right = Math.floor((r.x + r.w) / TILE);
  const kind = (span: number): DoorKind => (span >= TILE * 2 && portal.id !== "my-house" ? "sliding" : "hinged");
  const at = (px: number, z: number, facing: Facing, span: number): DoorSpot => ({ portal, x: px, z, facing, kind: kind(span), width: kind(span) === "sliding" ? DOUBLE : SINGLE });
  if (wallAt(map, cx, top)) return at(x, r.y / TILE, "s", r.w);
  if (wallAt(map, cx, bottom)) return at(x, (r.y + r.h) / TILE, "n", r.w);
  if (wallAt(map, left, cy)) return at(r.x / TILE, y, "e", r.h);
  if (wallAt(map, right, cy)) return at((r.x + r.w) / TILE, y, "w", r.h);
  return null;
}

/** Inside, the way back out along the front of the room gets low glass doors, so they never block the view. */
export function exitSpot(map: WorldMap, portal: Portal): DoorSpot | null {
  const r = portal.rect;
  if (portal.to.kind !== "map" || r.w > TILE * 5 || (r.y + r.h) / TILE < map.rows - 2) return null;
  return { portal, x: (r.x + r.w / 2) / TILE, z: (r.y + r.h) / TILE, facing: "n", kind: "exit", width: Math.min(DOUBLE, Math.max(SINGLE, (r.w / TILE) * 0.8)) };
}

/** A door's swing: a light spring, so it starts gently, eases past open by a hair and settles. */
export function swing(state: { open: number; speed: number }, target: number, dt: number) {
  for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 120) {
    const step = Math.min(left, 1 / 120);
    state.speed += ((target - state.open) * 70 - state.speed * 12.5) * step;
    state.open += state.speed * step;
  }
  if (state.open < 0) { state.open = 0; state.speed = 0; }
  if (Math.abs(target - state.open) < 0.001 && Math.abs(state.speed) < 0.01) { state.open = target; state.speed = 0; }
  return state.open;
}

const ROT: Record<Facing, number> = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 };
const SOLIDS = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, flatShading: true });
const GLASS = new THREE.MeshStandardMaterial({ color: "#a9d7ea", transparent: true, opacity: 0.42, roughness: 0.12, depthWrite: false });
/** Paints a small picture once; null where there is no document (tests). */
const painted = (width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const g = typeof document === "undefined" ? null : Object.assign(document.createElement("canvas"), { width, height }).getContext("2d");
  if (!g) return null;
  draw(g);
  const texture = new THREE.CanvasTexture(g.canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};
// A soft fan of light on the ground in front of an open door.
const SPILL_TEXTURE = painted(64, 64, (g) => {
  const grad = g.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, "rgba(255,214,140,0.95)");
  grad.addColorStop(1, "rgba(255,214,140,0)");
  g.fillStyle = grad;
  g.beginPath(); g.moveTo(16, 0); g.lineTo(48, 0); g.lineTo(62, 64); g.lineTo(2, 64); g.closePath(); g.fill();
});
// The lobby you glimpse through the doorway: back wall, floor running away, a desk and a plant.
const LOBBY_TEXTURE = painted(96, 96, (g) => {
  const wall = g.createLinearGradient(0, 0, 0, 66);
  wall.addColorStop(0, "#ffe9bd"); wall.addColorStop(1, "#f3c98a");
  g.fillStyle = wall; g.fillRect(0, 0, 96, 66);
  g.fillStyle = "#c98f55"; g.fillRect(0, 62, 96, 34);
  g.fillStyle = "#b57c46"; for (const [a, b] of [[8, 30], [40, 44], [66, 58], [98, 74]]) { g.beginPath(); g.moveTo(b, 62); g.lineTo(b + 1.5, 62); g.lineTo(a + 5, 96); g.lineTo(a, 96); g.fill(); }
  g.fillStyle = "#fff6df"; g.fillRect(14, 8, 20, 3); g.fillRect(60, 8, 20, 3);
  g.fillStyle = "#7a4b2c"; g.fillRect(28, 46, 40, 20); g.fillStyle = "#96603a"; g.fillRect(25, 43, 46, 5);
  g.fillStyle = "#4b7f56"; for (const [x, y, r] of [[82, 44, 8], [77, 50, 6], [87, 51, 6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = "#e7ddcb"; g.fillRect(78, 55, 9, 11);
});

type Part = [colour: string, w: number, h: number, d: number, x: number, y: number, z: number];
/** Boxes merged into one shape with their colours on the vertices: one draw however detailed. */
function parts(list: Part[]) {
  const pieces = list.map(([colour, w, h, d, x, y, z]) => {
    const g = new THREE.BoxGeometry(w, h, d).translate(x, y, z), c = new THREE.Color(colour);
    const n = g.getAttribute("position").count, colours = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(colours, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(colours, 3));
    return g;
  });
  const merged = mergeGeometries(pieces);
  pieces.forEach((g) => g.dispose());
  return merged;
}
const TRIM = "#33404e", BRASS = "#e8c25a", STEP = "#cfc7b8";

export type Door = {
  spot: DoorSpot; root: THREE.Group;
  /** `people` are the players near enough to matter. Says "open" or "close" on the frame it starts to move. */
  update: (people: Iterable<{ x: number; z: number }>, dt: number, reduced?: boolean) => "open" | "close" | null;
  dispose: () => void;
};

export function makeDoor(spot: DoorSpot, accent: string, style: (m: THREE.Material) => void): Door {
  const root = new THREE.Group();
  root.position.set(spot.x, 0, spot.z);
  root.rotation.y = ROT[spot.facing];
  const w = spot.width, low = spot.kind === "exit", h = low ? 0.82 : 1.3, floor = low ? 0.01 : 0.12;
  const lobbyMat = new THREE.MeshBasicMaterial({ map: LOBBY_TEXTURE, color: "#8a8172" });
  const spillMat = new THREE.MeshBasicMaterial({ map: SPILL_TEXTURE, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  [SOLIDS, GLASS, lobbyMat, spillMat].forEach(style);
  const own: THREE.BufferGeometry[] = [];
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = root) => {
    own.push(geometry);
    const mesh = new THREE.Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  };

  // The frame, a coloured header and a worn step (indoors: two short posts and a mat).
  add(parts(low
    ? [[TRIM, 0.09, h, 0.12, -w / 2 - 0.05, h / 2, 0], [TRIM, 0.09, h, 0.12, w / 2 + 0.05, h / 2, 0], [accent, w * 0.9, 0.02, 0.5, 0, floor + 0.01, 0.42]]
    : [
      [TRIM, 0.1, h + 0.1, 0.18, -w / 2 - 0.05, (h + 0.1) / 2, 0.07], [TRIM, 0.1, h + 0.1, 0.18, w / 2 + 0.05, (h + 0.1) / 2, 0.07],
      [accent, w + 0.3, 0.17, 0.24, 0, h + 0.1, 0.08], [TRIM, w + 0.36, 0.04, 0.3, 0, h + 0.2, 0.1], [STEP, w + 0.34, 0.05, 0.4, 0, floor + 0.02, 0.2],
    ]), SOLIDS);
  if (!low) { const lobby = add(new THREE.PlaneGeometry(w, h).translate(0, h / 2 + 0.02, 0.012), lobbyMat); lobby.name = "doorway"; }

  const leaves: { node: THREE.Object3D; side: number }[] = [];
  if (spot.kind === "hinged") {
    // One leaf on its left edge, with raised panels, a letterbox, a window and a brass handle.
    const hinge = new THREE.Group();
    hinge.position.set(-w / 2, 0, 0.09);
    const panel = new THREE.Color(accent).multiplyScalar(0.82).getStyle();
    add(parts([
      [accent, w, h - 0.03, 0.06, w / 2, h / 2 + 0.02, 0], ["#ffdf9c", w * 0.56, 0.2, 0.07, w / 2, h * 0.82, 0],
      [panel, w * 0.28, 0.42, 0.075, w * 0.29, h * 0.31, 0], [panel, w * 0.28, 0.42, 0.075, w * 0.71, h * 0.31, 0],
      [BRASS, 0.2, 0.05, 0.08, w / 2, h * 0.58, 0], [BRASS, 0.05, 0.05, 0.16, w - 0.09, h * 0.5, 0],
    ]), SOLIDS, hinge);
    root.add(hinge);
    leaves.push({ node: hinge, side: 0 });
  } else {
    for (const side of [-1, 1]) {
      const leaf = new THREE.Group(), lw = w / 2, x = (side * lw) / 2, z = low ? 0 : 0.09;
      add(parts([
        [TRIM, 0.045, h - 0.04, 0.045, x - lw / 2 + 0.022, h / 2 + 0.02, z], [TRIM, 0.045, h - 0.04, 0.045, x + lw / 2 - 0.022, h / 2 + 0.02, z],
        [TRIM, lw, 0.06, 0.045, x, h - 0.02, z], [TRIM, lw, 0.09, 0.045, x, 0.09, z],
        [accent, lw - 0.09, 0.035, 0.05, x, h * 0.55, z], [BRASS, 0.03, 0.26, 0.1, side * 0.075, h * 0.5, z],
      ]), SOLIDS, leaf);
      const pane = add(new THREE.PlaneGeometry(lw - 0.08, h - 0.14).translate(x, h / 2 + 0.02, z), GLASS, leaf);
      pane.renderOrder = 2;
      root.add(leaf);
      leaves.push({ node: leaf, side });
    }
  }
  const spill = add(new THREE.PlaneGeometry(w * 1.7, 1.6).rotateX(-Math.PI / 2).translate(0, floor + 0.045, 0.88), spillMat);
  spill.renderOrder = 1;
  spill.visible = false;

  const state = { open: 0, speed: 0 };
  let wanted: boolean | null = null;
  return {
    spot,
    root,
    update(people, dt, reduced = false) {
      let near = false;
      // Opens at two and a bit tiles and holds until you are a little further off, so it never dithers.
      const reach = wanted ? 2.7 : 2.2;
      for (const p of people) if (Math.hypot(p.x - spot.x, p.z - spot.z) < reach) { near = true; break; }
      const first = wanted === null, changed = !first && near !== wanted;
      wanted = near;
      if (first || reduced) { state.open = near ? 1 : 0; state.speed = 0; } else swing(state, near ? 1 : 0, dt);
      for (const { node, side } of leaves) {
        if (side) node.position.x = side * state.open * w * 0.46;
        else node.rotation.y = -state.open * 1.72;
      }
      const lit = Math.min(1, state.open);
      lobbyMat.color.setScalar(0.5 + lit * 0.5);
      spillMat.opacity = lit * (low ? 0 : 0.5);
      spill.visible = !low && lit > 0.02;
      return changed ? (near ? "open" : "close") : null;
    },
    dispose() {
      root.removeFromParent();
      own.forEach((g) => g.dispose());
      lobbyMat.dispose(); spillMat.dispose();
    },
  };
}

/**
 * A tube entrance: steps going down into a lit stairwell, parapet walls with railings on three
 * sides, and a station roundel on a post. The ground can't be cut, so depth is suggested by
 * steps that drop and darken toward the bottom, with warm light coming up from below.
 */
export function tubeEntrance(name: string, x: number, z: number, style: (m: THREE.Material) => void, sign: (text: string, o: { bg: string; fg: string; w: number; h: number }) => THREE.Object3D) {
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  const W = 1.7, L = 2.4;
  const mats: THREE.Material[] = [];
  const m = (colour: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
    const mat = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.8, flatShading: true, ...extra });
    style(mat); mats.push(mat); return mat;
  };
  const add = (w: number, h: number, d: number, mat: THREE.Material, px: number, py: number, pz: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(px, py, pz);
    root.add(mesh);
    return mesh;
  };
  // Steps: eight treads, each a little lower and darker, leading down and away (toward -z).
  for (let i = 0; i < 8; i++) {
    const shade = new THREE.Color("#b9b2a4").lerp(new THREE.Color("#141821"), i / 7.5);
    add(W, 0.04, L / 8, m(`#${shade.getHexString()}`), 0, 0.15 - i * 0.012, L / 2 - (i + 0.5) * (L / 8));
    add(W, 0.02, 0.05, m("#f2c94c"), 0, 0.17 - i * 0.012, L / 2 - i * (L / 8)); // yellow step edges
  }
  // Glow from the bottom of the stairs.
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.9, 0.8), new THREE.MeshBasicMaterial({ color: "#ffd38a", transparent: true, opacity: 0.45, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2;
  glow.position.set(0, 0.18, -L / 2 + 0.4);
  style(glow.material);
  root.add(glow);
  // Parapet walls with railings on the two sides and the back.
  const wall = m("#d9d2c3"), rail = m("#2b3442", { metalness: 0.4 });
  for (const side of [-1, 1]) {
    add(0.14, 0.55, L, wall, side * (W / 2 + 0.07), 0.4, 0);
    add(0.06, 0.06, L, rail, side * (W / 2 + 0.07), 0.95, 0);
    for (let k = 0; k <= 4; k++) add(0.04, 0.3, 0.04, rail, side * (W / 2 + 0.07), 0.8, -L / 2 + (k * L) / 4);
  }
  add(W + 0.28, 0.55, 0.14, wall, 0, 0.4, -L / 2 - 0.07);
  add(W + 0.28, 0.06, 0.06, rail, 0, 0.95, -L / 2 - 0.07);
  // Station roundel on a post at the open end.
  const post = add(0.08, 2.3, 0.08, m("#2b3442"), W / 2 + 0.35, 1.15, L / 2);
  void post;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 24), m("#d8262a"));
  ring.position.set(W / 2 + 0.35, 2.35, L / 2 + 0.06);
  root.add(ring);
  const bar = sign(name.toUpperCase(), { bg: "#1f3f8a", fg: "#ffffff", w: 1.1, h: 0.2 });
  bar.position.set(W / 2 + 0.35, 2.35, L / 2 + 0.12);
  root.add(bar);
  return root;
}
