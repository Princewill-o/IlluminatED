import * as ort from "./engine/ort.wasm.min.mjs";

ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL("./engine/", import.meta.url).href;
let model, vocab;
const ready = Promise.all([
  ort.InferenceSession.create(
    new URL("./engine/mini.onnx", import.meta.url).href,
    { executionProviders: ["wasm"] },
  ),
  fetch(new URL("./engine/vocab.txt", import.meta.url))
    .then((r) => r.text())
    .then(
      (s) =>
        new Map(
          s
            .trimEnd()
            .split(/\r?\n/)
            .map((w, i) => [w, i]),
        ),
    ),
]);

// Uncased WordPiece tokenization for MiniLM. Bound the sequence length for mobile CPUs.
function tokens(text) {
  const ids = [101];
  const words =
    text
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .match(/[\p{L}\d]+|[^\s]/gu) || [];
  for (const word of words) {
    let start = 0;
    const parts = [];
    while (start < word.length) {
      let end = word.length;
      while (
        end > start &&
        !vocab.has((start ? "##" : "") + word.slice(start, end))
      )
        end--;
      if (start === end) break;
      parts.push(vocab.get((start ? "##" : "") + word.slice(start, end)));
      start = end;
    }
    ids.push(...(start === word.length ? parts : [100]));
    if (ids.length >= 127) break;
  }
  return [...ids.slice(0, 127), 102];
}
const cache = new Map();
async function embed(text) {
  if (cache.has(text)) return cache.get(text);
  const ids = tokens(text.slice(0, 900));
  const tensor = (values) =>
    new ort.Tensor("int64", BigInt64Array.from(values, BigInt), [
      1,
      ids.length,
    ]);
  const input = {
    input_ids: tensor(ids),
    attention_mask: tensor(ids.map(() => 1)),
    token_type_ids: tensor(ids.map(() => 0)),
  };
  const result = await model.run(
    Object.fromEntries(model.inputNames.map((k) => [k, input[k]])),
  );
  const hidden = result.last_hidden_state;
  const pooled = new Float32Array(hidden.dims[2]);
  for (let i = 0; i < hidden.data.length; i++)
    pooled[i % pooled.length] += hidden.data[i];
  const norm = Math.hypot(...pooled) || 1;
  const vector = pooled.map((v) => v / norm);
  if (cache.size >= 256) cache.delete(cache.keys().next().value);
  cache.set(text, vector);
  return vector;
}
self.onmessage = async ({ data: { id, query, passages } }) => {
  try {
    [model, vocab] = await ready;
    const q = await embed(query),
      scores = [];
    for (const passage of passages) {
      const vector = await embed(passage);
      scores.push(vector.reduce((sum, x, i) => sum + x * q[i], 0));
    }
    self.postMessage({ id, scores });
  } catch {
    self.postMessage({ id, scores: null });
  }
};
