import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const person = fs.readFileSync("src/components/game/person.ts", "utf8"), clips = fs.readFileSync("src/components/game/emote-clips.ts", "utf8");
test("walking, jogging and sprinting are matched to the ground, with a gap so they don't flicker", () => {
  assert.match(clips, /name: "walk"[\s\S]*name: "run"[\s\S]*name: "sprint"/);
  assert.match(person, /timeScale = THREE\.MathUtils\.clamp\(v \/ \(gaits\[gait\] \* scale\)/);
  assert.match(person, /base === "sprint" \? 3\.7 : 4\.1/);
});
