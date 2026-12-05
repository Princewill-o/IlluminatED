import type { LiveAnswer, LiveAnswers, LiveScenario, Task } from "./types";

export const wordCount = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);

export type TaskResult = { ok: boolean; missing?: { label: string; hint: string }[]; words?: number };

/** Marks one attempt. Selections are order-free; rankings are not. */
export function markTask(task: Task, value: LiveAnswer | undefined): TaskResult {
  switch (task.kind) {
    case "choice":
      return { ok: value === task.answer };
    case "select": {
      const picked = Array.isArray(value) ? [...new Set(value)].sort() : [];
      return { ok: picked.join("|") === [...task.answer].sort().join("|") };
    }
    case "rank":
      return { ok: Array.isArray(value) && value.join("|") === task.answer.join("|") };
    case "number": {
      const n = typeof value === "number" ? value : Number(value);
      return { ok: Number.isFinite(n) && Math.abs(n - task.answer) <= task.tolerance + 1e-9 };
    }
    case "written": {
      const text = typeof value === "string" ? value : "";
      const words = wordCount(text);
      const missing = task.checks.filter(c => !new RegExp(c.pattern, "i").test(text)).map(({ label, hint }) => ({ label, hint }));
      if (words < task.minWords) missing.unshift({ label: `At least ${task.minWords} words`, hint: `You have ${words}. Add detail a colleague would need.` });
      return { ok: missing.length === 0 && text.length <= 4000, missing, words };
    }
  }
}

export const allTasks = (scenario: LiveScenario) => scenario.stages.flatMap(s => s.tasks);
export const scenarioMinutes = (scenario: LiveScenario) => scenario.stages.reduce((n, s) => n + s.minutes, 0);

/** Normalises what a browser sent: selections sorted, numbers as numbers, text trimmed. */
export function normaliseAnswers(scenario: LiveScenario, raw: unknown): LiveAnswers {
  const input = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const out: LiveAnswers = {};
  for (const task of allTasks(scenario)) {
    const v = input[task.id];
    if (task.kind === "choice" && typeof v === "string") out[task.id] = v.slice(0, 40);
    else if (task.kind === "select" && Array.isArray(v)) out[task.id] = [...new Set(v.filter((x): x is string => typeof x === "string").map(x => x.slice(0, 40)))].sort().slice(0, 30);
    else if (task.kind === "rank" && Array.isArray(v)) out[task.id] = v.filter((x): x is string => typeof x === "string").map(x => x.slice(0, 40)).slice(0, 30);
    else if (task.kind === "number" && (typeof v === "number" || typeof v === "string") && Number.isFinite(Number(v))) out[task.id] = Number(v);
    else if (task.kind === "written" && typeof v === "string") out[task.id] = v.trim().slice(0, 4000);
  }
  return out;
}

/** True when every task in the scenario is right. Used before saving a certificate. */
export function markScenario(scenario: LiveScenario, answers: LiveAnswers) {
  const results = allTasks(scenario).map(task => ({ task, result: markTask(task, answers[task.id]) }));
  return { complete: results.every(r => r.result.ok), results };
}

/** The key the database checks, generated from the scenario so the two never drift. */
export function scenarioKey(scenario: LiveScenario) {
  const exact: Record<string, string | string[]> = {};
  const numbers: Record<string, { answer: number; tolerance: number }> = {};
  const written: Record<string, { min_words: number; patterns: string[] }> = {};
  for (const t of allTasks(scenario)) {
    if (t.kind === "choice") exact[t.id] = t.answer;
    else if (t.kind === "select") exact[t.id] = [...t.answer].sort();
    else if (t.kind === "rank") exact[t.id] = t.answer;
    else if (t.kind === "number") numbers[t.id] = { answer: t.answer, tolerance: t.tolerance };
    else written[t.id] = { min_words: t.minWords, patterns: t.checks.map(c => c.pattern) };
  }
  return { version: scenario.version, exact, numbers, written, deliverable: allTasks(scenario).filter(t => t.kind === "written").at(-1)?.id ?? null };
}
