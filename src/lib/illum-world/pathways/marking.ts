import { MODULE_GAP_HOURS, type Pathway, type PathwayModule } from "./types";
import { markTask, normaliseAnswers, wordCount } from "../live/marking";
import type { LiveAnswers, LiveScenario, Task } from "../live/types";

/** Treats a module's practice as a one-stage scenario so the live-simulation marking can be reused. */
const asScenario = (module: PathwayModule): LiveScenario => ({
  role: module.id, version: 1, setting: "", premise: "", people: [], realJob: "", debrief: "",
  stages: [{ id: module.id, title: module.title, clock: "00:00", minutes: 0, realWorld: "", messages: [], artefacts: [], tasks: module.practice }],
});

export const normaliseModuleAnswers = (module: PathwayModule, raw: unknown) => normaliseAnswers(asScenario(module), raw);

export function markProject(module: PathwayModule, text: string) {
  const words = wordCount(text);
  const missing = module.project.checks.filter(c => !new RegExp(c.pattern, "i").test(text)).map(({ label, hint }) => ({ label, hint }));
  if (words < module.project.minWords) missing.unshift({ label: `At least ${module.project.minWords} words`, hint: `You have ${words}.` });
  return { ok: missing.length === 0 && text.length <= 12000, missing, words };
}

export function markModule(module: PathwayModule, answers: LiveAnswers, project: string) {
  const practice = module.practice.map((task: Task) => ({ task, ok: markTask(task, answers[task.id]).ok }));
  return { complete: practice.every(p => p.ok) && markProject(module, project).ok, practice, project: markProject(module, project) };
}

export const pathwayHours = (p: Pathway) => p.modules.reduce((n, m) => n + m.hours, 0);

/** The key the database checks, generated so the two never drift. */
export function pathwayKey(p: Pathway) {
  return {
    version: p.version,
    role: p.role,
    min_days: p.minDays,
    gap_hours: MODULE_GAP_HOURS,
    order: p.modules.map(m => m.id),
    hours: pathwayHours(p),
    modules: Object.fromEntries(p.modules.map(m => {
      const exact: Record<string, string | string[]> = {};
      const numbers: Record<string, { answer: number; tolerance: number }> = {};
      for (const t of m.practice) {
        if (t.kind === "choice") exact[t.id] = t.answer;
        else if (t.kind === "select") exact[t.id] = [...t.answer].sort();
        else if (t.kind === "rank") exact[t.id] = t.answer;
        else if (t.kind === "number") numbers[t.id] = { answer: t.answer, tolerance: t.tolerance };
      }
      return [m.id, { exact, numbers, project: { min_words: m.project.minWords, patterns: m.project.checks.map(c => c.pattern) } }];
    })),
  };
}
