import test from "node:test";
import assert from "node:assert/strict";
import { assess, rank, explain } from "../public/tiggy-study/tutor.mjs";

const expected = "Cache stores frequently used data for faster access.";
test("a complete answer and a relevant paraphrase receive credit", () => {
  assert.equal(assess(expected, expected).score, 2);
  assert.equal(
    assess("It keeps common data close for quick access", expected, 0.86).score,
    2,
  );
});
test("partial, unrelated and empty submissions are distinct", () => {
  assert.equal(assess("It stores data", expected, 0.58).score, 1);
  assert.equal(assess("Trees grow tall", expected, 0.05).score, 0);
  assert.equal(assess("", expected).score, null);
});
test("high similarity cannot excuse negation, reversal or a wrong number", () => {
  assert.notEqual(
    assess(
      "Cache never stores frequently used data for faster access",
      expected,
      0.99,
    ).score,
    2,
  );
  assert.notEqual(
    assess("Heat decreases pressure", "Heat increases pressure", 0.99).score,
    2,
  );
  assert.notEqual(
    assess("It takes 60 seconds", "It takes 30 seconds", 0.99).score,
    2,
  );
});
test("short terms require a complete match", () => {
  assert.equal(assess("RAM.", "ram").score, 2);
  assert.equal(assess("ROM", "RAM", 0.9).score, 0);
});
test("teach from the relevant slide and decline missing evidence", () => {
  const cards = [
    { lesson: "Stars emit light.", source: "A · 1" },
    { lesson: expected, source: "A · 2", topic: "Cache", q: "What is cache?" },
  ];
  assert.equal(
    rank(cards, "What does cache do?", [0.02, 0.91])[0].source,
    "A · 2",
  );
  assert.deepEqual(rank(cards, "How do volcanoes form?", [0.05, 0.1]), []);
  assert.match(explain([cards[1]]), /A · 2/);
});
