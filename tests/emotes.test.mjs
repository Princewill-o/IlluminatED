import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { projectData } from "../scripts/lib/project-data.mjs";

const { EMOTE_LIST, MOVES, FX, REACTION_MOVE, emoteById, emoteByLabel, emoteLength } = projectData("src/game/core/emotes.ts");
const { TRACK, claimedEmotes } = projectData("src/game/core/season.ts");
const { EMOTES, PHRASES, chatText } = projectData("src/game/core/world.ts");

test("every emote has its own id, a picture, poses in time order and effects that exist", () => {
  assert.ok(EMOTE_LIST.length >= 24);
  assert.equal(new Set(EMOTE_LIST.map((e) => e.id)).size, EMOTE_LIST.length);
  for (const e of [...EMOTE_LIST, ...MOVES]) {
    assert.ok(emoteLength(e) > 0 && e.keys[0][0] === 0, e.id);
    e.keys.forEach(([t], i) => assert.ok(!i || t > e.keys[i - 1][0], `${e.id} key ${i}`));
    for (const [at, kind] of e.fx) { assert.ok(FX.includes(kind), `${e.id}: ${kind}`); assert.ok(at >= 0 && at <= emoteLength(e), `${e.id}: ${kind} at ${at}`); }
    e.fx.forEach(([at], i) => assert.ok(!i || at >= e.fx[i - 1][0], `${e.id}: effects in time order`));
  }
  for (const e of EMOTE_LIST) assert.ok(fs.existsSync(`public/emotes/${e.id}.webp`), `picture for ${e.id}`);
});

test("a looping emote ends where it began, so it doesn't jerk", () => {
  for (const e of EMOTE_LIST.filter((e) => e.loop)) assert.equal(JSON.stringify(e.keys[0].slice(1, 3)), JSON.stringify(e.keys[e.keys.length - 1].slice(1, 3)), e.id);
});

test("season emotes can all be won, and rewards all exist", () => {
  const rewards = TRACK.flat().filter((r) => r.kind === "emote").map((r) => r.label);
  for (const label of rewards) assert.equal(emoteByLabel(label)?.season, true, label);
  for (const e of EMOTE_LIST.filter((e) => e.season)) assert.ok(rewards.some((l) => l.toLowerCase() === e.label.toLowerCase()), e.id);
  assert.deepEqual([...claimedEmotes({ free: [2], premium: [4, 1] })], ["Robot", "Power pose"]);
});

test("set phrases come with a real move", () => {
  for (const { id } of [...EMOTES, ...PHRASES]) { assert.ok(chatText(id)); assert.ok(emoteById(REACTION_MOVE[id]), id); }
});

test("the wardrobe opens over the game instead of leaving it", () => {
  for (const file of ["world-app.tsx", "mobile-life.tsx", "game-phone.tsx"]) assert.doesNotMatch(fs.readFileSync(`src/components/game/world/${file}`, "utf8"), /push\("\/games\/locker"\)|href="\/games\/locker"/, file);
});
