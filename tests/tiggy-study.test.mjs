import test from "node:test";
import assert from "node:assert/strict";
import { grade, degree, readiness, plan } from "../public/tiggy-study/core.mjs";
const m = {
  credits: 20,
  marks: [
    { weight: 40, score: 80 },
    { weight: 60, score: null },
  ],
  cards: [],
};
test("separates banked points from current average", () => {
  const g = grade(m, 70);
  assert.equal(g.current, 80);
  assert.equal(g.banked, 32);
  assert.equal(g.need.toFixed(2), "63.33");
});
test("counts zero, distinguishes complete and impossible", () => {
  assert.equal(
    grade({ ...m, marks: [{ weight: 100, score: 0 }] }, 70).need,
    null,
  );
  assert.ok(grade({ ...m, marks: [{ weight: 90, score: 0 }] }, 70).need > 100);
  assert.throws(() => grade({ ...m, marks: [{ weight: 101, score: 0 }] }, 70));
});
test("credits and year weights", () => {
  const g = degree(
    [m, { ...m, credits: 40, marks: [{ weight: 100, score: 60 }] }],
    70,
    65,
    30,
  );
  assert.equal(g.need.toFixed(2), "107.38");
});
test("unseen cards stay unknown and overdue mistakes come first", () => {
  assert.equal(readiness(m), null);
  const x = {
    cards: [
      { tries: 0 },
      { tries: 1, correct: false, due: 1 },
      { tries: 1, correct: true, due: 999 },
    ],
  };
  assert.equal(readiness(x), 100 / 3);
  assert.equal(plan(x, 2)[0], x.cards[1]);
});
import { recall } from "../public/tiggy-study/import.mjs";
test("recall keeps slide references", () => {
  const [card] = recall(
    ["", "A semaphore coordinates synchronisation between processes."],
    "OS",
  );
  assert.equal(card.source, "OS · 2");
  assert.ok(!card.q.includes(card.a));
});
