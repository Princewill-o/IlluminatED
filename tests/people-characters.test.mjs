import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import zlib from "node:zlib";

import * as THREE from "three";
import ts from "typescript";

import { projectData } from "../scripts/lib/project-data.mjs";

const { personLook, residentLook, characterPreset } = projectData("src/game/core/people-looks.ts");
const { look, COSMETICS, DEFAULT_AVATAR } = projectData("src/game/core/cosmetics.ts");
const { BLOCKY_OUTFITS } = projectData("src/game/core/blocky-outfits.ts");
const { ADVENTURERS } = projectData("src/game/core/adventurers.ts");
const { CHARACTER_STYLES } = projectData("src/game/core/character-styles.ts");
const { HEROES } = projectData("src/game/core/heroes.ts");

const packed = fs.readFileSync("public/world3d/people/people.bin"), raw = zlib.gunzipSync(packed);
const kit = JSON.parse(raw.subarray(4, 4 + raw.readUInt32LE(0)));
const piece = (build, name) => kit.pieces[`${build}:${name}`] ?? kit.pieces[`m:${name}`];
const triangles = (a) => { const p = personLook(a); return p.pieces.reduce((n, name) => n + piece(p.build, name).ni / 3, 0); };

/** Loads the browser modules in Node with real three.js. */
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file);
  const exports = {}; cache.set(file, exports);
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, {
    exports, Math, Number, Array, Object, Map, Set, WeakMap, JSON, Promise, Error, String, Boolean, DataView, ArrayBuffer, Float32Array, Int16Array, Uint8Array, Uint16Array, Uint32Array, TextDecoder, Blob, Response, DecompressionStream,
    fetch: async () => new Response(packed),
    require: (name) => name === "three" ? THREE : name.startsWith("./") ? load(`src/components/game/${name.slice(2)}.ts`) : projectData(name.replace("@/", "src/") + ".ts"),
  });
  return exports;
}

test("the kit is small and has everyday animations only: no fighting, hits or deaths", () => {
  assert.ok(packed.length < 900_000, `${packed.length} bytes`);
  for (const build of ["m", "w"]) {
    const clips = Object.keys(kit.rigs[build].clips);
    for (const clip of ["idle", "walk", "run", "jump", "fall", "land", "look", "relaxed", "climb", "wave", "sit", "cheer", "dance"]) assert.ok(clips.includes(clip), clip);
    for (const clip of clips) assert.doesNotMatch(clip, /attack|punch|kick|hit|death|sword|gun|shoot/i);
  }
});

test("every Locker item maps to real pieces and colours, on both builds", () => {
  for (const body of ["body-1", "body-2"]) for (const item of COSMETICS) {
    const p = personLook(look({ body, [item.slot]: item.id }));
    for (const name of p.pieces) assert.ok(piece(p.build, name), `${item.id} on ${body}: ${name}`);
    for (const [slot, colour] of Object.entries(p.paint)) { assert.ok(kit.slots.includes(slot), slot); assert.match(colour, /^#[0-9a-f]{6}$/i, `${item.id} ${slot}`); }
    if (p.blink) assert.ok(piece(p.build, p.blink));
  }
});

test("every choice of build, skin, hair and face changes the character", () => {
  const base = JSON.stringify(personLook(look({ body: "body-1", skin: "skin-1", hair: "hair-bald", eyes: "eyes-dots", brows: "brows-none", mouth: "mouth-small" })));
  for (const slot of ["body", "skin", "hair", "eyes", "brows", "mouth", "extras"]) {
    const seen = new Set(COSMETICS.filter((c) => c.slot === slot).map((c) => JSON.stringify(personLook(look({ [slot]: c.id })))));
    assert.equal(seen.size, COSMETICS.filter((c) => c.slot === slot).length, `${slot} has choices that look the same`);
  }
  assert.ok(base);
});

test("every hat, beard, pair of glasses and thing on your back is its own piece", () => {
  for (const slot of ["hat", "face", "cape", "extras", "hair"]) for (const item of COSMETICS.filter((c) => c.slot === slot && !c.id.endsWith("-none") && c.id !== "hair-bald")) {
    const wearing = personLook(look({ [slot]: item.id })), without = personLook(look({ [slot]: slot === "hair" ? "hair-bald" : `${slot}-none` }));
    assert.ok(wearing.pieces.some((name) => !without.pieces.includes(name)), `${item.id} adds nothing`);
  }
});

test("characters stay low-poly", () => {
  for (let i = 0; i < 60; i++) { const n = triangles(look(residentLook(i))); assert.ok(n < 5200, `resident ${i}: ${n} triangles`); }
  assert.ok(triangles(look({})) < 5200);
});

test("hats and helmets cover hair; hero suits are one colour with an emblem", () => {
  assert.ok(!personLook(look({ hair: "hair-afro", hat: "hat-cap" })).pieces.includes("hair-afro"));
  assert.ok(personLook(look({ hair: "hair-afro", hat: "hat-crown" })).pieces.includes("hair-afro"));
  const hero = personLook(look({ top: "top-hero-photon" }));
  assert.equal(hero.paint.top, hero.paint.bottom);
  assert.ok(hero.emblem && hero.pieces.includes("hat-helmet"));
});

test("residents vary, and every Locker character, outfit and hero has a picture", () => {
  assert.ok(new Set(Array.from({ length: 24 }, (_, i) => JSON.stringify(personLook(look(residentLook(i)))))).size >= 20);
  assert.ok(Array.from({ length: 20 }, (_, i) => residentLook(i)).filter((r) => r.body === "body-2").length >= 8);
  for (const id of [...ADVENTURERS.map((m) => m.id), ...BLOCKY_OUTFITS.map((o) => o.id), ...CHARACTER_STYLES.map((s) => `look-${s.id}`), ...HEROES.map((h) => `hero-${h.id}`)])
    assert.ok(fs.existsSync(`public/world3d/people/thumbs/${id}.webp`), id);
  // Picking a character only applies free skin, hair and colours.
  for (const m of ADVENTURERS) for (const [slot, id] of Object.entries(characterPreset(m.id))) {
    const item = COSMETICS.find((c) => c.id === id);
    if (slot !== "top" && item) assert.ok(item.price === 0 && !item.unlock, `${m.id} ${slot} ${id}`);
  }
});

test("a character is one mesh, stays upright through every action, blinks and cleans up", async () => {
  const { buildPerson } = load("src/components/game/person.ts");
  const c = await buildPerson({ ...DEFAULT_AVATAR, hat: "hat-cap", face: "face-round", held: "held-coffee", cape: "cape-sky" }, 1.15, null);
  const meshes = []; c.object.traverse((o) => { if (o.isMesh) meshes.push(o); });
  assert.equal(meshes.length, 1, "hat, glasses, cape and coffee are part of the body mesh");
  const heights = () => { c.object.updateMatrixWorld(true); const y = (n) => c.object.getObjectByName(n).getWorldPosition(new THREE.Vector3()).y; return { head: y("Head"), hips: y("Hips") }; };
  for (const clip of ["idle", "walk", "sprint", "jump", "cycle", "drive", "sit", "laptop", "argue", "calm", "stretch", "typing", "climb", "dance", "cheer", "idle"]) {
    c.play(clip);
    for (let i = 0; i < 150; i++) c.update(1 / 60, false, { speed: i < 80 ? 3 : 0, turn: 2 });
    c.object.traverse((o) => assert.ok([...o.quaternion.toArray(), ...o.position.toArray()].every(Number.isFinite), `${clip}: ${o.name}`));
    const { head, hips } = heights();
    assert.ok(head > hips + 0.15, `${clip}: the head is above the hips (${head.toFixed(2)} / ${hips.toFixed(2)})`);
  }
  // The same pose held for a long time must not drift.
  c.play("sit"); for (let i = 0; i < 30; i++) c.update(1 / 60); const early = heights();
  for (let i = 0; i < 600; i++) c.update(1 / 60); const late = heights();
  assert.ok(Math.abs(early.head - late.head) < 0.05, "a held pose drifted");
  c.dispose(); c.dispose();

  const plain = await buildPerson(DEFAULT_AVATAR, 1.15, null);
  let mesh; plain.object.traverse((o) => { if (o.isMesh) mesh = o; });
  const ranges = new Set(); for (let i = 0; i < 60 * 12; i++) { plain.update(1 / 60); ranges.add(mesh.geometry.drawRange.start); }
  assert.equal(ranges.size, 2, "eyes open and close");
  const other = await buildPerson(look(residentLook(3)), 1.1, null);
  let otherMesh; other.object.traverse((o) => { if (o.isMesh) otherMesh ??= o; });
  assert.equal(mesh.material, otherMesh.material, "everyone shares one material");
  plain.dispose(); other.dispose();
});
