import type { Task } from "../live/types";

/**
 * Career pathways ("big course jobs"): multi-week programmes that teach a
 * role's core skills. Each weekly module has an original lesson, marked
 * practice, free external study and a project. The certificate needs every
 * module, the role's live simulation and a minimum time enrolled, all checked
 * by the server.
 */

/** A free external course or resource, checked by IlluminatED on `checked`. */
export type Resource = {
  title: string;
  provider: string;
  url: string;
  /** Published study time, if the provider states one. */
  time: string;
  cost: string;
  /** Which part to do this week, and why. */
  use: string;
  checked: string;
};

export type LessonBlock =
  | { kind: "text"; heading?: string; paragraphs: string[] }
  | { kind: "points"; heading: string; points: string[] }
  | { kind: "example"; heading: string; paragraphs: string[] }
  | { kind: "table"; heading: string; columns: string[]; rows: string[][] }
  | { kind: "code"; heading: string; language: string; lines: string[] };

export type Project = {
  title: string;
  brief: string[];
  /** Automatic checks before submission. Same portable pattern rules as live tasks. */
  minWords: number;
  checks: { label: string; pattern: string; hint: string }[];
  /** What a teacher or mentor looks for when reviewing it. */
  rubric: string[];
  /** Ask for a link to work hosted elsewhere (e.g. a spreadsheet or GitHub repo). */
  evidenceLink?: string;
};

export type PathwayModule = {
  id: string;
  week: number;
  title: string;
  /** Realistic total for the week: lesson, practice, external study and project. */
  hours: number;
  outcomes: string[];
  lesson: LessonBlock[];
  /** Marked practice. Replies come from the coach (person id "coach"). */
  practice: Task[];
  resources: Resource[];
  project: Project;
};

export type Pathway = {
  id: string;
  /** The simulation (role contract) whose live version is the capstone. */
  role: string;
  title: string;
  level: string;
  summary: string;
  forWho: string;
  weeks: number;
  hoursPerWeek: string;
  /** Minimum days from enrolment to certificate, enforced by the server. */
  minDays: number;
  outcomes: string[];
  modules: PathwayModule[];
  /** Honest note on what this certificate is and is not. */
  certificateNote: string;
  /** Where to go next: qualifications, apprenticeships, longer courses. */
  nextSteps: string[];
  version: number;
};

/** Minimum hours between finishing one module and the next, enforced by the server. */
export const MODULE_GAP_HOURS = 20;
