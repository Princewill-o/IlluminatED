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

import { lessonCards } from "../public/tiggy-study/import.mjs";
const doc = { name: "Lecture.pdf", id: "test", pages: ["intro", "main"] };
const lesson = {
  page: 2,
  topic: "Compounding",
  lesson: "Definition",
  q: "Question",
  a: "Answer",
  apply: "Exercise",
  solution: "Solution",
  exam: "Timed problem",
  rubric: "Guidance",
  correct: true,
};
test("AI cards cite their source and always start unmarked", () => {
  const [card] = lessonCards(
    "```json\n" + JSON.stringify([lesson]) + "\n```",
    doc,
  );
  assert.equal(card.source, "Lecture.pdf · 2");
  assert.equal(card.id, doc.id);
  assert.equal(card.tries, 0);
  assert.equal(card.correct, false);
});
test("reject invalid AI replies without saving partial lessons", () => {
  for (const text of [
    "bad JSON",
    "[]",
    JSON.stringify([lesson, { ...lesson, page: 3 }]),
    JSON.stringify([{ ...lesson, rubric: "" }]),
  ]) {
    assert.throws(() => lessonCards(text, doc), /lesson/i);
  }
});

import { readFileSync } from "node:fs";
test("all Tiggy actions have three-second 50 fps loops and matching stills", () => {
  for (const name of [
    "read",
    "wave",
    "graduate",
    "celebrate",
    "time",
    "search",
    "think",
    "feeding",
  ]) {
    const path = new URL(
      "../public/tiggy-study/" + name + ".webp",
      import.meta.url,
    );
    const webp = readFileSync(path);
    const still = readFileSync(new URL(name + ".png", path));
    const delays = [];
    for (let i = 12; i + 8 <= webp.length;) {
      const size = webp.readUInt32LE(i + 4);
      if (webp.toString("ascii", i, i + 4) === "ANMF")
        delays.push(webp.readUIntLE(i + 20, 3));
      i += 8 + size + (size % 2);
    }
    assert.equal(delays.length, 150, name);
    assert.ok(
      delays.every((ms) => ms === 20),
      name,
    );
    assert.equal(still.readUInt32BE(20), 132, name);
  }
});

test("uploads produce complete, source-linked practice from short definitions", () => {
  const cards = recall(["", "CPU: Central processing unit\nRAM is volatile memory.\nRAM is volatile memory."], "Lecture");
  assert.equal(cards.length, 2);
  assert.equal(cards[0].topic, "CPU");
  assert.equal(cards[0].a, "Central processing unit");
  for (const c of cards) {
    assert.equal(c.source, "Lecture · 2");
    for (const k of ["lesson","q","a","apply","solution","exam","rubric"]) assert.ok(c[k]);
    assert.ok(c.lesson.includes(c.a));
    assert.ok(!c.q.includes(c.a));
  }
});

test("questions and headings are not presented as factual answers", () => {
  assert.deepEqual(recall(["Week 1\nWhat is volatile memory?"], "Exam"), []);
  assert.deepEqual(recall(["   "], "Blank"), []);
});

test("practice samples across the file before filling the limit", () => {
  const cards = recall([Array.from({ length: 120 }, (_, i) => "Term " + i + ": Example number " + i).join("\n"), "Cache stores recently used data."], "Slides");
  assert.equal(cards.length, 100);
  assert.ok(cards.some(c => c.source === "Slides · 2"));
});

import { paperPractice } from "../public/tiggy-study/import.mjs";
test("past papers use matching lecture evidence and retain both source IDs", () => {
  const lecture = recall(["Cache stores recently used data."], "Slides");
  const cards = paperPractice({id:"p", name:"Exam",pages:["What is cache used for?\nDescribe network protocols."]}, [{...lecture[0],id:"l",topic:"Cache"}]);
  assert.equal(cards.length,1);
  assert.equal(cards[0].lectureId,"l");
  assert.equal(cards[0].exam,"What is cache used for?");
  assert.equal(cards[0].id,"p");
});
