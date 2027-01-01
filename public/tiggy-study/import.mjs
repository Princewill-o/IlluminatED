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
        pages.push(content.items.map((i) => i.str).join(" "));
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
        return [...xml.getElementsByTagNameNS("*", "t")]
          .map((t) => t.textContent)
          .join(" ");
      });
  }
  if (!/\.(txt|md)$/i.test(file.name))
    throw Error("Use PDF, PPTX, DOCX, TXT or Markdown.");
  return [await file.text()];
}
export function recall(pages, name) {
  return pages
    .flatMap((text, i) =>
      text.split(/(?<=[.!?])\s+|\n+/).flatMap((sentence) => {
        const words = sentence.match(/[A-Za-z]{5,}/g);
        if (!words || sentence.length < 25) return [];
        const answer = words.sort((a, b) => b.length - a.length)[0];
        return [
          {
            topic: answer,
            lesson: sentence,
            q: sentence.replaceAll(answer, "____"),
            a: answer,
            source: name + " · " + (i + 1),
            tries: 0,
          },
        ];
      }),
    )
    .slice(0, 100);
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
