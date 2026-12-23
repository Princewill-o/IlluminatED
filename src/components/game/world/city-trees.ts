import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { SURFACE_CODE } from "./city-material";

/**
 * Low-poly trees and planting drawn in code: a leaning trunk and a crown of overlapping, faceted
 * puffs that go from a deep underside to a sunlit top. Colours are on the vertices, so every tree
 * in a block joins the same draw call as the buildings. About 200 triangles each.
 */
export type TreeKind = "round" | "tall" | "wide" | "blossom" | "amber" | "pine";
type Puff = [x: number, y: number, z: number, r: number, detail?: number];

const TREES: Record<TreeKind, { deep: string; mid: string; light: string; trunk: number; puffs: Puff[] }> = {
  round: { deep: "#3f8f4a", mid: "#63b54c", light: "#a5dc62", trunk: 1.25, puffs: [[0, 1.95, 0, 0.82, 1], [0.42, 1.62, 0.22, 0.52], [-0.45, 1.68, 0.14, 0.5], [0.06, 1.6, -0.46, 0.5], [0.12, 2.45, 0.05, 0.52, 1]] },
  tall: { deep: "#2f8455", mid: "#4faa58", light: "#93d468", trunk: 1.4, puffs: [[0, 1.85, 0, 0.66, 1], [0.1, 2.5, 0.02, 0.6, 1], [-0.08, 3.05, 0, 0.42], [0.36, 1.78, 0.2, 0.42], [-0.36, 1.9, -0.1, 0.42]] },
  wide: { deep: "#4b8f3e", mid: "#77ba47", light: "#bfe36a", trunk: 1.15, puffs: [[-0.34, 1.75, 0.05, 0.68, 1], [0.42, 1.82, -0.05, 0.66, 1], [0.02, 2.2, 0, 0.6, 1], [0, 1.6, 0.46, 0.46], [0.05, 1.62, -0.48, 0.46]] },
  blossom: { deep: "#d5698f", mid: "#f29bb8", light: "#ffd3df", trunk: 1.2, puffs: [[-0.3, 1.78, 0.08, 0.66, 1], [0.38, 1.84, 0, 0.64, 1], [0.02, 2.22, -0.02, 0.6, 1], [0.05, 1.62, 0.44, 0.44], [-0.02, 1.66, -0.46, 0.44]] },
  amber: { deep: "#cf7a35", mid: "#eda03f", light: "#ffd36b", trunk: 1.25, puffs: [[0, 1.92, 0, 0.8, 1], [0.44, 1.64, 0.2, 0.5], [-0.44, 1.7, 0.16, 0.5], [0.04, 1.62, -0.44, 0.48], [-0.1, 2.42, 0.02, 0.5, 1]] },
  pine: { deep: "#23694f", mid: "#2f8659", light: "#58ad68", trunk: 0.7, puffs: [] },
};

const wobble = (n: number) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };

function build(parts: { geometry: THREE.BufferGeometry; colour: (x: number, y: number, z: number, ny: number, out: THREE.Color) => void; code: number }[]) {
  const position: number[] = [], colour: number[] = [], index: number[] = [];
  const c = new THREE.Color(), n = new THREE.Vector3();
  for (const part of parts) {
    const P = part.geometry.getAttribute("position"), I = part.geometry.index!, base = position.length / 3;
    part.geometry.computeVertexNormals();
    const N = part.geometry.getAttribute("normal");
    for (let i = 0; i < P.count; i++) {
      n.fromBufferAttribute(N, i);
      part.colour(P.getX(i), P.getY(i), P.getZ(i), n.y, c);
      position.push(P.getX(i), P.getY(i), P.getZ(i)); colour.push(c.r, c.g, c.b, part.code);
    }
    for (let i = 0; i < I.count; i++) index.push(I.getX(i) + base);
    part.geometry.dispose();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colour, 4));
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return geometry;
}
const bare = (g: THREE.BufferGeometry) => { g.deleteAttribute("uv"); g.deleteAttribute("normal"); const welded = mergeVertices(g, 1e-3); if (welded !== g) g.dispose(); return welded; };

export function treeGeometry(kind: TreeKind) {
  const t = TREES[kind], deep = new THREE.Color(t.deep), mid = new THREE.Color(t.mid), light = new THREE.Color(t.light);
  const barkLow = new THREE.Color("#6b4a35"), barkHigh = new THREE.Color("#94694a");
  const parts: Parameters<typeof build>[0] = [];
  const trunk = bare(new THREE.CylinderGeometry(0.085, 0.15, t.trunk, 6, 1));
  trunk.translate(0, t.trunk / 2, 0);
  parts.push({ geometry: trunk, colour: (_x, y, _z, _n, out) => out.copy(barkLow).lerp(barkHigh, y / t.trunk), code: SURFACE_CODE.plain });
  if (kind === "pine") {
    for (const [i, [y, r, h]] of ([[0.55, 0.78, 1.05], [1.2, 0.62, 0.95], [1.8, 0.44, 0.95]] as const).entries()) {
      const cone = bare(new THREE.ConeGeometry(r, h, 8, 1));
      cone.rotateY(i * 0.6); cone.translate(0, y + h / 2, 0);
      parts.push({ geometry: cone, colour: (_x, py, _z, _n, out) => out.copy(deep).lerp(light, Math.max(0, (py - y) / h) * 0.8 + i * 0.08), code: SURFACE_CODE.leaves });
    }
  }
  const low = Math.min(...t.puffs.map((p) => p[1] - p[3])), high = Math.max(...t.puffs.map((p) => p[1] + p[3]));
  for (const [i, [x, y, z, r, detail = 0]] of t.puffs.entries()) {
    const puff = bare(new THREE.IcosahedronGeometry(r, detail));
    const P = puff.getAttribute("position");
    for (let k = 0; k < P.count; k++) {
      const s = 0.93 + wobble(k + i * 37) * 0.14;
      P.setXYZ(k, P.getX(k) * s + x, P.getY(k) * s * 0.94 + y, P.getZ(k) * s + z);
    }
    parts.push({
      geometry: puff, code: SURFACE_CODE.leaves,
      colour: (_x, py, _z, ny, out) => {
        const k = THREE.MathUtils.clamp(((py - low) / (high - low)) * 0.7 + (ny * 0.5 + 0.5) * 0.45 - 0.08, 0, 1);
        if (k < 0.5) out.copy(deep).lerp(mid, k * 2); else out.copy(mid).lerp(light, k * 2 - 1);
      },
    });
  }
  return build(parts);
}

/** A stone-edged bed of clipped green with a scatter of flowers, one tile wide. */
export function flowerBedGeometry(bloom: string, bloom2: string) {
  const parts: Parameters<typeof build>[0] = [];
  const flat = (hex: string) => { const c = new THREE.Color(hex); return (_x: number, _y: number, _z: number, _n: number, out: THREE.Color) => { out.copy(c); }; };
  const box = (hex: string, w: number, h: number, d: number, y: number) => { const g = bare(new THREE.BoxGeometry(w, h, d)); g.translate(0, y + h / 2, 0); parts.push({ geometry: g, colour: flat(hex), code: SURFACE_CODE.plain }); };
  box("#e7d8bb", 0.98, 0.2, 0.98, 0.1);
  box("#6d8f45", 0.82, 0.05, 0.82, 0.28);
  const deep = new THREE.Color("#3f8c45"), light = new THREE.Color("#93cf59");
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 0.13 + (i % 3) * 0.12;
    const bush = bare(new THREE.IcosahedronGeometry(0.12 + wobble(i) * 0.05, 0));
    bush.translate(Math.cos(a) * r, 0.4, Math.sin(a) * r);
    parts.push({ geometry: bush, colour: (_x, y, _z, _n, out) => out.copy(deep).lerp(light, THREE.MathUtils.clamp((y - 0.32) / 0.2, 0, 1)), code: SURFACE_CODE.plain });
    const flower = bare(new THREE.OctahedronGeometry(0.052 + wobble(i + 9) * 0.02, 0));
    flower.translate(Math.cos(a + 0.5) * (r + 0.05), 0.52 + wobble(i + 4) * 0.06, Math.sin(a + 0.5) * (r + 0.05));
    parts.push({ geometry: flower, colour: flat(i % 2 ? bloom : bloom2), code: SURFACE_CODE.plain });
  }
  return build(parts);
}
