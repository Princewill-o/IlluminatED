import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { runInNewContext } from "node:vm";
const code = ts.transpileModule(
  readFileSync("src/lib/tiggy-voice.ts", "utf8"),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  },
).outputText;
function setup() {
  let rec,
    stopped = 0;
  const out = [],
    exports = {};
  const stream = {
    getTracks: () => [
      {
        stop() {
          stopped++;
        },
      },
    ],
  };
  const win = {
    SpeechRecognition: class {
      constructor() {
        rec = this;
      }
      start() {}
      abort() {
        this.onend();
      }
      stop() {
        this.onend();
      }
    },
  };
  runInNewContext(code, {
    exports,
    window: win,
    navigator: { mediaDevices: { getUserMedia: async () => stream } },
    setTimeout,
    clearTimeout,
  });
  const session = exports.listen({
    preview: () => {},
    levels: () => {},
    ready: () => {},
    done: (text, error) => out.push({ text, error }),
  });
  return {
    session,
    out,
    stopped: () => stopped,
    result(text, final) {
      rec.onresult({ results: [{ 0: { transcript: text }, isFinal: final }] });
    },
    end() {
      rec.onend();
    },
  };
}
test("only a final question is submitted once and the mic closes", async () => {
  const t = setup();
  await new Promise((r) => setImmediate(r));
  t.result("what", false);
  assert.equal(t.out.length, 0);
  t.result("what is gravity", true);
  t.end();
  t.end();
  assert.equal(t.out.length, 1);
  assert.equal(t.out[0].text, "what is gravity");
  assert.equal(t.stopped(), 1);
});
test("cancel while permission is pending releases the late stream", async () => {
  const t = setup();
  t.session.cancel();
  await new Promise((r) => setImmediate(r));
  assert.equal(t.stopped(), 1);
  assert.equal(t.out.length, 0);
});
test("interim words alone do not spend a credit", async () => {
  const t = setup();
  await new Promise((r) => setImmediate(r));
  t.result("partial", false);
  t.end();
  assert.ok(t.out[0].error);
  assert.equal(t.stopped(), 1);
});

test("speech cues follow letters and close on pauses", () => {
  const exports = {};
  runInNewContext(code, { exports });
  assert.equal(exports.mouthPose("mum", 0), 0);
  assert.equal(exports.mouthPose("oh", 0), 3);
  assert.equal(exports.mouthPose("and", 0), 2);
  assert.equal(exports.mouthPose("and", 500), 0);
  assert.equal(exports.mouthPose("...", 40), 0);
});
