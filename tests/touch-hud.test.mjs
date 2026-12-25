import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { AWAY_MS, isMissingPart, updateAction } from "../src/lib/app-version.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const world = "src/components/game/world";

test("phones get their own controls and keep the shared panel styles", () => {
  const app = read(`${world}/world-app.tsx`);
  assert.match(app, /phoneLayout && !mobileLife && !busy && !menu && <TouchHud/);
  assert.match(app, /touch=\{phoneLayout === true\}/);
  // Without this class the pause menu and other panels have no background on phones.
  assert.match(app, /phoneLayout \? `illumed-pixel-world \$\{mobileStyles\.platform\}/);
  assert.match(read(`${world}/touch-hud.css`), /\[data-hud-rail="br-nav"\] \{ display: none; \}/);
});

test("every thumb target is at least 44 points", () => {
  const css = read(`${world}/touch-hud.css`);
  for (const size of ["sm", "md", "lg"]) {
    // Sizes are in --u, which is never smaller than 0.92px (iPhone SE).
    const [, floor, units] = css.match(new RegExp(`touch-round--${size} \\{ width: (?:max\\((\\d+)px, )?calc\\((\\d+) \\* var\\(--u\\)`));
    const width = Math.max(Number(floor ?? 0), Number(units) * 0.92);
    assert.ok(width >= 44, `${size} is ${width}`);
  }
});

test("an open game follows the live release", () => {
  assert.equal(updateAction("a", "a", 0, false), "none");
  assert.equal(updateAction("a", "b", 0, false), "ask");
  assert.equal(updateAction("a", "b", AWAY_MS, false), "reload");
  assert.equal(updateAction("a", "b", AWAY_MS, true), "ask", "never mid-shift");
  assert.equal(updateAction("dev", "b", AWAY_MS, false), "none");
  assert.equal(updateAction("a", undefined, 0, false), "none");
});

test("a part lost in a release is recognised, other errors are not", () => {
  assert.ok(isMissingPart("ChunkLoadError Loading chunk 412 failed."));
  assert.ok(isMissingPart("TypeError Importing a module script failed."));
  assert.ok(!isMissingPart("TypeError Cannot read properties of undefined"));
});

test("the installed web app opens the game in any direction and links to live pages", () => {
  const manifest = JSON.parse(read("public/favicon/site.webmanifest"));
  assert.equal(manifest.start_url, "/games/world");
  assert.equal(manifest.orientation, "any");
  for (const { url } of manifest.shortcuts) assert.ok(!["/tiggy", "/quizzes", "/games"].includes(url), url);
});
