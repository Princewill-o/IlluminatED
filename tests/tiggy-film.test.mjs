import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("homepage offers an on-demand captioned walkthrough", () => {
  assert.match(readFileSync("src/app/page.tsx", "utf8"), /<StudyFilm/);
  const ui = readFileSync("src/components/site/study-film.tsx", "utf8");
  assert.match(ui, /preload="none"/);
  assert.match(ui, /kind="captions"/);
  const film = readFileSync("public/tiggy-study/walkthrough.mp4");
  for (const tag of ["ftyp", "avc1", "mp4a"]) assert.ok(film.includes(tag));
  assert.ok(film.indexOf("moov") < film.indexOf("mdat"));
  const captions = readFileSync("public/tiggy-study/walkthrough.vtt", "utf8");
  assert.match(captions, /^WEBVTT/);
  assert.match(captions, /00:00:26.970/);
});
