import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { projectData } from "../scripts/lib/project-data.mjs";

const { LIVE_SCENARIOS } = projectData("src/lib/illum-world/live/index.ts");
const { markTask, markScenario, scenarioMinutes, allTasks } = projectData("src/lib/illum-world/live/marking.ts");
const { ROLE_CONTRACTS } = projectData("src/lib/illum-world/role-contracts.ts");
const { liveKeysSql } = projectData("scripts/generate-live-keys.ts");

const correctAnswer = (task) => (task.kind === "written" ? task.model : task.answer);
const choicesFor = (scenario, task) => {
  if (task.kind === "choice") return task.options.map((o) => o.id);
  if (task.kind === "rank") return task.items.map((i) => i.id);
  if (task.kind !== "select") return null;
  if ("items" in task.source) return task.source.items.map((i) => i.id);
  const artefact = scenario.stages.flatMap((s) => s.artefacts).find((a) => a.id === task.source.artefact);
  assert.ok(artefact, `${task.id}: artefact ${task.source.artefact} must be in the scenario`);
  return artefact.kind === "table" ? artefact.rows.map((r) => r.id) : artefact.lines.map((_, i) => String(i + 1));
};

test("every live scenario belongs to a real role and is internally consistent", () => {
  const roles = new Set(ROLE_CONTRACTS.map((c) => c.id));
  const taskIds = new Set();
  for (const s of LIVE_SCENARIOS) {
    assert.ok(roles.has(s.role), `${s.role} must be an existing simulation`);
    const people = new Set(s.people.map((p) => p.id));
    for (const stage of s.stages) {
      assert.ok(stage.minutes > 0 && stage.realWorld.length > 40, `${stage.id} needs time and real-world context`);
      assert.match(stage.clock, /^\d\d:\d\d$/);
      for (const m of stage.messages) assert.ok(people.has(m.from), `${stage.id}: unknown sender ${m.from}`);
      for (const task of stage.tasks) {
        assert.ok(!taskIds.has(task.id), `duplicate task id ${task.id}`);
        taskIds.add(task.id);
        for (const reply of [task.correct, task.retry, ...(task.kind === "choice" ? task.options.map((o) => o.reply).filter(Boolean) : [])])
          assert.ok(people.has(reply.by), `${task.id}: unknown replier ${reply.by}`);
        const choices = choicesFor(s, task);
        if (choices) for (const a of [task.answer].flat()) assert.ok(choices.includes(a), `${task.id}: answer ${a} is not an option`);
        if (task.kind === "rank") assert.deepEqual([...task.answer].sort(), [...choices].sort(), `${task.id}: ranking must use every item once`);
        if (task.kind === "written")
          for (const c of task.checks) assert.doesNotMatch(c.pattern, /\\b|\(\?|\\d|\\w|\\s/, `${task.id}: keep patterns portable to PostgreSQL`);
      }
    }
    assert.ok(s.stages.some((st) => st.tasks.some((t) => t.kind === "written")), `${s.role} needs a written deliverable`);
    assert.ok(new Set(allTasks(s).map((t) => t.kind)).size >= 3, `${s.role} should use at least three kinds of task, not only multiple choice`);
    const minutes = scenarioMinutes(s);
    assert.ok(minutes >= 20 && minutes <= 60, `${s.role}: ${minutes} minutes is outside 20–60`);
  }
});

test("model answers pass and wrong answers fail", () => {
  for (const s of LIVE_SCENARIOS) {
    const answers = Object.fromEntries(allTasks(s).map((t) => [t.id, correctAnswer(t)]));
    assert.equal(markScenario(s, answers).complete, true, `${s.role}: model answers must complete`);
    for (const task of allTasks(s)) {
      assert.equal(markTask(task, correctAnswer(task)).ok, true, `${task.id}: correct answer`);
      const wrong = task.kind === "choice" ? task.options.find((o) => o.id !== task.answer).id
        : task.kind === "select" ? []
        : task.kind === "rank" ? [...task.answer].reverse()
        : task.kind === "number" ? task.answer + task.tolerance + 1
        : "Done.";
      assert.equal(markTask(task, wrong).ok, false, `${task.id}: wrong answer must fail`);
    }
  }
});

test("the database key migration matches the scenarios", () => {
  const files = fs.readdirSync("supabase/migrations").filter((f) => f.endsWith("_live_scenario_keys_data.sql")).sort();
  assert.ok(files.length, "keys migration missing");
  assert.equal(fs.readFileSync(`supabase/migrations/${files.at(-1)}`, "utf8"), liveKeysSql(),
    "Regenerate: npx tsx scripts/generate-live-keys.ts > supabase/migrations/<timestamp>_live_scenario_keys_data.sql");
});
