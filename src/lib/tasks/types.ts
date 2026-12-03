import type { SubjectProduct } from "@/lib/learning/packs";

export type TaskYear = 7 | 8 | 9 | 10 | 11;

/** One question in a weekly task. Generated questions carry worked steps (the "show me how"). */
export type TaskQuestion = {
  id: string;
  /** Bookwork code, e.g. "1C". Learners write this next to their working. */
  code: string;
  topic: string;
  skill: string;
  prompt: string;
  kind: "input" | "choice";
  answer: string;
  /** Extra accepted spellings for typed answers. */
  accept?: string[];
  /** Text must match exactly (e.g. "simplest form"), not just be numerically equal. */
  exact?: boolean;
  options?: string[];
  /** Short unit or format note shown by the input, e.g. "cm²" or "to 1 d.p.". */
  unit?: string;
  hint?: string;
  steps: string[];
  /** Where the question came from, for the licence note. */
  source: "illumed" | "oak";
  /** Oak lesson the recall question came from (for the source lesson video link). */
  lessonSlug?: string;
  /** Generator key so a fresh variant can be made after a wrong answer. */
  generator?: string;
};

export type TaskSection = {
  id: "compulsory" | "boost" | "target";
  number: 1 | 2 | 3;
  title: string;
  blurb: string;
  questions: TaskQuestion[];
};

export type WeeklyTask = {
  product: SubjectProduct;
  year: TaskYear;
  week: string;
  sections: TaskSection[];
};

/** A recall item from the Oak-derived lesson bank (public.illumed_lesson_questions). */
export type RecallItem = {
  id: string;
  kind: "cloze" | "keyword";
  question: string;
  answer: string;
  explanation: string;
  lesson: string;
  unit: string;
  slug?: string;
};

export type Generated = Omit<TaskQuestion, "id" | "code" | "source" | "generator" | "lessonSlug">;
export type Generator = { key: string; topic: string; skill: string; years: TaskYear[]; make: (seed: string) => Generated };
