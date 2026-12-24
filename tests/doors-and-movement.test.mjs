import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";

import * as THREE from "three";
import * as BufferGeometryUtils from "three/examples/jsm/utils/BufferGeometryUtils.js";
import ts from "typescript";

import { projectData } from "../scripts/lib/project-data.mjs";

const W = projectData("src/game/core/world.ts");
const N = projectData("src/game/core/world-network.ts");
const load = (file) => {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    exports, Math, Number, Array, Object, Map, Set, Float32Array,
    require: (name) => name === "three" ? THREE : name.endsWith("BufferGeometryUtils.js") ? BufferGeometryUtils : W,
  });
  return exports;
};
const D = load("src/components/game/world/door3d.ts");
const spotFor = (id) => { const p = W.CITY.portals.find((x) => x.id === id), r = p.rect, T = W.TILE; return D.doorSpot(W.CITY, p, [{ x: r.x / T - 2, y: r.y / T - 6, w: 6, h: 6 }]); };

test("other players glide between uneven updates without jumps, then stop where they stopped", () => {
  const trail = { points: [] };
  let now = 1000, sent = 0, x = 0;
  const gaps = [120, 90, 170, 110, 150, 130, 95, 160], steps = [];
  let next = now, last = null;
  for (let frame = 0; frame < 150; frame++, now += 16) {
    if (now >= next && sent < 16) { x = (now - 1000) * 0.096; N.heardMove(trail, x, 0, 0, now); next = now + gaps[sent++ % gaps.length]; }
    const at = N.shownMove(trail, now);
    if (at && last !== null && at.moving) steps.push(at.x - last);
    last = at?.x ?? null;
  }
  assert.ok(steps.length > 60);
  // A steady walk covers about 1.5 px a frame: never a lurch, never backwards.
  assert.ok(Math.max(...steps) < 3.2, `lurched ${Math.max(...steps).toFixed(2)} px`);
  assert.ok(Math.min(...steps) > -0.01, "never slides back");
  const end = N.shownMove(trail, now + 2000);
  assert.equal(end.moving, false);
  assert.ok(Math.abs(end.x - x) < 0.01);
});

test("setting off after a rest starts now, and a door or lift doesn't drag players across the map", () => {
  const trail = { points: [] };
  N.heardMove(trail, 100, 100, 0, 0);
  N.heardMove(trail, 112, 100, 0, 9000);
  assert.ok(N.shownMove(trail, 9000).x <= 101, "no slow slide through the rest");
  assert.ok(Math.abs(N.shownMove(trail, 9200).x - 112) < 0.01);
  N.heardMove(trail, 3000, 900, 0, 9400);
  assert.deepEqual([N.shownMove(trail, 9401).x, trail.points.length], [3000, 1]);
});

test("companies, shops and hospitals get sliding doors; homes get a front door; stations and bus stops none", () => {
  assert.equal(spotFor("hospital").kind, "sliding");
  assert.equal(spotFor("tescow").kind, "sliding");
  assert.equal(spotFor("my-house").kind, "hinged");
  assert.ok(spotFor("hq-goggle"), "company towers have doors");
  for (const p of W.CITY.portals.filter((x) => x.to.kind === "bus" || x.to.kind === "bike" || x.id.startsWith("tube-"))) assert.equal(D.doorSpot(W.CITY, p, [{ x: 0, y: 0, w: 999, h: 999 }]), null, p.id);
});

test("a door opens for whoever walks up, says so once, and closes behind them", () => {
  for (const id of ["hospital", "my-house"]) {
    const spot = spotFor(id), door = D.makeDoor(spot, "#22408a", () => {});
    const far = [{ x: spot.x + 9, z: spot.z }], close = [...far, { x: spot.x, z: spot.z + 1 }];
    const run = (people, frames) => { const said = []; for (let i = 0; i < frames; i++) { const s = door.update(people, 1 / 60); if (s) said.push(s); } return said; };
    assert.deepEqual(run(far, 10), []);
    assert.deepEqual(run(close, 90), ["open"]);
    assert.deepEqual(run(far, 120), ["close"]);
    let draws = 0; door.root.traverse((o) => { if (o.isMesh) draws++; });
    assert.ok(draws <= 7, `${id}: ${draws} draws`);
    door.dispose();
  }
  const state = { open: 0, speed: 0 };
  let most = 0; for (let i = 0; i < 120; i++) most = Math.max(most, D.swing(state, 1, 1 / 60));
  assert.equal(state.open, 1);
  assert.ok(most > 1 && most < 1.12, "eases a hair past open, no more");
});

test("walking into the edge of a wall slips round it instead of stopping", () => {
  const T = W.TILE, tiles = Array.from({ length: 9 }, (_, y) => (y === 4 ? "...XXX..." : "........."));
  const map = { ...W.CITY, tiles, cols: 9, rows: 9, width: 9 * T, height: 9 * T };
  let at = { x: 3 * T - 4, y: 6 * T };
  for (let i = 0; i < 240; i++) at = W.step(map, at, 0, -1, 1 / 60);
  assert.ok(at.y < 3 * T, "got past the corner");
  let wall = { x: 4.5 * T, y: 6 * T };
  for (let i = 0; i < 240; i++) wall = W.step(map, wall, 0, -1, 1 / 60);
  assert.ok(wall.y > 5 * T && Math.abs(wall.x - 4.5 * T) < 1, "a flat wall still stops you");
});

test("the jet is a low-poly model with few draws and wheels that fold away", () => {
  const plane = load("src/components/game/world/plane3d.ts").planeModel();
  let draws = 0, triangles = 0;
  plane.root.traverse((o) => { if (o.isMesh) { draws++; const g = o.geometry; triangles += (g.index?.count ?? g.getAttribute("position").count) / 3; } });
  assert.ok(draws <= 6 && triangles < 3500, `${draws} draws, ${triangles} triangles`);
  plane.update(0.016, 1, 1); const down = plane.root.children.at(-1).visible;
  plane.update(0.016, 1, 0);
  assert.ok(down && !plane.root.children.at(-1).visible);
  plane.dispose();
});
