import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stickCentre, stickVector } from "../src/game/core/touch-stick.ts";

const size = (v) => Math.hypot(v.x, v.y);

test("a resting thumb doesn't walk, and a full push walks at full speed", () => {
  assert.equal(size(stickVector(2, 1, 50, false)), 0);
  assert.ok(Math.abs(size(stickVector(50, 0, 50, false)) - 1) < 1e-6);
  assert.ok(size(stickVector(400, 300, 50, false)) <= 1 + 1e-6);
});

test("pushing past the ring runs, and it doesn't flicker at the edge", () => {
  assert.equal(stickVector(50, 0, 50, false).run, false);
  assert.equal(stickVector(80, 0, 50, false).run, true);
  assert.equal(stickVector(65, 0, 50, true).run, true);
  assert.equal(stickVector(55, 0, 50, true).run, false);
});

test("the stick appears whole even when the thumb lands in the corner", () => {
  const c = stickCentre(0, 400, 100, 390, 400, 0);
  assert.ok(c.x >= 50 && c.y <= 350);
});

test("every track has an iPhone copy and a quiet one", () => {
  for (let i = 0; i < 5; i++) for (const s of ["", "-soft"]) assert.ok(readFileSync(new URL(`../public/audio/track-${i}${s}.m4a`, import.meta.url)).length > 50_000);
});

test("only an app that can open Apple's sheet is offered it", async () => {
  const { nativeAppleSignIn, isNativeIOS } = await import("../src/lib/native-ios.ts");
  assert.equal(nativeAppleSignIn("Safari"), false);
  assert.equal(nativeAppleSignIn("x IlluminatED-iOS/1"), false);
  assert.equal(nativeAppleSignIn("x IlluminatED-iOS/2"), true);
  assert.equal(isNativeIOS("x IlluminatED-iOS/2"), true);
});
