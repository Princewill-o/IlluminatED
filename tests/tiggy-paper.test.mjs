import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const exports = {};
const source = readFileSync("src/components/site/paper-lion.ts", "utf8");
runInNewContext(
  ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText,
  { exports, Path2D: class {} },
);
function draw(action, mouth = 0, time = 0) {
  const marks = [];
  const ctx = new Proxy(
    {},
    {
      get:
        (_, op) =>
        (...args) => {
          for (const v of args)
            if (typeof v === "number") assert.ok(Number.isFinite(v));
          marks.push([op, ...args]);
        },
    },
  );
  exports.drawLion(ctx, 300, 520, 460, action, time, mouth);
  assert.ok(
    marks.some(([op, label]) => op === "fillText" && label === "IlluminatED"),
  );
  assert.equal(
    marks.filter(([op]) => op === "save").length,
    marks.filter(([op]) => op === "restore").length,
  );
  return marks;
}
test("paper Tiggy has distinct closed, wide, open and rounded speech shapes", () => {
  const poses = [0, 1, 2, 3].map((i) => JSON.stringify(draw("talk", i)));
  assert.equal(new Set(poses).size, 4);
});
test("listening uses moving ear ripples and the upload animation reaches the bite", () => {
  const ripples = (t) => draw("listen", 0, t).filter(([op]) => op === "arc");
  assert.equal(ripples(0).length, 3);
  assert.notDeepEqual(ripples(0), ripples(0.3));
  assert.notDeepEqual(draw("feeding", 0, 0), draw("feeding", 0, 2));
});
