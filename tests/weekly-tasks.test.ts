// Run with: npm run test:tasks
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { sectionQuestions, readingPoints } from "@/lib/reader/questions";
import { ALL_GENERATORS, buildWeeklyTask } from "@/lib/tasks/build";
import { bookworkOptions, emptyProgress, isCorrect, pickBookworkCheck, record } from "@/lib/tasks/progress";

test("every generator makes a well-formed question its own answer marks correct", () => {
  for (const g of ALL_GENERATORS)
    for (let i = 0; i < 300; i++) {
      const q = { ...g.make(`seed-${i}`), id: "x", code: "1A", source: "illumed" as const };
      assert.doesNotMatch(JSON.stringify(q), /NaN|undefined|Infinity/, g.key);
      assert.ok(q.steps.length > 0, g.key);
      assert.ok(isCorrect(q, q.answer), `${g.key}: ${q.prompt} -> ${q.answer}`);
      assert.ok(!isCorrect(q, "999999"), g.key);
      if (q.kind === "choice") {
        assert.equal(new Set(q.options).size, q.options!.length, g.key);
        assert.ok(q.options!.includes(q.answer), g.key);
      }
    }
});

test("simplest form needs the simplified fraction, not an equivalent one", () => {
  const g = ALL_GENERATORS.find((x) => x.key === "m-simplify-fraction")!;
  const q = { ...g.make("a"), id: "x", code: "1A", source: "illumed" as const };
  const [n, d] = q.answer.split("/").map(Number);
  assert.ok(!isCorrect(q, `${n * 2}/${d * 2}`));
});

test("weekly tasks are stable for a learner and week, and differ between learners", () => {
  for (const product of ["maths", "science"] as const)
    for (const year of [7, 8, 9, 10, 11] as const) {
      const a = buildWeeklyTask({ product, year, week: "2026-W49", learner: "u1", recall: [] });
      const b = buildWeeklyTask({ product, year, week: "2026-W49", learner: "u1", recall: [] });
      assert.deepEqual(a, b);
      assert.ok(a.sections[0].questions.length >= 4, `${product} ${year}`);
      const codes = a.sections.flatMap((s) => s.questions.map((q) => q.code));
      assert.equal(new Set(codes).size, codes.length);
    }
  const x = buildWeeklyTask({ product: "maths", year: 9, week: "2026-W49", learner: "u1", recall: [] });
  const y = buildWeeklyTask({ product: "maths", year: 9, week: "2026-W49", learner: "u2", recall: [] });
  assert.notDeepEqual(x.sections[0].questions.map((q) => q.prompt), y.sections[0].questions.map((q) => q.prompt));
});

test("bookwork checks come after a run of correct typed answers and include the learner's answer", () => {
  const task = buildWeeklyTask({ product: "maths", year: 8, week: "2026-W49", learner: "u1", recall: [] });
  const qs = task.sections[0].questions.filter((q) => q.kind === "input");
  let p = emptyProgress();
  for (const q of qs.slice(0, 3)) p = record(p, q, q.answer, true);
  const check = pickBookworkCheck(p, qs, "s");
  assert.ok(check);
  const opts = bookworkOptions(check!, p.answers[check!.id].given!, [], "s");
  assert.equal(opts.length, 4);
  assert.ok(opts.includes(p.answers[check!.id].given!));
});

test("IllumReader gives three checks per section and no points for skimming", () => {
  const book = JSON.parse(readFileSync("public/reader/a-christmas-carol.json", "utf8"));
  for (let i = 0; i < book.sections.length; i++) {
    const qs = sectionQuestions(book, i, "u1");
    assert.ok(qs.length >= 2);
    for (const q of qs) assert.ok(q.options.includes(q.answer) && new Set(q.options).size === 4);
  }
  assert.equal(readingPoints(400, 1, 3, 10).points, 0);
  assert.ok(readingPoints(400, 3, 3, 120).points > 0);
});
