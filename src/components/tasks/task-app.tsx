"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ArrowLeft, ArrowRight, BookOpen, Check, CircleHelp, Flame, Lightbulb, PlayCircle, RefreshCw, Sparkles, Target, Trophy, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { HelpVideo } from "./help-video";
import { Rich } from "./rich";
import { useTaskProgress } from "./use-task-progress";

import type { SubjectProduct } from "@/lib/learning/packs";
import { PRODUCTS } from "@/lib/learning/products";
import { generatedQuestion, skillSet } from "@/lib/tasks/build";
import { bookworkOptions, failBookwork, isCorrect, nextVariant, passBookwork, pickBookworkCheck, record, sectionStats, type TaskProgress } from "@/lib/tasks/progress";
import { weekEnds } from "@/lib/tasks/rng";
import type { TaskQuestion, TaskSection, WeeklyTask } from "@/lib/tasks/types";

type Skill = { key: string; topic: string; skill: string };
type Loaded = { task: WeeklyTask; skills: Skill[]; learner: string };
export type TaskSource = { kind: "api" } | { kind: "static"; data: Loaded };

const YEARS = [7, 8, 9, 10, 11] as const;
const SECTION_ICON = { compulsory: BookOpen, boost: Flame, target: Target } as const;

function useYear(product: SubjectProduct) {
  const [year, setYearState] = useState<number | null>(null);
  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(`illum-year:${product}`) ?? window.localStorage.getItem("illum-year"));
      setYearState(YEARS.includes(saved as (typeof YEARS)[number]) ? saved : 9);
    } catch {
      setYearState(9);
    }
  }, [product]);
  const setYear = (y: number) => {
    setYearState(y);
    try {
      window.localStorage.setItem(`illum-year:${product}`, String(y));
      window.localStorage.setItem("illum-year", String(y));
    } catch {
      /* ignore */
    }
  };
  return [year, setYear] as const;
}

/** The learner's homework area for one subject: weekly tasks, independent learning and help videos. */
export function TaskApp({ product, source = { kind: "api" }, fixedYear }: { product: SubjectProduct; source?: TaskSource; fixedYear?: number }) {
  const meta = PRODUCTS.find((p) => p.id === product)!;
  const accent = meta.colour;
  const [storedYear, setYear] = useYear(product);
  const year = fixedYear ?? storedYear;
  const [data, setData] = useState<Loaded | null>(source.kind === "static" ? source.data : null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<{ type: "home" } | { type: "section"; id: TaskSection["id"] } | { type: "question"; section: TaskSection["id"]; index: number } | { type: "skills" } | { type: "skill"; key: string; index: number; round: number }>({ type: "home" });

  useEffect(() => {
    if (source.kind === "static" || !year) return;
    let cancelled = false;
    setData(null);
    setError(null);
    fetch(`/api/tasks?product=${product}&year=${year}`, { cache: "no-store" })
      .then(async (r) => {
        const body = await r.json();
        if (!r.ok) throw new Error(body.error ?? "Your tasks could not load.");
        if (!cancelled) setData(body as Loaded);
      })
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [product, year, source.kind]);

  const task = data?.task ?? null;
  const summary = useCallback(
    (p: TaskProgress) => {
      const stats = task ? sectionStats(task, p) : [];
      const comp = stats.find((s) => s.id === "compulsory");
      return { done: stats.reduce((a, s) => a + s.done, 0), total: stats.reduce((a, s) => a + s.total, 0), complete: Boolean(comp && comp.done === comp.total) };
    },
    [task],
  );
  const { progress, update, saving } = useTaskProgress(task && year ? { product, year, week: task.week, userId: source.kind === "static" ? null : data?.learner ?? null } : null, summary);

  const stats = task ? sectionStats(task, progress) : [];
  const due = useMemo(() => weekEnds().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }), []);

  return (
    <section className="relative" style={{ ["--accent" as string]: accent }} aria-label={`${meta.name} homework`}>
      <div className="overflow-hidden rounded-[28px] border border-black/5 bg-white shadow-[0_20px_60px_-30px_rgba(20,16,60,0.35)] dark:border-white/10 dark:bg-[#15132e]">
        <header className="relative flex flex-wrap items-center gap-4 px-5 py-4 text-white sm:px-7" style={{ background: `linear-gradient(120deg, ${accent}, color-mix(in srgb, ${accent} 70%, #1b1446))` }}>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold tracking-[0.18em] text-white/75 uppercase">{meta.name} · Year {year ?? "…"}</p>
            <p className="text-xl font-bold sm:text-2xl">This week&apos;s homework</p>
            <p className="text-sm text-white/80">Due by {due}</p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2 backdrop-blur">
            <Sparkles className="size-5" aria-hidden />
            <span className="text-2xl font-bold tabular-nums">{progress.xp}</span>
            <span className="text-sm text-white/80">XP</span>
          </div>
          {!fixedYear && (
            <label className="flex items-center gap-2 text-sm font-semibold">
              <span className="sr-only sm:not-sr-only">Year</span>
              <select value={year ?? 9} onChange={(e) => { setYear(Number(e.target.value)); setView({ type: "home" }); }} className="h-10 rounded-xl border-0 bg-white/95 px-3 font-semibold text-[#1d1a4a]">
                {YEARS.map((y) => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </label>
          )}
        </header>

        <nav className="flex gap-1 border-b border-black/5 px-3 dark:border-white/10 sm:px-5" aria-label="Homework sections">
          {[["home", "Homework"], ["skills", "Independent learning"]].map(([id, label]) => {
            const active = id === "home" ? view.type === "home" || view.type === "section" || view.type === "question" : view.type === "skills" || view.type === "skill";
            return (
              <button key={id} onClick={() => setView(id === "home" ? { type: "home" } : { type: "skills" })} className={`relative px-4 py-3 text-sm font-semibold ${active ? "text-[var(--accent)]" : "text-muted-foreground hover:text-foreground"}`} aria-current={active ? "page" : undefined}>
                {label}
                {active && <motion.span layoutId={`tab-${product}`} className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-[var(--accent)]" />}
              </button>
            );
          })}
          <span className="ml-auto self-center text-xs text-muted-foreground" aria-live="polite">{saving === "saving" ? "Saving…" : saving === "saved" ? "Saved to your account" : saving === "offline" ? "Saved on this device" : ""}</span>
        </nav>

        <div className="min-h-[420px] p-4 sm:p-7">
          {error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-red-800 dark:bg-red-950/40 dark:text-red-200">{error}</p>}
          {!task && !error && <TaskSkeleton />}
          {task && (
            <AnimatePresence mode="wait">
              <motion.div key={JSON.stringify(view)} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
                {view.type === "home" && <Home task={task} stats={stats} onOpen={(id) => setView({ type: "section", id })} />}
                {view.type === "section" && (
                  <SectionGrid section={task.sections.find((s) => s.id === view.id)!} progress={progress} onBack={() => setView({ type: "home" })} onOpen={(index) => setView({ type: "question", section: view.id, index })} />
                )}
                {view.type === "question" && (
                  <QuestionRunner
                    key={`${view.section}-${view.index}`}
                    task={task}
                    sectionId={view.section}
                    index={view.index}
                    learner={data!.learner}
                    progress={progress}
                    update={update}
                    accent={accent}
                    onNavigate={(index) => setView(index === null ? { type: "section", id: view.section } : { type: "question", section: view.section, index })}
                  />
                )}
                {view.type === "skills" && <SkillList skills={data!.skills} product={product} onOpen={(key) => setView({ type: "skill", key, index: 0, round: Date.now() % 100000 })} />}
                {view.type === "skill" && (
                  <SkillRunner key={`${view.key}-${view.round}`} skillKey={view.key} round={view.round} learner={data!.learner} accent={accent} progress={progress} update={update} onBack={() => setView({ type: "skills" })} onMore={() => setView({ type: "skill", key: view.key, index: 0, round: view.round + 1 })} />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </section>
  );
}

function TaskSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-3" aria-busy="true" aria-label="Loading your tasks">
      {[0, 1, 2].map((i) => <div key={i} className="h-48 animate-pulse rounded-3xl bg-black/5 dark:bg-white/10" />)}
    </div>
  );
}

function Ring({ pct, size = 76 }: { pct: number; size?: number }) {
  const r = size / 2 - 6, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={8} />
      <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--accent)" strokeWidth={8} strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct / 100) }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
    </svg>
  );
}

function Home({ task, stats, onOpen }: { task: WeeklyTask; stats: ReturnType<typeof sectionStats>; onOpen: (id: TaskSection["id"]) => void }) {
  const comp = stats.find((s) => s.id === "compulsory");
  return (
    <div>
      {comp && comp.pct === 100 && (
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="mb-5 flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
          <Trophy className="size-6" aria-hidden /> <p className="font-semibold">Compulsory homework complete. Keep going with XP Boost and Target for extra XP.</p>
        </motion.div>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        {task.sections.map((s, i) => {
          const st = stats.find((x) => x.id === s.id)!;
          const Icon = SECTION_ICON[s.id];
          return (
            <motion.button key={s.id} onClick={() => onOpen(s.id)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} whileHover={{ y: -4 }} className="group flex flex-col items-start gap-3 rounded-3xl border border-black/10 bg-gradient-to-b from-white to-[color-mix(in_srgb,var(--accent)_6%,white)] p-5 text-left shadow-sm transition-shadow hover:shadow-lg dark:border-white/10 dark:from-[#1b1940] dark:to-[#1b1940]">
              <div className="flex w-full items-center justify-between">
                <span className="grid size-11 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-[var(--accent)]"><Icon className="size-5" /></span>
                <div className="relative grid place-items-center">
                  <Ring pct={st.pct} />
                  <span className="absolute text-sm font-bold tabular-nums">{st.pct}%</span>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Task {s.number}</p>
                <h3 className="text-xl font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.blurb}</p>
              </div>
              <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)]">
                {st.done === 0 ? "Start" : st.done === st.total ? "Review" : "Continue"} · {st.done}/{st.total} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </motion.button>
          );
        })}
      </div>
      <p className="mt-6 flex items-start gap-2 text-sm text-muted-foreground">
        <Lightbulb className="mt-0.5 size-4 shrink-0" aria-hidden /> Write each bookwork code and your working in your exercise book. You will be asked for earlier answers in bookwork checks.
      </p>
    </div>
  );
}

function SectionGrid({ section, progress, onBack, onOpen }: { section: TaskSection; progress: TaskProgress; onBack: () => void; onOpen: (i: number) => void }) {
  const firstOpen = section.questions.findIndex((q) => progress.answers[q.id]?.status !== "correct");
  return (
    <div>
      <button onClick={onBack} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> All tasks</button>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Task {section.number}</p>
          <h3 className="text-2xl font-bold">{section.title}</h3>
        </div>
        {firstOpen >= 0 && <button onClick={() => onOpen(firstOpen)} className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 font-semibold text-white">Continue <ArrowRight className="size-4" /></button>}
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {section.questions.map((q, i) => {
          const a = progress.answers[q.id];
          const state = a?.bookwork === "failed" ? "bookwork" : a?.status ?? "new";
          return (
            <li key={q.id}>
              <button onClick={() => onOpen(i)} className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md ${state === "correct" ? "border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40" : state === "wrong" ? "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/30" : state === "bookwork" ? "border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/30" : "border-black/10 bg-white dark:border-white/10 dark:bg-white/5"}`}>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#1d1a4a] font-mono text-sm font-bold text-white">{q.code}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{q.skill}</span>
                  <span className="block text-xs text-muted-foreground">{state === "correct" ? "Correct" : state === "wrong" ? "Try again" : state === "bookwork" ? "Redo (bookwork)" : "Not started"}</span>
                </span>
                {state === "correct" && <Check className="ml-auto size-5 text-emerald-600" aria-label="Correct" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type Phase = { type: "answer" } | { type: "right"; xp: number } | { type: "wrong" } | { type: "bookwork"; q: TaskQuestion; options: string[]; picked?: string; result?: "pass" | "fail" };

function QuestionRunner({ task, sectionId, index, learner, progress, update, accent, onNavigate }: { task: WeeklyTask; sectionId: TaskSection["id"]; index: number; learner: string; progress: TaskProgress; update: (p: TaskProgress) => void; accent: string; onNavigate: (i: number | null) => void }) {
  const section = task.sections.find((s) => s.id === sectionId)!;
  const base = section.questions[index];
  const variant = progress.answers[base.id]?.variant ?? 0;
  const q = useMemo(() => (base.generator && variant > 0 ? generatedQuestion(base.generator, `${learner}:${task.week}:${base.id}:v${variant}`, base.id, base.code) ?? base : base), [base, variant, learner, task.week]);
  const all = task.sections.flatMap((s) => s.questions);
  return <QuestionCard key={`${q.id}:${variant}`} q={q} accent={accent} progress={progress} update={update} position={`${index + 1} of ${section.questions.length}`} onBack={() => onNavigate(null)} onNext={index + 1 < section.questions.length ? () => onNavigate(index + 1) : () => onNavigate(null)} allQuestions={all} seed={`${learner}:${task.week}`} />;
}

function QuestionCard({ q, accent, progress, update, position, onBack, onNext, allQuestions, seed }: { q: TaskQuestion; accent: string; progress: TaskProgress; update: (p: TaskProgress) => void; position: string; onBack: () => void; onNext: () => void; allQuestions: TaskQuestion[]; seed: string }) {
  const prior = progress.answers[q.id];
  const [given, setGiven] = useState("");
  const [phase, setPhase] = useState<Phase>(prior?.status === "correct" ? { type: "right", xp: 0 } : { type: "answer" });
  const [video, setVideo] = useState(false);
  const [hint, setHint] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (phase.type === "answer") inputRef.current?.focus({ preventScroll: true });
  }, [phase.type]);

  const submit = () => {
    if (!given.trim()) return;
    const ok = isCorrect(q, given.trim());
    const next = record(progress, q, given.trim(), ok);
    update(next);
    if (!ok) return setPhase({ type: "wrong" });
    const xp = next.xp - progress.xp;
    const check = pickBookworkCheck(next, allQuestions, seed);
    if (check && check.id !== q.id) {
      const answer = next.answers[check.id]?.given ?? check.answer;
      const others = allQuestions.filter((x) => x.id !== check.id).map((x) => next.answers[x.id]?.given ?? "").filter(Boolean);
      return setPhase({ type: "bookwork", q: check, options: bookworkOptions(check, answer, others, seed) });
    }
    setPhase({ type: "right", xp });
  };

  const tryAgain = () => {
    if (q.generator) update(nextVariant(progress, q.id));
    setGiven("");
    setHint(false);
    setPhase({ type: "answer" });
  };

  return (
    <div className="mx-auto max-w-3xl" data-answer={process.env.NODE_ENV === "production" ? undefined : q.answer} data-code={q.code}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <button onClick={onBack} className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Questions</button>
        <span className="text-sm text-muted-foreground">Question {position}</span>
      </div>
      <div className="rounded-3xl border border-black/10 p-5 sm:p-8 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-xl bg-[#1d1a4a] px-3 py-1.5 font-mono text-lg font-bold tracking-wider text-white" title="Bookwork code">{q.code}</span>
          <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Bookwork code · write it in your book</span>
          <span className="ml-auto rounded-full bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">{q.topic}</span>
        </div>
        <p className="mt-6 text-xl leading-relaxed font-semibold sm:text-2xl"><Rich text={q.prompt} /></p>

        {phase.type === "answer" || phase.type === "wrong" ? (
          <form className="mt-6" onSubmit={(e) => { e.preventDefault(); if (phase.type === "answer") submit(); }}>
            {q.kind === "choice" ? (
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Answer choices">
                {q.options!.map((o) => (
                  <button type="button" key={o} role="radio" aria-checked={given === o} disabled={phase.type === "wrong"} onClick={() => setGiven(o)} className={`rounded-2xl border-2 p-4 text-left transition ${given === o ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_8%,transparent)]" : "border-black/10 hover:border-black/25 dark:border-white/15"}`}>
                    <Rich text={o} />
                  </button>
                ))}
              </div>
            ) : (
              <label className="flex flex-wrap items-center gap-3">
                <span className="sr-only">Your answer</span>
                <input ref={inputRef} value={given} onChange={(e) => setGiven(e.target.value)} disabled={phase.type === "wrong"} inputMode={/^-?[\d.]+$/.test(q.answer) ? "decimal" : "text"} autoComplete="off" className="h-14 min-w-0 flex-1 rounded-2xl border-2 border-black/15 bg-white px-4 text-xl font-semibold outline-none focus:border-[var(--accent)] dark:border-white/20 dark:bg-white/5" placeholder="Your answer" />
                {q.unit && <span className="text-lg font-semibold text-muted-foreground">{q.unit}</span>}
              </label>
            )}
            {phase.type === "answer" ? (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button type="submit" disabled={!given.trim()} className="rounded-xl bg-[var(--accent)] px-6 py-3 font-semibold text-white disabled:opacity-40">Submit answer</button>
                {q.hint && <button type="button" onClick={() => setHint(true)} className="inline-flex items-center gap-1.5 rounded-xl px-4 py-3 font-semibold text-muted-foreground hover:bg-black/5 dark:hover:bg-white/10"><CircleHelp className="size-4" /> Hint</button>}
                <button type="button" onClick={() => setVideo(true)} className="inline-flex items-center gap-1.5 rounded-xl px-4 py-3 font-semibold text-muted-foreground hover:bg-black/5 dark:hover:bg-white/10"><PlayCircle className="size-4" /> Watch how</button>
              </div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 rounded-2xl bg-rose-50 p-4 dark:bg-rose-950/30">
                <p className="flex items-center gap-2 font-semibold text-rose-800 dark:text-rose-200"><X className="size-5" /> Not quite. Watch how to do it, then try {q.generator ? "a new one" : "again"}.</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button type="button" onClick={() => setVideo(true)} className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 font-semibold text-white"><PlayCircle className="size-4" /> Watch how</button>
                  <button type="button" onClick={tryAgain} className="inline-flex items-center gap-2 rounded-xl border border-black/15 px-5 py-2.5 font-semibold dark:border-white/20"><RefreshCw className="size-4" /> {q.generator ? "Try a new question" : "Try again"}</button>
                </div>
              </motion.div>
            )}
            {hint && q.hint && phase.type === "answer" && <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-amber-900 dark:bg-amber-950/30 dark:text-amber-100"><strong>Hint:</strong> <Rich text={q.hint} /></p>}
          </form>
        ) : null}

        {phase.type === "right" && (
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 rounded-2xl bg-emerald-50 p-5 dark:bg-emerald-950/40">
            <p className="flex items-center gap-2 text-lg font-bold text-emerald-800 dark:text-emerald-200"><Check className="size-6" /> Correct{phase.xp ? ` · +${phase.xp} XP` : ""}</p>
            <p className="mt-1 text-sm text-emerald-900/80 dark:text-emerald-100/80">Answer: <Rich text={progress.answers[q.id]?.given ?? q.answer} /></p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={onNext} className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 font-semibold text-white">Next <ArrowRight className="size-4" /></button>
              <button onClick={() => setVideo(true)} className="inline-flex items-center gap-1.5 rounded-xl px-4 py-3 font-semibold text-muted-foreground hover:bg-black/5 dark:hover:bg-white/10"><PlayCircle className="size-4" /> Watch how</button>
            </div>
          </motion.div>
        )}

        {phase.type === "bookwork" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 dark:border-amber-700 dark:bg-amber-950/30" role="alertdialog" aria-label="Bookwork check">
            <p className="text-sm font-semibold tracking-widest text-amber-800 uppercase dark:text-amber-200">Correct · Bookwork check</p>
            <p className="mt-2 text-lg font-bold">Look in your book. What was your answer to <span className="rounded-lg bg-[#1d1a4a] px-2 py-0.5 font-mono text-white">{phase.q.code}</span>?</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {phase.options.map((o) => (
                <button key={o} disabled={Boolean(phase.result)} onClick={() => {
                  const answer = progress.answers[phase.q.id]?.given ?? phase.q.answer;
                  const pass = o === answer;
                  update(pass ? passBookwork(progress) : failBookwork(progress, phase.q.id));
                  setPhase({ ...phase, picked: o, result: pass ? "pass" : "fail" });
                }} className={`rounded-xl border-2 bg-white p-3 text-left font-semibold dark:bg-white/5 ${phase.picked === o ? (phase.result === "pass" ? "border-emerald-500" : "border-rose-500") : "border-black/10 dark:border-white/15"}`}><Rich text={o} /></button>
              ))}
            </div>
            {phase.result && (
              <div className="mt-4">
                <p className="font-semibold">{phase.result === "pass" ? "Bookwork check passed. Nice work keeping your book." : `That doesn't match. You'll need to redo ${phase.q.code}.`}</p>
                <button onClick={onNext} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 font-semibold text-white">Next <ArrowRight className="size-4" /></button>
              </div>
            )}
          </motion.div>
        )}

        {q.source === "oak" && q.lessonSlug && (
          <p className="mt-6 border-t border-black/5 pt-4 text-sm text-muted-foreground dark:border-white/10">
            From the lesson “{q.skill}”. <a className="font-semibold text-[var(--accent)] underline-offset-4 hover:underline" href={`https://www.thenational.academy/teachers/lessons/${q.lessonSlug}`} target="_blank" rel="noreferrer">Watch the lesson video on Oak National Academy</a> (Open Government Licence).
          </p>
        )}
      </div>
      {video && <HelpVideo question={q} accent={accent} onClose={() => setVideo(false)} />}
    </div>
  );
}

function SkillList({ skills, product, onOpen }: { skills: Skill[]; product: SubjectProduct; onOpen: (key: string) => void }) {
  const topics = [...new Set(skills.map((s) => s.topic))];
  if (!skills.length) return <p className="text-muted-foreground">{product === "english" ? "Independent learning for English is in IllumReader below." : "No extra skills for this year yet."}</p>;
  return (
    <div>
      <h3 className="text-2xl font-bold">Independent learning</h3>
      <p className="mt-1 text-muted-foreground">Pick any skill and practise as much as you like. Every question has a worked video.</p>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {topics.map((t) => (
          <div key={t} className="rounded-3xl border border-black/10 p-5 dark:border-white/10">
            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">{t}</p>
            <ul className="mt-3 space-y-2">
              {skills.filter((s) => s.topic === t).map((s) => (
                <li key={s.key}><button onClick={() => onOpen(s.key)} className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left font-semibold hover:bg-[color-mix(in_srgb,var(--accent)_8%,transparent)]">{s.skill} <ArrowRight className="size-4 text-[var(--accent)]" /></button></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function SkillRunner({ skillKey, round, learner, accent, progress, update, onBack, onMore }: { skillKey: string; round: number; learner: string; accent: string; progress: TaskProgress; update: (p: TaskProgress) => void; onBack: () => void; onMore: () => void }) {
  const qs = useMemo(() => skillSet(skillKey, learner, round), [skillKey, learner, round]);
  const [i, setI] = useState(0);
  if (i >= qs.length)
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <Trophy className="mx-auto size-10 text-[var(--accent)]" />
        <p className="mt-3 text-2xl font-bold">Set complete</p>
        <div className="mt-5 flex justify-center gap-3"><button onClick={onMore} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Another set</button><button onClick={onBack} className="rounded-xl border px-5 py-3 font-semibold">All skills</button></div>
      </div>
    );
  return <QuestionCard key={qs[i].id} q={qs[i]} accent={accent} progress={progress} update={update} position={`${i + 1} of ${qs.length}`} onBack={onBack} onNext={() => setI(i + 1)} allQuestions={[]} seed={`${learner}:skill`} />;
}
