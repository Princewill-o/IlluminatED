
import { rng } from "./rng";
import type { TaskQuestion, WeeklyTask } from "./types";

import { markAnswer, normalise } from "@/lib/question-marking";

export type AnswerState = {
  status: "correct" | "wrong";
  tries: number;
  xp: number;
  /** How many fresh variants the learner has been given after wrong answers. */
  variant: number;
  given?: string;
  /** Set when a bookwork check on this question is outstanding or failed. */
  bookwork?: "failed";
};
export type TaskProgress = {
  answers: Record<string, AnswerState>;
  xp: number;
  checks: { passed: number; failed: number };
  sinceCheck: number;
  updatedAt: number;
};

export const emptyProgress = (): TaskProgress => ({ answers: {}, xp: 0, checks: { passed: 0, failed: 0 }, sinceCheck: 0, updatedAt: 0 });

export const XP_FIRST_TIME = 10;
export const XP_LATER = 5;

/** Mark a learner's answer. Typed answers accept equivalent numbers and ignore case and spacing. */
export function isCorrect(q: TaskQuestion, given: string): boolean {
  if (q.kind === "choice") return given === q.answer;
  const candidates = [q.answer, ...(q.accept ?? [])];
  if (q.exact) return candidates.some((c) => normalise(given) === normalise(c));
  return candidates.some((c) => markAnswer(given, c) || (normalise(given).length > 0 && normalise(given).replace(/[.'’"“”]/g, "") === normalise(c).replace(/[.'’"“”]/g, "")));
}

export function record(progress: TaskProgress, q: TaskQuestion, given: string, correct: boolean): TaskProgress {
  const prev = progress.answers[q.id];
  const tries = (prev?.tries ?? 0) + 1;
  const xp = correct ? (tries === 1 && !prev?.bookwork ? XP_FIRST_TIME : XP_LATER) : 0;
  return {
    ...progress,
    xp: progress.xp + xp,
    sinceCheck: correct && q.kind === "input" ? progress.sinceCheck + 1 : progress.sinceCheck,
    answers: { ...progress.answers, [q.id]: { status: correct ? "correct" : "wrong", tries, xp: (prev?.xp ?? 0) + xp, variant: prev?.variant ?? 0, given } },
    updatedAt: Date.now(),
  };
}

export function nextVariant(progress: TaskProgress, id: string): TaskProgress {
  const prev = progress.answers[id];
  return { ...progress, answers: { ...progress.answers, [id]: { status: "wrong", tries: prev?.tries ?? 1, xp: prev?.xp ?? 0, variant: (prev?.variant ?? 0) + 1 } }, updatedAt: Date.now() };
}

/** Sparx-style bookwork check: after a few correct typed answers, ask for an earlier answer by its code. */
export function pickBookworkCheck(progress: TaskProgress, questions: TaskQuestion[], seed: string): TaskQuestion | null {
  if (progress.sinceCheck < 3) return null;
  const done = questions.filter((q) => q.kind === "input" && progress.answers[q.id]?.status === "correct" && progress.answers[q.id]?.given);
  if (done.length < 2) return null;
  return rng(`${seed}:${progress.checks.passed + progress.checks.failed}`).pick(done);
}

/** Four answer choices for a bookwork check: the learner's real answer and three near misses. */
export function bookworkOptions(q: TaskQuestion, given: string, others: string[], seed: string): string[] {
  const r = rng(`${seed}:${q.id}`);
  const out = new Set<string>([given]);
  const n = Number(given.replace(/[£,\s]/g, ""));
  if (Number.isFinite(n) && given.trim() !== "") {
    const fmtN = (x: number) => String(Number(x.toFixed(4)));
    for (const x of r.shuffle([n * 10, n / 10, n + 1, n - 1, -n, n + 2, n * 2, n + 0.5])) {
      if (out.size >= 4) break;
      if (x !== n) out.add(fmtN(x));
    }
  }
  for (const o of r.shuffle(others)) {
    if (out.size >= 4) break;
    if (o && normalise(o) !== normalise(given)) out.add(o);
  }
  return r.shuffle([...out]);
}

export function passBookwork(progress: TaskProgress): TaskProgress {
  return { ...progress, sinceCheck: 0, checks: { ...progress.checks, passed: progress.checks.passed + 1 }, updatedAt: Date.now() };
}
/** A failed check means the learner redoes that question, as in Sparx. */
export function failBookwork(progress: TaskProgress, id: string): TaskProgress {
  const prev = progress.answers[id];
  return {
    ...progress,
    sinceCheck: 0,
    checks: { ...progress.checks, failed: progress.checks.failed + 1 },
    answers: { ...progress.answers, [id]: { status: "wrong", tries: prev?.tries ?? 1, xp: prev?.xp ?? 0, variant: (prev?.variant ?? 0) + 1, bookwork: "failed" } },
    updatedAt: Date.now(),
  };
}

export function sectionStats(task: WeeklyTask, progress: TaskProgress) {
  return task.sections.map((s) => {
    const done = s.questions.filter((q) => progress.answers[q.id]?.status === "correct").length;
    return { id: s.id, done, total: s.questions.length, pct: s.questions.length ? Math.round((done / s.questions.length) * 100) : 0 };
  });
}
