import test from "node:test";
import assert from "node:assert/strict";
import { world } from "../public/tiggy-study/world.mjs";
test("source text changes the world while keeping repeat visits stable", () => {
  const notes = (pages) => [{ name: "Week one", docs: [{ pages }], cards: [] }];
  const a = world(notes(["algorithm matrix software"]));
  assert.deepEqual(a, world(notes(["algorithm matrix software"])));
  assert.equal(a.name, "Blueprint");
  assert.notEqual(a.name, world(notes(["poetry literature"])).name);
  assert.notEqual(a.seed, world(notes(["algorithm matrix hardware"])).seed);
  assert.ok(world([]).name);
});
import { catalogue } from "../public/tiggy-study/styles.mjs";
test("99 unique style overrides with flat and spatial layouts", () => {
  assert.equal(new Set(catalogue.map((row) => row.id)).size, 99);
  for (const row of catalogue) assert.equal(world([], row.id).id, row.id);
  assert.equal(world([], "blueprint").depth, false);
  assert.equal(world([], "lowpoly-island").depth, true);
  assert.equal(world([], "obsolete").id, world([]).id);
});
