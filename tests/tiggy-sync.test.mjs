import test from "node:test";
import assert from "node:assert/strict";
import { syncCourses } from "../public/tiggy-study/sync.mjs";
import { gradeRows } from "../src/lib/tiggy-portals.mjs";

test("published scores preserve zero, scale and unknown weights", () => {
  assert.deepEqual(
    gradeRows("canvas", [
      {
        assignment_id: 2,
        score: 0,
        assignment: { name: "Quiz", points_possible: 15 },
      },
      { score: null },
    ]),
    [{ name: "Quiz", score: "0 / 15" }],
  );
  assert.deepEqual(
    gradeRows("moodle", {
      usergrades: [
        {
          gradeitems: [
            { itemname: "Lab", graderaw: 7, grademax: 10 },
            { hidden: true, graderaw: 99 },
          ],
        },
      ],
    }),
    [{ name: "Lab", score: "7 / 10" }],
  );
  assert.deepEqual(
    gradeRows("brightspace", [
      { GradeObjectName: "Test", PointsNumerator: 5, PointsDenominator: 7 },
    ]),
    [{ name: "Test", score: "5 / 7" }],
  );
  assert.deepEqual(
    gradeRows("blackboard", { results: [{ columnId: "_1", score: 81 }] }),
    [{ name: "Assessment _1", score: "81" }],
  );
});

test("sync pages through modules and folders, skips duplicates, preserves progress and partial imports", async () => {
  let modules = [],
    reads = 0,
    version = "one";
  const run = () =>
    syncCourses({
      provider: "uni",
      modules,
      save: (m) => {
        modules = m;
      },
      progress: () => {},
      signal: new AbortController().signal,
      list: async ({ course, folder, page }) =>
        !course
          ? {
              items: [{ id: page, name: "Module " + page }],
              next: page === 1 ? "next" : null,
            }
          : course === 2
            ? { items: [] }
            : !folder
              ? { items: [{ kind: "folder", id: 6 }] }
              : {
                  items: [
                    { key: "1", name: "Lecture.pdf", version },
                    { name: "Broken.pdf", key: "2" },
                  ],
                },
      grades: async (course) => {
        if (course === 2) throw Error();
        return [{ name: "Essay", score: "56" }];
      },
      read: async (f) => {
        if (f.key === "2") throw Error();
        reads++;
        return ["A cache is a small area of fast memory."];
      },
    });
  const result = await run();
  assert.equal(result.failed, 1);
  assert.equal(result.gradeErrors, 1);
  assert.equal(modules.length, 2);
  assert.equal(modules[0].docs.length, 1);
  modules[0].cards[0].tries = 2;
  modules[0].marks.push({ name: "Exam", weight: 50, score: 55 });
  await run();
  assert.equal(reads, 1);
  assert.equal(modules[0].cards[0].tries, 2);
  assert.equal(modules[0].marks.length, 1);
  version = "two";
  await run();
  assert.equal(reads, 2);
  assert.equal(modules[0].docs.length, 1);
});
