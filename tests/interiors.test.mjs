import assert from "node:assert/strict";
import test from "node:test";

import { loadRooms } from "../scripts/lib/rooms.mjs";

const { rooms, build, fitProblems } = await loadRooms();

for (const map of rooms) test(`${map.id}: the furniture stands exactly where the room blocks you`, () => {
  const room = build(map);
  if (!room) return; // Not designed yet: the older drawing is used.
  const problems = fitProblems(room.kit);
  assert.deepEqual(Array.from(problems.slice(0, 8)), [], `${problems.length} problems`);
  let draws = 0, triangles = 0;
  room.root.traverse((o) => { if (o.isMesh) { draws++; const g = o.geometry; triangles += (g.index?.count ?? g.getAttribute("position").count) / 3; } });
  assert.ok(draws <= 24, `${draws} draws`);
  assert.ok(triangles < 120000, `${triangles} triangles`);
  room.update(1, 0.016, map.spawn.x / 32, map.spawn.y / 32);
});
