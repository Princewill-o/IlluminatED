import { rng } from "@/lib/tasks/rng";

export type ReaderSection = { chapter: string; chapterIndex: number; part: number; paragraphs: string[]; words: number };
export type ReaderBook = { slug: string; title: string; author: string; source: string; sections: ReaderSection[] };
export type ReaderQuestion = { id: string; prompt: string; quote?: string; options: string[]; answer: string };

const STOP = new Set("about above after again against because before being below between could didn't doesn't during every having himself herself itself myself other ourselves should their theirs themselves there these thing those through under until where which while would yourself shall upon though without within never always again little great still young first".split(" "),
);

export function sentences(section: ReaderSection): string[] {
  return section.paragraphs
    .join(" ")
    .split(/(?<=[.!?][’'"”]?)\s+(?=[A-Z‘“"'])/)
    .map((s) => s.trim())
    .filter((s) => {
      const n = s.split(/\s+/).length;
      return n >= 8 && n <= 34 && !/^[‘“"']/.test(s);
    });
}

const words = (s: string) => s.match(/\b[a-z][a-z’'-]{4,}\b/g)?.filter((w) => !STOP.has(w) && !/[’'-]/.test(w)) ?? [];

function cloze(section: ReaderSection, r: ReturnType<typeof rng>, avoid: Set<string>, id: string): ReaderQuestion | null {
  const pool = r.shuffle(sentences(section)).filter((s) => !avoid.has(s));
  const sectionWords = [...new Set(words(section.paragraphs.join(" ")))];
  for (const s of pool) {
    const candidates = r.shuffle(words(s)).filter((w) => w.length >= 5);
    for (const w of candidates) {
      const distract = r.shuffle(sectionWords.filter((x) => x !== w && Math.abs(x.length - w.length) <= 3 && !s.toLowerCase().includes(x))).slice(0, 3);
      if (distract.length < 3) continue;
      avoid.add(s);
      const blanked = s.replace(new RegExp(`\\b${w}\\b`), "_____");
      if (blanked === s) continue;
      return { id, prompt: "Which word completes this line from the section you just read?", quote: blanked, options: r.shuffle([w, ...distract]), answer: w };
    }
  }
  return null;
}

const clip = (s: string, n = 22) => {
  const w = s.split(/\s+/);
  return w.length <= n ? s : `${w.slice(0, n).join(" ")}…`;
};

/**
 * Three quick checks after each section, in the spirit of Sparx Reader: they are
 * easy if you read the section properly and hard to guess if you skimmed.
 */
export function sectionQuestions(book: ReaderBook, index: number, learner: string): ReaderQuestion[] {
  const section = book.sections[index];
  const r = rng(`${learner}:${book.slug}:${index}`);
  const used = new Set<string>();
  const out: ReaderQuestion[] = [];
  const first = cloze(section, r, used, "q1");
  if (first) out.push(first);
  // Which line appeared in this section? Distractors come from other parts of the book.
  const mine = r.shuffle(sentences(section)).find((s) => !used.has(s));
  const elsewhere = r
    .shuffle(book.sections.filter((_, i) => Math.abs(i - index) > 2))
    .slice(0, 6)
    .map((s) => r.pick(sentences(s).length ? sentences(s) : [""]))
    .filter(Boolean)
    .slice(0, 3);
  if (mine && elsewhere.length === 3) {
    used.add(mine);
    out.push({ id: "q2", prompt: "Which of these lines was in the section you just read?", options: r.shuffle([clip(mine), ...elsewhere.map((s) => clip(s))]), answer: clip(mine) });
  }
  const second = cloze(section, r, used, "q3");
  if (second) out.push(second);
  return out;
}

/** Reading points: words read, scaled by how many checks were right. Too-fast reading earns nothing. */
export function readingPoints(wordsRead: number, correct: number, total: number, seconds: number) {
  const tooFast = seconds < wordsRead / 6.5; // faster than about 390 words a minute
  if (total === 0) return { points: Math.round(wordsRead / 10), tooFast, pass: true };
  const pass = correct >= Math.max(1, total - 1) && !(tooFast && correct < total);
  return { points: pass ? Math.round((wordsRead / 10) * (correct / total)) : 0, tooFast, pass };
}
