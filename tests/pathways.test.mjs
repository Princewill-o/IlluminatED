import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { projectData } from "../scripts/lib/project-data.mjs";

import { passingProject } from "./lib/pathway-helpers.mjs";

const { PATHWAYS, pathwayHours } = projectData("src/lib/illum-world/pathways/index.ts");
const { markModule, markProject } = projectData("src/lib/illum-world/pathways/marking.ts");
const { LIVE_SCENARIOS } = projectData("src/lib/illum-world/live/index.ts");
const { pathwayKeysSql } = projectData("scripts/generate-pathway-keys.ts");

test("pathways are long enough to mean something and internally consistent", () => {
  const live = new Set(LIVE_SCENARIOS.map((s) => s.role));
  for (const p of PATHWAYS) {
    assert.ok(live.has(p.role), `${p.id}: capstone role needs a live simulation`);
    assert.ok(p.weeks >= 6 && p.minDays >= 28, `${p.id}: should run for weeks, not days`);
    assert.ok(pathwayHours(p) >= 30, `${p.id}: ${pathwayHours(p)} hours is too short`);
    assert.equal(p.modules.length, new Set(p.modules.map((m) => m.id)).size);
    assert.deepEqual([...p.modules.map((m) => m.week)], [...p.modules.map((_, i) => i + 1)], `${p.id}: one module per week, in order`);
    for (const m of p.modules) {
      assert.ok(m.lesson.length >= 3, `${m.id}: lesson too thin`);
      assert.ok(m.practice.length >= 3, `${m.id}: needs at least three practice tasks`);
      assert.ok(m.resources.length >= 1, `${m.id}: needs a resource`);
      for (const r of m.resources) assert.equal(new URL(r.url).protocol, "https:", `${m.id}: ${r.url}`);
      for (const t of m.practice) {
        assert.notEqual(t.kind, "written", `${t.id}: writing belongs in the project`);
        assert.equal(t.correct.by, "coach");
        if (t.kind === "choice") assert.ok(t.options.some((o) => o.id === t.answer), t.id);
        if (t.kind === "rank") assert.deepEqual([...t.answer].sort(), [...t.items.map((i) => i.id)].sort(), t.id);
        if (t.kind === "select" && "items" in t.source) for (const a of t.answer) assert.ok(t.source.items.some((i) => i.id === a), `${t.id}: ${a}`);
      }
      for (const c of m.project.checks) assert.doesNotMatch(c.pattern, /\\b|\(\?|\\d|\\w|\\s/, `${m.id}: keep patterns portable to PostgreSQL`);
      assert.ok(m.project.rubric.length >= 2, `${m.id}: rubric needed for reviewers`);
    }
  }
});

test("correct work passes each module and weak work fails", () => {
  for (const p of PATHWAYS) for (const m of p.modules) {
    const answers = Object.fromEntries(m.practice.map((t) => [t.id, t.answer]));
    const project = passingProject(m.project);
    assert.equal(markModule(m, answers, project).complete, true, `${m.id}: correct work should pass`);
    assert.equal(markProject(m, "Too short.").ok, false, `${m.id}: short project should fail`);
    const wrong = { ...answers, [m.practice[0].id]: m.practice[0].kind === "number" ? m.practice[0].answer + 99 : "zz" };
    assert.equal(markModule(m, wrong, project).complete, false, `${m.id}: wrong practice should fail`);
  }
});

test("the database key migration matches the pathways", () => {
  const files = fs.readdirSync("supabase/migrations").filter((f) => f.endsWith("_pathway_keys_data.sql")).sort();
  assert.ok(files.length);
  assert.equal(fs.readFileSync(`supabase/migrations/${files.at(-1)}`, "utf8"), pathwayKeysSql(),
    "Regenerate: npx tsx scripts/generate-pathway-keys.ts > supabase/migrations/<timestamp>_pathway_keys_data.sql");
});
