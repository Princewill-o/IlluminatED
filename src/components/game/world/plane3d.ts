import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * The IlluminatED jet, modelled here: nose along +x, wheels on y = 0, about 12 units long. The body is
 * one mesh with its colours on the vertices; only the engine fans and the wheels are separate.
 */
const SKIN = "#f7f8fb", BLUE = "#2457cb", SUN = "#ffcf4a", GLASS = "#2c4a72", GREY = "#aeb8c7", DARK = "#2a3242";

export interface Plane3D { root: THREE.Group; /** Engine speed 0..1 and wheels down 1 / up 0. */ update: (dt: number, power: number, gear: number) => void; dispose: () => void }

export function planeModel(style: (m: THREE.Material) => void = () => {}): Plane3D {
  const pieces: THREE.BufferGeometry[] = [];
  const paint = (g: THREE.BufferGeometry, colour: string) => {
    const flat = g.index ? g.toNonIndexed() : g, c = new THREE.Color(colour), n = flat.getAttribute("position").count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    flat.setAttribute("color", new THREE.BufferAttribute(a, 3)); flat.deleteAttribute("uv"); flat.computeVertexNormals();
    pieces.push(flat);
  };
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, colour: string) => paint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), colour);
  // Fuselage: [distance along, radius, height of its centre], nose to tail.
  const Y = 1.75, hull: [number, number, number][] = [[6.1, 0.02, -0.12], [5.9, 0.28, -0.1], [5.4, 0.58, -0.04], [4.6, 0.82, 0], [3.6, 0.92, 0], [-2.4, 0.92, 0], [-4.2, 0.68, 0.18], [-5.6, 0.32, 0.42], [-6.1, 0.08, 0.52]];
  const SIDES = 14, ring = ([x, r, up]: [number, number, number]) => Array.from({ length: SIDES }, (_, i) => { const a = ((i + 0.5) / SIDES) * Math.PI * 2; return new THREE.Vector3(x, Y + up + Math.cos(a) * r, Math.sin(a) * r); });
  const skin: Record<string, number[]> = {};
  hull.slice(1).forEach((next, k) => {
    const a = ring(hull[k]), b = ring(next);
    for (let i = 0; i < SIDES; i++) {
      const j = (i + 1) % SIDES, low = (a[i].y + a[j].y + b[i].y + b[j].y) / 4 - Y - (hull[k][2] + next[2]) / 2;
      const colour = low < -0.5 * next[1] ? BLUE : k === 2 && low > 0.25 && low < 0.75 ? GLASS : SKIN;
      const out = (skin[colour] ??= []);
      for (const p of [a[i], b[i], b[j], a[i], b[j], a[j]]) out.push(p.x, p.y, p.z);
    }
  });
  for (const [colour, points] of Object.entries(skin)) paint(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(points, 3)), colour);
  // Windows and doors.
  for (const side of [1, -1]) {
    for (let i = 0; i < 14; i++) if (i !== 7) box(0.17, 0.24, 0.05, 3.3 - i * 0.42, Y + 0.24, side * 0.9, GLASS);
    for (const x of [3.85, -2.7]) box(0.46, 0.86, 0.05, x, Y + 0.08, side * 0.9, GREY);
    box(6.4, 0.09, 0.05, 0.3, Y - 0.12, side * 0.925, SUN);
  }
  /** A wing or fin: a flat shape given thickness. Points are [along x, outwards]. */
  const blade = (points: [number, number][], thick: number, colour: string, place: (g: THREE.BufferGeometry) => void) => {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 });
    place(g); paint(g, colour);
  };
  for (const side of [1, -1]) {
    const lay = (y: number, rise: number) => (g: THREE.BufferGeometry) => { g.rotateX(side * Math.PI / 2); if (side < 0) g.translate(0, -0.14, 0); g.rotateX(-side * rise); g.translate(0, y, side * 0.6); };
    blade([[1.7, 0], [-0.9, 0], [-2.1, 5.2], [-1.35, 5.2]], 0.14, SKIN, lay(Y - 0.42, 0.09));
    blade([[-1.35, 5.2], [-2.1, 5.2], [-2.45, 5.75], [-2.05, 5.75]], 0.14, BLUE, lay(Y - 0.42, 0.09));
    blade([[-4.4, 0], [-5.6, 0], [-6.2, 1.9], [-5.6, 1.9]], 0.1, SKIN, lay(Y + 0.42, 0.06));
    // Engines: a drum with a lip, on a short pylon.
    paint(new THREE.CylinderGeometry(0.4, 0.44, 1.3, 12).rotateZ(-Math.PI / 2).translate(1.05, Y - 0.98, side * 2.25), BLUE);
    paint(new THREE.TorusGeometry(0.4, 0.07, 6, 14).rotateY(Math.PI / 2).translate(1.7, Y - 0.98, side * 2.25), GREY);
    paint(new THREE.CylinderGeometry(0.2, 0.3, 0.5, 10).rotateZ(Math.PI / 2).translate(0.2, Y - 0.98, side * 2.25), DARK);
    box(0.9, 0.5, 0.12, 0.6, Y - 0.62, side * 2.25, GREY);
  }
  blade([[-3.7, 0], [-5.9, 0], [-6.7, 2.5], [-5.8, 2.5]], 0.14, BLUE, (g) => g.translate(0, Y + 0.62, -0.07));
  blade([[-5.0, 0.75], [-6.02, 0.75], [-6.32, 1.6], [-5.72, 1.6]], 0.18, SUN, (g) => g.translate(0, Y + 0.62, -0.09));

  const material = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.55 });
  const dark = new THREE.MeshStandardMaterial({ color: DARK, flatShading: true, roughness: 0.8 });
  style(material); style(dark);
  const root = new THREE.Group(), body = new THREE.Mesh(mergeGeometries(pieces), material);
  pieces.forEach((g) => g.dispose());
  body.castShadow = body.receiveShadow = true;
  root.add(body);
  const fanShape = mergeGeometries([0, 1, 2].map((i) => new THREE.BoxGeometry(0.05, 0.72, 0.12).rotateX((i * Math.PI) / 3)));
  const fans = [1, -1].map((side) => { const fan = new THREE.Mesh(fanShape, dark); fan.position.set(1.72, Y - 0.98, side * 2.25); root.add(fan); return fan; });
  const wheelShape = mergeGeometries([new THREE.CylinderGeometry(0.26, 0.26, 0.34, 10).rotateX(Math.PI / 2).translate(0, 0.26, 0), new THREE.BoxGeometry(0.1, 0.9, 0.1).toNonIndexed().translate(0, 0.72, 0)].map((g) => (g.index ? g.toNonIndexed() : g)));
  const wheels = [[4.3, 0], [-0.6, 1.05], [-0.6, -1.05]].map(([x, z]) => { const w = new THREE.Mesh(wheelShape, dark); w.position.set(x, 0, z); root.add(w); return w; });
  let speed = 0;
  return {
    root,
    update(dt, power, gear) {
      speed += (power - speed) * Math.min(1, dt * 1.5);
      for (const fan of fans) fan.rotation.x += dt * (2 + speed * 34);
      for (const wheel of wheels) { wheel.position.y = (1 - gear) * 0.95; wheel.scale.y = 0.15 + gear * 0.85; wheel.visible = gear > 0.02; }
    },
    dispose() { body.geometry.dispose(); fanShape.dispose(); wheelShape.dispose(); material.dispose(); dark.dispose(); root.removeFromParent(); },
  };
}
