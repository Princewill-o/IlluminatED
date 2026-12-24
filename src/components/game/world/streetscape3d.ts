import * as THREE from "three";

import { flowerBedGeometry, treeGeometry, type TreeKind } from "./city-trees";

import { buildLondon } from "@/game/core/london";
import type { WorldMap } from "@/game/core/world";

/**
 * London's trees and beds. The map stays the collision source: every trunk stands on an existing
 * tree tile, and crowns may lean over a path well above head height. Geometry is shared here and
 * folded into the city batches afterwards, so none of these meshes survive as their own draw call.
 */
const MIX: TreeKind[] = ["round", "wide", "tall", "round", "wide", "blossom", "tall", "round", "amber", "wide"];
const BLOOMS: [string, string][] = [["#ff7a9c", "#fff1f4"], ["#ffcf4a", "#ff8a4c"], ["#b48cf2", "#ffe07a"]];

export const treeSeed = (x: number, y: number) => ((Math.imul(x + 1, 73856093) ^ Math.imul(y + 1, 19349663)) >>> 0) % 9973;

export function addStreetscape(world: THREE.Group, map: WorldMap, material: THREE.Material) {
  const scenery = new THREE.Group();
  scenery.name = "London planted streets";
  scenery.userData.dispose = () => {};
  world.add(scenery);
  if (map.art !== "london") return scenery;
  const shapes = new Map<string, THREE.BufferGeometry>();
  const shape = (key: string, make: () => THREE.BufferGeometry) => { let g = shapes.get(key); if (!g) shapes.set(key, (g = make())); return g; };
  const add = (geometry: THREE.BufferGeometry, x: number, y: number, z: number, turn: number, scale: number, tall = scale) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z); mesh.rotation.y = turn; mesh.scale.set(scale, tall, scale);
    mesh.castShadow = mesh.receiveShadow = true;
    scenery.add(mesh);
  };
  let trees = 0;
  for (const t of buildLondon().things) {
    if ((t.kind !== "tree" && t.kind !== "blossom") || map.tiles[t.y]?.[t.x] !== "T") continue;
    const seed = treeSeed(t.x, t.y), woods = t.id.startsWith("outskirts-");
    const kind: TreeKind = t.kind === "blossom" ? "blossom" : woods && seed % 3 === 0 ? "pine" : MIX[seed % MIX.length];
    const size = t.kind === "blossom" ? 1.5 : (woods ? 1.15 : 1) * (0.95 + (seed % 7) * 0.05);
    add(shape(kind, () => treeGeometry(kind)), t.x + 0.5, 0.06, t.y + 0.5, seed * 0.7, size, size * (0.96 + (seed % 5) * 0.04));
    trees++;
    // City trees stand in a planted bed; parks and woods grow straight from the lawn.
    const lawn = "gf".includes(map.tiles[t.y][t.x - 1] ?? "") && "gf".includes(map.tiles[t.y][t.x + 1] ?? "");
    if (!lawn && !woods) { const b = seed % BLOOMS.length; add(shape(`bed-${b}`, () => flowerBedGeometry(...BLOOMS[b])), t.x + 0.5, 0, t.y + 0.5, 0, 1); }
  }
  scenery.userData.treeCount = trees;
  scenery.userData.dispose = () => { for (const g of shapes.values()) g.dispose(); shapes.clear(); };
  return scenery;
}
