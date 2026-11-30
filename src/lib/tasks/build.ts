import { MATHS_GENERATORS, generatorsFor } from "./maths";
import { rng } from "./rng";
import { SCIENCE_GENERATORS } from "./science";
import type { Generator, RecallItem, TaskQuestion, TaskSection, TaskYear, WeeklyTask } from "./types";

import type { SubjectProduct } from "@/lib/learning/packs";

export const ALL_GENERATORS: Generator[] = [...MATHS_GENERATORS, ...SCIENCE_GENERATORS];
const byKey = new Map(ALL_GENERATORS.map((gen) => [gen.key, gen]));
const LETTERS = "ABCDEFGHIJKLMNOP";

export function generatorPool(product: SubjectProduct, year: TaskYear) {
  if (product === "english") return [];
  return generatorsFor(year, product === "maths" ? MATHS_GENERATORS : SCIENCE_GENERATORS);
}

/** Make a generated question (or a fresh variant of one after a wrong answer). */
export function generatedQuestion(key: string, seed: string, id: string, code: string): TaskQuestion | null {
  const gen = byKey.get(key);
  if (!gen) return null;
  return { ...gen.make(seed), id, code, source: "illumed", generator: key };
}

export function recallQuestion(item: RecallItem, pool: RecallItem[], seed: string, id: string, code: string): TaskQuestion {
  if (item.kind === "keyword") {
    const r = rng(`${seed}:${item.id}`);
    const term = item.question.match(/“([^”]+)”|"([^"]+)"/);
    const word = term?.[1] ?? term?.[2] ?? "this word";
    const others = r.shuffle(pool.filter((p) => p.kind === "keyword" && p.answer !== item.answer)).slice(0, 3).map((p) => p.answer);
    while (others.length < 3) others.push(["A step that is not part of this topic.", "The opposite of the intended meaning.", "A unit used to measure time."][others.length]);
    return {
      id, code, source: "oak", lessonSlug: item.slug, topic: item.unit, skill: item.lesson, kind: "choice",
      prompt: `What does “${word}” mean?`, answer: item.answer, options: r.shuffle([item.answer, ...others]),
      hint: `Think back to the lesson “${item.lesson}”.`, steps: [`In “${item.lesson}”, “${word}” means: ${item.answer}`],
    };
  }
  return {
    id, code, source: "oak", lessonSlug: item.slug, topic: item.unit, skill: item.lesson, kind: "input",
    prompt: item.question.replace(/^Complete the statement:\s*/i, "Fill the gap: "), answer: item.answer,
    hint: `The missing word comes from the lesson “${item.lesson}”.`, steps: [item.explanation],
  };
}

type Plan = { gen: number; recall: number; stretch: boolean };
const PLANS: Record<SubjectProduct, Record<TaskSection["id"], Plan>> = {
  maths: { compulsory: { gen: 7, recall: 3, stretch: false }, boost: { gen: 6, recall: 2, stretch: false }, target: { gen: 6, recall: 0, stretch: true } },
  science: { compulsory: { gen: 4, recall: 6, stretch: false }, boost: { gen: 3, recall: 5, stretch: false }, target: { gen: 3, recall: 3, stretch: true } },
  english: { compulsory: { gen: 0, recall: 10, stretch: false }, boost: { gen: 0, recall: 8, stretch: false }, target: { gen: 0, recall: 6, stretch: true } },
};
const META: Record<TaskSection["id"], Omit<TaskSection, "questions">> = {
  compulsory: { id: "compulsory", number: 1, title: "Compulsory", blurb: "Your homework for this week. Get every question right to reach 100%." },
  boost: { id: "boost", number: 2, title: "XP Boost", blurb: "More practice on this week's skills for extra XP." },
  target: { id: "target", number: 3, title: "Target", blurb: "Stretch questions from further ahead. Great for top grades." },
};

/**
 * Build a learner's weekly task. The same learner, subject, year and week always
 * produce the same questions, so progress can be saved as answers by question id.
 */
export function buildWeeklyTask(opts: { product: SubjectProduct; year: TaskYear; week: string; learner: string; recall: RecallItem[] }): WeeklyTask {
  const { product, year, week, learner } = opts;
  const r = rng(`${learner}:${product}:${year}:${week}`);
  const current = generatorPool(product, year);
  const earlier = year > 7 ? generatorPool(product, (year - 1) as TaskYear) : [];
  const later = year < 11 ? generatorPool(product, (year + 1) as TaskYear) : current;
  // Focus on three skills this week, plus spaced retrieval from earlier years.
  const focus = r.shuffle(current).slice(0, 3);
  const recall = r.shuffle(opts.recall);
  let recallAt = 0;

  const sections = (["compulsory", "boost", "target"] as const).map((sid) => {
    const plan = PLANS[product][sid];
    const meta = META[sid];
    const slots: ({ type: "gen"; gen: Generator } | { type: "recall"; item: RecallItem })[] = [];
    for (let i = 0; i < plan.gen; i++) {
      const pool = plan.stretch ? later : i === plan.gen - 1 && earlier.length ? earlier : focus.length ? focus : current;
      const gen = plan.stretch ? r.pick(pool) : pool === focus ? focus[i % focus.length] : r.pick(pool);
      if (gen) slots.push({ type: "gen", gen });
    }
    for (let i = 0; i < plan.recall && recallAt < recall.length; i++) slots.push({ type: "recall", item: recall[recallAt++] });
    const ordered = plan.stretch ? slots : r.shuffle(slots);
    const questions = ordered.map((slot, i) => {
      const code = `${meta.number}${LETTERS[i]}`;
      const id = `${sid}-${i}`;
      return slot.type === "gen"
        ? generatedQuestion(slot.gen.key, `${learner}:${week}:${id}`, id, code)!
        : recallQuestion(slot.item, opts.recall, `${learner}:${week}`, id, code);
    });
    return { ...meta, questions };
  });
  return { product, year, week, sections: sections.filter((s) => s.questions.length) };
}

/** Independent learning: a short set on one chosen skill. */
export function skillSet(key: string, learner: string, round: number, count = 6): TaskQuestion[] {
  return Array.from({ length: count }, (_, i) => generatedQuestion(key, `${learner}:skill:${round}:${i}`, `skill-${key}-${round}-${i}`, `S${LETTERS[i]}`)).filter((q): q is TaskQuestion => Boolean(q));
}
