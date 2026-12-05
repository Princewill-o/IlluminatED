/**
 * Live workplace simulations: a simulated working day for one role, with
 * colleagues' messages, real work material, decisions that get in-character
 * replies, and a written deliverable. Marking is shared by the browser (for
 * feedback) and the server (for certificates); the database holds its own key.
 */

export type Person = { id: string; name: string; role: string; colour: string };

export type Message = { from: string; text: string };

export type Artefact =
  | { id: string; kind: "table"; title: string; columns: string[]; rows: { id: string; cells: string[] }[]; note?: string }
  | { id: string; kind: "code"; title: string; language: string; lines: string[] }
  | { id: string; kind: "document"; title: string; lines: string[] }
  | { id: string; kind: "chart-options"; title: string; options: { id: string; label: string; description: string }[] };

/** In-character reply after an attempt. `by` is a Person id. */
export type Reply = { by: string; text: string };

type TaskBase = {
  id: string;
  /** What the learner is asked to do, in the voice of the workplace. */
  prompt: string;
  /** Skill this task evidences, used for the end-of-day feedback. */
  skill: string;
  /** Reply when the attempt is right. */
  correct: Reply;
  /** Generic reply when wrong (choice options can override). */
  retry: Reply;
};

export type Task =
  | (TaskBase & { kind: "choice"; options: { id: string; label: string; reply?: Reply }[]; answer: string })
  /** Pick every item that applies, from an artefact's rows/lines or listed items. */
  | (TaskBase & { kind: "select"; source: { artefact: string } | { items: { id: string; label: string }[] }; answer: string[] })
  /** Put items in order (first = do first). */
  | (TaskBase & { kind: "rank"; items: { id: string; label: string; detail?: string }[]; answer: string[] })
  | (TaskBase & { kind: "number"; unit?: string; answer: number; tolerance: number; hint: string })
  | (TaskBase & {
      kind: "written";
      minWords: number;
      /** Each check is a case-insensitive pattern written to behave the same in JavaScript and PostgreSQL (no \b, no lookarounds). */
      checks: { label: string; pattern: string; hint: string }[];
      model: string;
    });

export type Stage = {
  id: string;
  title: string;
  /** Simulated time of day the stage starts, e.g. "09:15". */
  clock: string;
  /** Realistic time for a learner to complete this stage. */
  minutes: number;
  /** How long this part of the work takes in the real job, and why. */
  realWorld: string;
  messages: Message[];
  artefacts: Artefact[];
  tasks: Task[];
};

export type LiveScenario = {
  role: string;
  version: number;
  setting: string;
  /** One line shown before starting. */
  premise: string;
  people: Person[];
  stages: Stage[];
  /** What the real job looks like beyond this day. */
  realJob: string;
  /** Shown at the end with the model answers. */
  debrief: string;
};

export type LiveAnswer = string | string[] | number;
export type LiveAnswers = Record<string, LiveAnswer>;
