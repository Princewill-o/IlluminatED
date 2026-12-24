import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { SOLID, type WorldMap } from "@/game/core/world";

/**
 * Building blocks for rooms. A room design draws with these and everything still is merged into one
 * mesh with its colours on the vertices, so a full room costs a couple of draws however detailed.
 *
 * Coordinates are tiles: x right, y up, z towards the camera (south, a map row). A person is about
 * 1.2 tall. Desks are about 0.6, counters 0.75, shelves up to 1.9, back walls 3.
 */
export type SignOptions = { bg: string; fg: string; w: number; h: number; logo?: string | null; font?: string };
export type MakeSign = (text: string, options: SignOptions) => THREE.Object3D;
/** t: seconds. dt: since the last frame. near: how close the player is, in tiles. */
export type Tick = (object: THREE.Group, t: number, dt: number, near: number) => void;
export interface Bounds { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number }
/** A straight run of one kind of furniture tile. */
export interface Run { ch: string; x: number; z: number; w: number; d: number }
interface Look { /** Lit from inside: lamps, screens, fridges. */ glow?: boolean }

const SEG = 10;

export class RoomKit {
  private still: THREE.BufferGeometry[] = [];
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  private readonly extras = new THREE.Group();
  private readonly movers: { object: THREE.Group; tick: Tick; x: number; z: number }[] = [];
  /** Everything drawn, for the fit test: does the furniture stand where the map blocks you? */
  readonly bounds: Bounds[] = [];

  constructor(readonly map: WorldMap, private readonly makeSign: MakeSign = () => new THREE.Object3D()) {}

  // ── Placing ──
  /** Draw a group of things around their own origin, then stand it at (x, z), turned (radians, 0 faces the camera). */
  at(x: number, z: number, draw: () => void, turn = 0, y = 0, scale = 1) {
    const m = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(turn)).multiply(new THREE.Matrix4().makeScale(scale, scale, scale));
    this.stack.push(this.top().clone().multiply(m));
    draw();
    this.stack.pop();
  }
  private top() { return this.stack[this.stack.length - 1]; }

  /** Adds any geometry in one colour. */
  add(geometry: THREE.BufferGeometry, colour: string, look: Look = {}) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    if (g !== geometry) geometry.dispose();
    for (const name of Object.keys(g.attributes)) if (name !== "position") g.deleteAttribute(name);
    g.applyMatrix4(this.top());
    const c = new THREE.Color(colour), n = g.getAttribute("position").count, colours = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { c.toArray(colours, i * 4); colours[i * 4 + 3] = look.glow ? 0.25 : 1; }
    g.setAttribute("color", new THREE.BufferAttribute(colours, 4));
    g.computeVertexNormals();
    g.computeBoundingBox();
    const b = g.boundingBox!;
    this.bounds.push({ x0: b.min.x, y0: b.min.y, z0: b.min.z, x1: b.max.x, y1: b.max.y, z1: b.max.z });
    this.still.push(g);
    return this;
  }

  // ── Shapes ── all given as the space they fill
  box(colour: string, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, look?: Look) {
    return this.add(new THREE.BoxGeometry(Math.max(0.002, x1 - x0), Math.max(0.002, y1 - y0), Math.max(0.002, z1 - z0)).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), colour, look);
  }
  /** A box with softened vertical edges and top: cushions, appliances, mattresses. */
  soft(colour: string, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r = 0.06, look?: Look) {
    const w = x1 - x0, d = z1 - z0, h = y1 - y0, q = Math.min(r, w / 2.2, d / 2.2, h / 1.2);
    const outline = (inset: number) => {
      const a = w / 2 - inset, b = d / 2 - inset, k = Math.max(0.001, q - inset * 0.4);
      return [[a - k, -b], [a, -b + k], [a, b - k], [a - k, b], [-a + k, b], [-a, b - k], [-a, -b + k], [-a + k, -b]];
    };
    const rings = [[outline(0), 0], [outline(0), h - q], [outline(q * 0.7), h]] as const, p: number[] = [];
    const v = (k: number, i: number) => { const [ring, y] = rings[k], [x, z] = ring[i % 8]; return [x, y, z]; };
    for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) p.push(...v(k, i), ...v(k + 1, i), ...v(k + 1, i + 1), ...v(k, i), ...v(k + 1, i + 1), ...v(k, i + 1));
    for (let i = 0; i < 8; i++) p.push(0, h, 0, ...v(2, i + 1), ...v(2, i));
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    return this.add(g.translate((x0 + x1) / 2, y0, (z0 + z1) / 2), colour, look);
  }
  /** A post, tin, stool seat or pipe; `r2` tapers the top. */
  cyl(colour: string, x: number, z: number, y0: number, y1: number, r: number, r2 = r, look?: Look, seg = SEG) {
    return this.add(new THREE.CylinderGeometry(r2, r, y1 - y0, seg).translate(x, (y0 + y1) / 2, z), colour, look);
  }
  ball(colour: string, x: number, y: number, z: number, r: number, squash = 1, look?: Look) {
    return this.add(new THREE.IcosahedronGeometry(r, 1).scale(1, squash, 1).translate(x, y, z), colour, look);
  }
  /** A round bar between two points: rails, cables, chair legs. */
  bar(colour: string, from: [number, number, number], to: [number, number, number], r = 0.025, look?: Look) {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a);
    const g = new THREE.CylinderGeometry(r, r, d.length(), 6).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    return this.add(g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), colour, look);
  }
  ring(colour: string, x: number, y: number, z: number, r: number, thick: number, flat = false, look?: Look) {
    const g = new THREE.TorusGeometry(r, thick, 6, 16);
    if (flat) g.rotateX(Math.PI / 2);
    return this.add(g.translate(x, y, z), colour, look);
  }
  /** A flat shape on the floor or a wall-side panel. Points are [x, z]; laid at height y. */
  slab(colour: string, points: [number, number][], y: number, thick = 0.02, look?: Look) {
    const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
    return this.add(new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y, 0), colour, look);
  }
  /** A rug, line or marking lying on the floor. Never blocks you. */
  rug(colour: string, x0: number, z0: number, x1: number, z1: number, y = 0.02) { return this.box(colour, x0, 0.011, z0, x1, y, z1); }

  // ── Words, pictures and moving parts ──
  /** A crisp text board centred at (x, y, z), facing the camera (turn it with `turn`). Each is its own draw: a few per room. */
  sign(text: string, x: number, y: number, z: number, options: SignOptions, turn = 0) {
    const board = this.makeSign(text, options);
    board.applyMatrix4(this.top().clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(turn))));
    this.extras.add(board);
    return this;
  }
  /**
   * Something that moves: draw it around its own pivot, then say how it moves each frame. Each is its
   * own draw, so keep it to about eight a room. `tick` gets the group to turn, slide or scale.
   */
  moving(x: number, y: number, z: number, draw: (kit: RoomKit) => void, tick: Tick) {
    const part = new RoomKit(this.map, this.makeSign);
    draw(part);
    const object = new THREE.Group(), mesh = part.merge();
    if (mesh) object.add(mesh);
    object.add(part.extras);
    object.applyMatrix4(this.top().clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)));
    const centre = new THREE.Vector3().setFromMatrixPosition(object.matrix.compose(object.position, object.quaternion, object.scale));
    this.extras.add(object);
    this.movers.push({ object, tick, x: centre.x, z: centre.z }, ...part.movers);
    return this;
  }

  // ── Reading the map ──
  /** Every rectangle of the given furniture tiles, joined up: `runs("d")` gives each desk with its size. */
  runs(chars: string): Run[] {
    const { tiles } = this.map, used = new Set<string>(), out: Run[] = [];
    for (let z = 0; z < tiles.length; z++) for (let x = 0; x < tiles[z].length; x++) {
      const ch = tiles[z][x];
      if (!chars.includes(ch) || used.has(`${x},${z}`)) continue;
      let w = 1, d = 1;
      while (tiles[z][x + w] === ch && !used.has(`${x + w},${z}`)) w++;
      const full = (row: number) => { for (let i = 0; i < w; i++) if (tiles[row]?.[x + i] !== ch || used.has(`${x + i},${row}`)) return false; return tiles[row]?.[x - 1] !== ch && tiles[row]?.[x + w] !== ch; };
      while (full(z + d)) d++;
      for (let a = 0; a < d; a++) for (let b = 0; b < w; b++) used.add(`${x + b},${z + a}`);
      out.push({ ch, x, z, w, d });
    }
    return out;
  }
  tile(x: number, z: number) { return this.map.tiles[z]?.[x] ?? "#"; }
  /** A steady 0..1 number for a spot, for varied but unchanging detail. */
  chance(x: number, z: number, salt = 0) { const n = Math.sin(x * 127.1 + z * 311.7 + salt * 74.7) * 43758.5453; return n - Math.floor(n); }

  // ── Finishing ──
  private merge(): THREE.Mesh | null {
    if (!this.still.length) return null;
    const mesh = new THREE.Mesh(mergeGeometries(this.still), ROOM_MATERIAL);
    this.still.forEach((g) => g.dispose());
    this.still = [];
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
  /** The finished room and the function that moves its moving parts. */
  finish(): { root: THREE.Group; update: (t: number, dt: number, playerX: number, playerZ: number) => void } {
    const root = new THREE.Group(), mesh = this.merge();
    if (mesh) root.add(mesh);
    root.add(this.extras);
    const { movers } = this;
    return { root, update: (t, dt, px, pz) => { for (const m of movers) m.tick(m.object, t, dt, Math.hypot(m.x - px, m.z - pz)); } };
  }
}

/** One material for every room: flat facets, colours from the vertices, some of them lit from inside. */
export const ROOM_MATERIAL = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
ROOM_MATERIAL.name = "room-flat";
ROOM_MATERIAL.customProgramCacheKey = () => "room-flat-v1";
/** Set by the game to add its "see the player behind things" shader before use. */
export const roomShader = (before?: (shader: THREE.WebGLProgramParametersWithUniforms) => void) => {
  ROOM_MATERIAL.onBeforeCompile = (shader) => {
    before?.(shader);
    shader.fragmentShader = shader.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n#if defined( USE_COLOR_ALPHA )\nif ( vColor.a < 0.5 ) totalEmissiveRadiance += vColor.rgb * 0.75;\ndiffuseColor.a = 1.0;\n#endif");
  };
};
roomShader();

// ── The room itself ─────────────────────────────────────────────────────────
export interface RoomDesign {
  /** Floor colour of a tile. Vary it to make boards, checks, zones and paths. */
  floor: (x: number, z: number, ch: string) => string;
  wall: string | ((x: number, z: number) => string);
  skirting: string;
  /** Panelling or tiling on the lower wall. */
  dado?: { colour: string; height: number; rail?: string };
  /** What shows through windows (tile W): default sky blue. */
  window?: string;
  /** Everything in the room. Must put something on every solid furniture tile and keep walkways clear. */
  furnish: (kit: RoomKit, map: WorldMap) => void;
}

/** Floor, walls and windows. The front wall is cut low so you can see in. */
export function drawShell(kit: RoomKit, design: RoomDesign) {
  const rows = kit.map.tiles, H = rows.length, W = rows[0].length;
  const wallAt = (x: number, z: number) => "#WG".includes(rows[z]?.[x] ?? "#");
  const { stairs } = kit.map;
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    const ch = rows[z][x];
    if (!wallAt(x, z)) {
      // The track pit is dug by world3d.
      if (kit.map.kind === "station" && ch === "X") continue;
      if (stairs?.down && x >= stairs.x && x < stairs.x + 2 && z >= stairs.y && z < stairs.y + 4) continue;
      kit.box(design.floor(x, z, ch), x, -0.05, z, x + 1, 0.01, z + 1);
      continue;
    }
    const front = z >= H - 1, h = front ? 0.35 : ch === "G" ? 2.2 : 3, wall = typeof design.wall === "function" ? design.wall(x, z) : design.wall;
    // Walls buried between other walls are never seen.
    if (z < H - 1 && z > 0 && x > 0 && x < W - 1 && wallAt(x - 1, z) && wallAt(x + 1, z) && wallAt(x, z - 1) && wallAt(x, z + 1)) { kit.box(wall, x, h - 0.02, z, x + 1, h, z + 1); continue; }
    if (ch === "G") {
      kit.box("#7f97a8", x, 0, z + 0.44, x + 1, 0.12, z + 0.56).box("#7f97a8", x, h - 0.08, z + 0.44, x + 1, h, z + 0.56).box("#7f97a8", x, 0, z + 0.44, x + 0.05, h, z + 0.56);
      kit.box("#bfe0ef", x + 0.05, 0.12, z + 0.48, x + 1, h - 0.08, z + 0.52);
      kit.box(design.floor(x, z, "."), x, -0.05, z, x + 1, 0.01, z + 1);
      continue;
    }
    kit.box(wall, x, 0, z, x + 1, h, z + 1);
    if (front) continue;
    const faces: [boolean, (y0: number, y1: number, colour: string, out: number) => void][] = [
      [!wallAt(x, z + 1), (y0, y1, c, o) => kit.box(c, x, y0, z + 1, x + 1, y1, z + 1 + o)],
      [!wallAt(x + 1, z) && x < W - 1, (y0, y1, c, o) => kit.box(c, x + 1, y0, z, x + 1 + o, y1, z + 1)],
      [!wallAt(x - 1, z) && x > 0, (y0, y1, c, o) => kit.box(c, x - o, y0, z, x, y1, z + 1)],
    ];
    for (const [open, face] of faces) {
      if (!open) continue;
      if (design.dado) { face(0, design.dado.height, design.dado.colour, 0.025); face(design.dado.height, design.dado.height + 0.05, design.dado.rail ?? design.skirting, 0.045); }
      face(0, 0.14, design.skirting, 0.05);
    }
    if (ch === "W" && !wallAt(x, z + 1)) {
      kit.box("#fbfaf5", x + 0.08, 1.15, z + 1, x + 0.92, 2.45, z + 1.05).box(design.window ?? "#9fd2ef", x + 0.15, 1.22, z + 1.05, x + 0.85, 2.38, z + 1.06, { glow: true });
      kit.box("#fbfaf5", x + 0.47, 1.22, z + 1.06, x + 0.53, 2.38, z + 1.075).box("#fbfaf5", x + 0.04, 1.08, z + 1, x + 0.96, 1.15, z + 1.12);
    }
  }
}

/** Furniture tiles a design has to cover (walls and Blender-prop footprints are drawn elsewhere). */
export const furnitureTile = (ch: string) => SOLID.has(ch) && !"#WGX|w".includes(ch);

/** Where a design and its map disagree: an invisible obstacle, or a thing you would walk through. */
export function fitProblems(kit: RoomKit): string[] {
  const { map, bounds } = kit, problems: string[] = [];
  for (let z = 0; z < map.rows; z++) for (let x = 0; x < map.cols; x++) {
    const ch = map.tiles[z][x];
    const over = (x0: number, z0: number, x1: number, z1: number, low: number, high: number) => bounds.some((b) => b.x1 > x0 && b.x0 < x1 && b.z1 > z0 && b.z0 < z1 && b.y1 > low && b.y0 < high);
    if (furnitureTile(ch)) { if (!over(x + 0.15, z + 0.15, x + 0.85, z + 0.85, 0.22, 3)) problems.push(`nothing drawn on solid '${ch}' at ${x},${z}`); }
    // People can walk past chairs' edges and under anything above head height.
    else if (!SOLID.has(ch) && ch !== "c" && !map.portals.some((p) => p.to.kind === "lift" && !p.level && x * 32 >= p.rect.x && x * 32 < p.rect.x + p.rect.w && z * 32 >= p.rect.y - 64 && z * 32 < p.rect.y + p.rect.h)) {
      if (over(x + 0.3, z + 0.3, x + 0.7, z + 0.7, 0.2, 1.35)) problems.push(`something blocks walkable '${ch}' at ${x},${z}`);
    }
  }
  return problems;
}
