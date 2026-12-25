import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { shiftSteps } from "../src/game/core/shift-steps.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const world = "src/components/game/world";
const needs = ["dough", "sauce", "oven"];

test("goal gradient: the shift bar starts filled and counts down to the last step", () => {
  assert.deepEqual(shiftSteps("client", needs, []), { done: 0, total: 5, label: "5 to go" });
  assert.deepEqual(shiftSteps("collect", needs, []), { done: 1, total: 5, label: "4 to go" });
  assert.equal(shiftSteps("collect", needs, ["dough", "pepperoni"]).done, 2, "the wrong station is not progress");
  assert.equal(shiftSteps("handover", needs, needs).label, "Last step");
  assert.deepEqual(shiftSteps("done", needs, needs), { done: 5, total: 5, label: "Done" });
});

test("Hick and Miller: eight apps first, the rest in named groups of seven at most", () => {
  const phone = read(`${world}/game-phone.tsx`);
  const first = JSON.parse(phone.match(/PHONE_FIRST = (\[.*?\])/)[1]);
  assert.ok(first.length + 1 <= 8);
  const block = phone.slice(phone.indexOf("PHONE_GROUPS = ["), phone.indexOf("] as const;", phone.indexOf("PHONE_GROUPS")));
  const groups = [...block.matchAll(/\["([^"]+)", (\[[^\]]+\])\]/g)].map((m) => JSON.parse(m[2]));
  assert.equal(groups.length, 5);
  for (const group of groups) assert.ok(group.length <= 7, group.join());
  const grid = phone.slice(phone.indexOf("const grid: App[]"), phone.indexOf("const find ="));
  const apps = [...grid.matchAll(/name: ?"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(groups.flat())].sort(), [...apps].sort(), "every app has a place");
  assert.match(read(`${world}/world-app.tsx`), /<GamePhone compact=\{phoneLayout === true\}/);
});

test("Hick: the app opens on one Play button and three choices", () => {
  const root = read("ios/IlluminatED/Views/RootView.swift");
  assert.equal(root.match(/ tile\("/g).length, 3);
});

test("peak-end: a shift ends on what you achieved", () => {
  const card = read(`${world}/role-shift.tsx`);
  assert.match(card, /tally\.current\.clients > 0 && !summary\) setSummary/);
  assert.equal(card.match(/onClick=\{endShift\}/g).length, 2, "both ways out go through the summary");
});

test("Fitts: small text buttons on the shift card grow on phones", () => {
  assert.match(read(`${world}/touch-hud.css`), /shift-card__quiet \{[^}]*min-height: 44px/);
});

test("Von Restorff: on a phone shift nothing competes with the job, but you can still defend yourself", () => {
  const app = read(`${world}/world-app.tsx`);
  assert.equal(app.match(/!\(phoneLayout ?&& ?roleShift\)/g).length, 2);
  assert.match(app, /!\(phoneLayout && roleShift && !street\.attacked\)/);
  assert.match(app, /phoneLayout \? "" : " \(F\)"/);
});
