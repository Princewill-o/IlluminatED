// Build IllumReader sections from public-domain Project Gutenberg texts.
// Usage: node scripts/build-reader-texts.mjs <dir-with-pgNN.txt-files>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2];
const BOOKS = [
  { id: 46, slug: "a-christmas-carol", title: "A Christmas Carol", author: "Charles Dickens", year: 1843, colour: "#b3263b", heading: /^STAVE [IV]+:\s+(.*)$/ , label: (m, i) => `Stave ${i + 1}: ${title(m[1])}` },
  { id: 43, slug: "jekyll-and-hyde", title: "Strange Case of Dr Jekyll and Mr Hyde", author: "Robert Louis Stevenson", year: 1886, colour: "#2f3d4f", heading: /^(STORY OF THE DOOR|SEARCH FOR MR\. HYDE|DR\. JEKYLL WAS QUITE AT EASE|THE CAREW MURDER CASE|INCIDENT OF THE LETTER|INCIDENT OF DR\. LANYON|INCIDENT AT THE WINDOW|THE LAST NIGHT|DR\. LANYON’S NARRATIVE|HENRY JEKYLL’S FULL STATEMENT OF THE CASE)$/, label: (m) => title(m[1]) },
  { id: 2097, slug: "the-sign-of-the-four", title: "The Sign of the Four", author: "Arthur Conan Doyle", year: 1890, colour: "#7a4b1e", heading: /^Chapter ([IVX]+)$/, label: (m) => `Chapter ${m[1]}` },
  { id: 84, slug: "frankenstein", title: "Frankenstein", author: "Mary Shelley", year: 1818, colour: "#3d5a3a", heading: /^(Letter \d+|Chapter \d+)$/, label: (m) => m[1] },
];
function title(s) {
  const small = new Set(["of", "the", "for", "at", "a", "to", "in", "and"]);
  return s.toLowerCase().split(" ").map((w, i) => (i > 0 && small.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
}

const index = [];
for (const b of BOOKS) {
  let text = readFileSync(join(dir, `${b.id}.txt`), "utf8").replace(/\r/g, "");
  text = text.split(/\*\*\* START OF.*\*\*\*/)[1].split(/\*\*\* END OF/)[0];
  const lines = text.split("\n");
  const chapters = [];
  let cur = null;
  for (const line of lines) {
    const m = line.trim().match(b.heading);
    if (m && !(b.id === 43 && line.trim() === "HASTIE LANYON.")) {
      cur = { title: b.label(m, chapters.length), paras: [], buf: [] };
      chapters.push(cur);
      continue;
    }
    if (!cur) continue;
    if (line.trim() === "") { if (cur.buf.length) { cur.paras.push(cur.buf.join(" ").replace(/\s+/g, " ").replace(/_/g, "").replace(/--/g, "—").trim()); cur.buf = []; } }
    else cur.buf.push(line.trim());
  }
  for (const c of chapters) if (c.buf.length) c.paras.push(c.buf.join(" ").trim());
  // Drop contents-page duplicates (headings with almost no text) and trailing apparatus.
  const real = chapters.filter((c) => c.paras.join(" ").split(/\s+/).length > 150);
  const sections = [];
  real.forEach((c, ci) => {
    let bucket = [], words = 0, part = 1;
    const flush = () => { if (!bucket.length) return; sections.push({ chapter: c.title, chapterIndex: ci, part: part++, paragraphs: bucket, words }); bucket = []; words = 0; };
    for (const p of c.paras.filter((p) => !/^(\*|END OF|THE END|Footnote)/i.test(p) && !/^\[Illustration/.test(p))) {
      const w = p.split(/\s+/).length;
      if (words + w > 520 && words > 220) flush();
      bucket.push(p); words += w;
    }
    flush();
  });
  writeFileSync(join("public/reader", `${b.slug}.json`), JSON.stringify({ slug: b.slug, title: b.title, author: b.author, source: `https://www.gutenberg.org/ebooks/${b.id}`, sections }));
  index.push({ slug: b.slug, title: b.title, author: b.author, year: b.year, colour: b.colour, chapters: real.length, sections: sections.length, words: sections.reduce((a, s) => a + s.words, 0) });
  console.log(b.slug, real.length, "chapters", sections.length, "sections", real.map((c) => c.title).slice(0, 4).join(" | "));
}
writeFileSync("src/lib/reader/books.json", JSON.stringify(index, null, 2));
