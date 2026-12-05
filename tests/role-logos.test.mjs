import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const source = fs.readFileSync("src/lib/illum-world/logos.ts", "utf8");
const files = [...source.matchAll(/^\s+(?:"[^"]+"|[\w-]+): "([\w-]+)",$/gm)].map(m => m[1]);

test("every company logo file exists and is a small SVG", () => {
  assert.ok(files.length >= 20, `expected the logo map to list at least 20 files, found ${files.length}`);
  for (const f of files) {
    const path = `public/brand-marks/companies/${f}.svg`;
    assert.ok(fs.existsSync(path), `${path} is missing`);
    const svg = fs.readFileSync(path, "utf8");
    assert.match(svg, /^<svg[\s>]/, `${path} should be an SVG`);
    assert.ok(svg.length < 100000, `${path} is unexpectedly large`);
    assert.doesNotMatch(svg, /<script/i, `${path} must not contain scripts`);
  }
});

test("every logo has a recorded source", () => {
  const sources = JSON.parse(fs.readFileSync("public/brand-marks/SOURCES.json", "utf8")).icons.map(i => i.name);
  for (const f of files) assert.ok(sources.includes(`companies/${f}`), `companies/${f} has no entry in SOURCES.json`);
});
