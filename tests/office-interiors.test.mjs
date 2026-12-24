import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { projectData } from "../scripts/lib/project-data.mjs";
import { loadRooms } from "../scripts/lib/rooms.mjs";

const { build, fitProblems } = await loadRooms();
const W = projectData("src/game/core/world.ts"), L = projectData("src/game/core/workplace-layouts.ts");
const { WORKPLACES } = projectData("src/game/core/careers.ts"), { TRAINING_WORKPLACES } = projectData("src/game/core/training-workplaces.ts");
const sectors = JSON.parse(fs.readFileSync("src/lib/illum-world/sector-profiles.json", "utf8"));
const themes = ["technology", "finance", "creative", "logistics", "science", "hospitality", "retail"];
const only = process.env.ROOM;
const maps = [
  ...[...WORKPLACES.map((w) => w.id), ...TRAINING_WORKPLACES.map((w) => w.id), ...sectors.map((s) => `training-${s.id}`)].map((id) => W.workplaceMap(id)),
  ...themes.flatMap((sector) => ["one", "two", "three"].map((slug) => W.officeMap({ slug: `${slug}-${sector}`, name: `${slug} ${sector}`, sector, accent: "#4f86ff" }))), W.ventureMap(),
].filter((m) => !only || m.id.includes(only));

for (const map of maps) test(`${map.id}: designed, walkable and within budget`, () => {
  const layout = L.layoutForMap(map.id, map.design.theme);
  assert.ok(layout, "has a floor plan");
  const used = new Map();
  for (const p of layout.pieces.filter((q) => q.solid || q.kind === "chair")) for (let y = p.y; y < p.y + p.d; y++) for (let x = p.x; x < p.x + p.w; x++) {
    assert.ok(x > 0 && y > 0 && x < layout.cols - 1 && y < layout.rows - 1, `${p.kind} inside the walls at ${x},${y}`);
    assert.ok(!used.has(`${x},${y}`), `${p.kind} overlaps ${used.get(`${x},${y}`)} at ${x},${y}`);
    used.set(`${x},${y}`, p.kind);
  }
  const seen = new Set(), queue = [[Math.floor(map.spawn.x / 32), Math.floor(map.spawn.y / 32)]];
  for (const [x, y] of queue) { if (seen.has(`${x},${y}`) || W.SOLID.has(map.tiles[y]?.[x] ?? "#")) continue; seen.add(`${x},${y}`); queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  for (const p of map.portals.filter((q) => !q.level)) for (let i = 0; i < p.rect.w / 32; i++) {
    const at = `${p.rect.x / 32 + i},${p.rect.y / 32}`;
    assert.ok(!used.has(at) || used.get(at) === "chair", `${p.id} is clear of the ${used.get(at)} at ${at}`);
    assert.ok(seen.has(at), `${p.id} can be reached at ${at}`);
  }
  const room = build(map);
  assert.equal(fitProblems(room.kit).slice(0, 12).join("; "), "");
  let draws = 0, triangles = 0, moving = 0;
  room.root.traverse((o) => { if (o.isMesh) { draws++; const g = o.geometry; triangles += (g.index?.count ?? g.getAttribute("position").count) / 3; for (const v of [0, 1, 2]) assert.ok(Number.isFinite(g.getAttribute("position").array[v])); } else if (o.isGroup && o !== room.root) moving++; });
  assert.ok(draws <= 24, `${draws} draws`);
  assert.ok(triangles < 120000, `${triangles} triangles`);
  if (process.env.ROOM_STATS) console.log(map.id, { draws, triangles, moving });
  room.update(1, 0.016, 5, 5); room.update(7.3, 0.016, 5, 5);
});

test("no two workplaces share a floor plan", () => {
  const plans = maps.filter((m) => m.id.startsWith("workplace-")).map((m) => m.tiles.join("\n"));
  assert.equal(new Set(plans).size, plans.length);
});
