export async function extract(file) {
  if (file.size > 12e6) throw Error("Choose a file under 12 MB.");
  if (/\.pdf$/i.test(file.name)) {
    const pdf = await import("./vendor/pdf.mjs");
    pdf.GlobalWorkerOptions.workerSrc = new URL(
      "./vendor/worker.mjs",
      import.meta.url,
    ).href;
    const doc = await pdf.getDocument({
      data: await file.arrayBuffer(),
      isEvalSupported: false,
    }).promise;
    try {
      const pages = [];
      if (doc.numPages > 200)
        throw Error("Split this file into fewer than 200 pages.");
      for (let n = 1; n <= doc.numPages; n++) {
        const content = await (await doc.getPage(n)).getTextContent();
        pages.push(
          content.items
            .map((i) => (i.str || "") + (i.hasEOL ? "\n" : ""))
            .join(" "),
        );
      }
      return pages;
    } finally {
      await doc.destroy();
    }
  }
  if (/\.(pptx|docx)$/i.test(file.name)) {
    let size = 0;
    const entries = fflate.unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: (f) => {
        if (!/^(ppt\/slides\/slide\d+|word\/document)\.xml$/.test(f.name))
          return false;
        if ((size += f.originalSize) > 20e6)
          throw Error("This presentation is too large.");
        return true;
      },
    });
    return Object.keys(entries)
      .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
      .map((k) => {
        const xml = new DOMParser().parseFromString(
          fflate.strFromU8(entries[k]),
          "application/xml",
        );
        const paragraphs = [...xml.getElementsByTagNameNS("*", "p")];
        return (paragraphs.length ? paragraphs : [xml])
          .map((p) =>
            [...p.getElementsByTagNameNS("*", "t")]
              .map((t) => t.textContent)
              .join(""),
          )
          .join("\n");
      });
  }
  if (!/\.(txt|md)$/i.test(file.name))
    throw Error("Use PDF, PPTX, DOCX, TXT or Markdown.");
  return [await file.text()];
}
const terms = (line) => line.match(/[\p{L}][\p{L}\d-]{2,}/gu) || [];
const common = new Set(
  "and are the that with from this these those when what which where how can used for into their between will have has may through more also there some does explain describe state give example question marks".split(
    " ",
  ),
);
const keywords = (text) => [
  ...new Set(terms(text.toLowerCase()).filter((w) => !common.has(w))),
];

function fragments(text) {
  return text
    .split(/(?<=[.!?])\s+|[\n•▪]+/u)
    .map((s) =>
      s
        .replace(/^\s*(?:[-*#]+|\d+[.)])\s+/, "")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter((s) => s.length >= 6 && s.length <= 600);
}

export function recall(pages, name) {
  const seen = new Set();
  const groups = pages.map((text, page) => {
    const group = [];
    for (const line of fragments(text)) {
      if (group.length >= 100) break;
      const key = line.toLowerCase();
      if (
        seen.has(key) ||
        /\?$|^(?:explain|describe|discuss|calculate|compare|define|outline|question|page|slide|week)\b/i.test(
          line,
        )
      )
        continue;
      const def = line.match(
        /^(.{1,65}?)(?:\s*[:=]\s+|\s+(?:[–—-]|is|are|means|refers to|stands for)\s+)(.{2,})$/i,
      );
      const words = keywords(line);
      if (
        !def &&
        (words.length < 2 ||
          line.length < 14 ||
          (!/[.!]$/.test(line) && line.split(" ").length < 4))
      )
        continue;
      if (!words.length) continue;
      seen.add(key);
      group.push({ line, words, def, page });
    }
    return group;
  });
  // Round-robin keeps a dense first slide from crowding out later topics.
  const selected = [];
  for (let n = 0; selected.length < 100; n++) {
    const batch = groups.map((g) => g[n]).filter(Boolean);
    if (!batch.length) break;
    selected.push(...batch.slice(0, 100 - selected.length));
  }
  const frequency = new Map();
  for (const { words } of selected)
    for (const w of words) frequency.set(w, (frequency.get(w) || 0) + 1);
  return selected.map(({ line, words, def, page }) => {
    const score = (w) =>
      Math.min(w.length, 12) * Math.log(1 + selected.length / frequency.get(w));
    const term = words.sort((a, b) => score(b) - score(a))[0];
    const word = terms(line).find((w) => w.toLowerCase() === term);
    const topic = def ? def[1] : word;
    const a = def ? def[2] : word;
    const q = def
      ? "How do your notes describe " + topic + "?"
      : "Complete the sentence: " +
        line.replace(new RegExp(word, "giu"), "____");
    const related = selected.find(
      (other) => other.line !== line && other.words.includes(term),
    );
    return {
      topic,
      lesson: line,
      q,
      a,
      apply: related
        ? "How does the first point connect to this one? " + related.line
        : "Give an example involving “" +
          topic +
          "”. Which part of the original statement does it illustrate?",
      solution: related
        ? "Explain the role of “" +
          word +
          "” in both statements. Check against: " +
          line +
          " " +
          related.line
        : "Check that your example fits this point: " + line,
      exam:
        "Explain “" +
        topic +
        "” in the context of this source. Justify your explanation with an example.",
      rubric:
        "Give one mark for accurately explaining this point: " +
        line +
        " Give a second for linking a relevant example to it.",
      source: name + " · " + (page + 1),
      tries: 0,
      correct: false,
    };
  });
}

// Use an actual question only when lecture evidence overlaps. Never treat
// an exam prompt as its own answer or claim to have an official mark scheme.
export function paperPractice(paper, lectures) {
  const candidates = lectures
    .slice(-500)
    .map((card) => ({ card, keys: new Set(keywords(card.lesson)) }));
  const cards = [];
  for (const [i, page] of paper.pages.entries()) {
    for (const prompt of fragments(page)) {
      if (
        !/\?$|^(?:explain|describe|discuss|calculate|compare|define|outline|state)\b/i.test(
          prompt,
        )
      )
        continue;
      const keys = keywords(prompt);
      let best,
        high = 0;
      for (const item of candidates) {
        const overlap = keys.filter((k) => item.keys.has(k)).length;
        if (overlap > high) {
          best = item.card;
          high = overlap;
        }
      }
      if (
        !best ||
        (high < 2 && !prompt.toLowerCase().includes(best.topic.toLowerCase()))
      )
        continue;
      cards.push({
        ...best,
        lectureId: best.id,
        id: paper.id,
        tries: 0,
        correct: false,
        due: undefined,
        source: best.source + " · " + paper.name + " · " + (i + 1),
        exam: prompt,
        rubric:
          "Related lecture point: " +
          best.lesson +
          " Check your full answer against the official mark scheme.",
      });
      if (cards.length === 25) return cards;
    }
  }
  return cards;
}

export function lessonCards(text, doc) {
  const invalid = () =>
    new Error(
      "Tiggy couldn’t build a complete lesson. Try a shorter excerpt. Your source is still saved.",
    );
  let rows;
  try {
    rows = JSON.parse(text.trim().replace(/^```(?:json)?|```$/gi, ""));
  } catch {
    throw invalid();
  }
  if (!Array.isArray(rows) || !rows.length || rows.length > 6) throw invalid();
  return rows.map((c) => {
    if (!Number.isInteger(c?.page) || !doc.pages[c.page - 1]) throw invalid();
    const card = {
      id: doc.id,
      source: doc.name + " · " + c.page,
      tries: 0,
      correct: false,
    };
    for (const k of [
      "topic",
      "lesson",
      "q",
      "a",
      "apply",
      "solution",
      "exam",
      "rubric",
    ]) {
      if (typeof c[k] !== "string" || !c[k].trim()) throw invalid();
      card[k] = c[k].trim();
    }
    return card;
  });
}
