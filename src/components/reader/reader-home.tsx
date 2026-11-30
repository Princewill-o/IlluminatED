"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import dynamic from "next/dynamic";

import { ArrowLeft, ArrowRight, BookOpen, Check, Clock, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import type { ShelfBook } from "./library-3d";

import BOOKS from "@/lib/reader/books.json";
import { readingPoints, sectionQuestions, type ReaderBook } from "@/lib/reader/questions";
import { browserSupabase } from "@/lib/supabase-browser";
import { isoWeek } from "@/lib/tasks/rng";

const Library3D = dynamic(() => import("./library-3d").then((m) => m.Library3D), {
  ssr: false,
  loading: () => <div className="h-[340px] animate-pulse rounded-3xl bg-[#2a1d14]/20 sm:h-[420px]" />,
});

type BookMeta = (typeof BOOKS)[number];
type ReaderState = { books: Record<string, { section: number; points: number }>; points: number; updatedAt: number };
const empty = (): ReaderState => ({ books: {}, points: 0, updatedAt: 0 });
const KEY = (week: string) => `illum-reader:${week}`;
const ALL_KEY = "illum-reader:books";

function useReaderState() {
  const week = useMemo(() => isoWeek(), []);
  const [weekState, setWeekState] = useState<ReaderState>(empty);
  const [bookPos, setBookPos] = useState<Record<string, number>>({});
  const timer = useRef<number | null>(null);
  useEffect(() => {
    try {
      setWeekState(JSON.parse(window.localStorage.getItem(KEY(week)) ?? "null") ?? empty());
      setBookPos(JSON.parse(window.localStorage.getItem(ALL_KEY) ?? "{}"));
    } catch {
      /* ignore */
    }
    const sb = browserSupabase();
    if (!sb) return;
    void sb.from("illum_task_progress").select("state").eq("product", "reader").eq("week", week).limit(1).maybeSingle().then(({ data }) => {
      const remote = data?.state as (ReaderState & { positions?: Record<string, number> }) | undefined;
      if (remote?.updatedAt) {
        setWeekState((local) => (remote.updatedAt > local.updatedAt ? remote : local));
        if (remote.positions) setBookPos((p) => ({ ...remote.positions, ...p }));
      }
    });
  }, [week]);

  const save = useCallback(
    (next: ReaderState, positions: Record<string, number>) => {
      setWeekState(next);
      setBookPos(positions);
      try {
        window.localStorage.setItem(KEY(week), JSON.stringify(next));
        window.localStorage.setItem(ALL_KEY, JSON.stringify(positions));
      } catch {
        /* ignore */
      }
      const sb = browserSupabase();
      if (!sb) return;
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        const year = Number(window.localStorage.getItem("illum-year")) || 9;
        void sb.from("illum_task_progress").upsert({ product: "reader", year, week, state: { ...next, positions }, xp: Math.min(100000, next.points), done: Object.values(next.books).length, total: BOOKS.length, updated_at: new Date().toISOString() }, { onConflict: "user_id,product,year,week" });
      }, 800);
    },
    [week],
  );
  return { weekState, bookPos, save };
}

/** IllumReader: GCSE set texts read section by section, with checks and reading points. */
export function EnglishReaderHome({ learner = "reader" }: { learner?: string }) {
  const { weekState, bookPos, save } = useReaderState();
  const [open, setOpen] = useState<string | null>(null);
  const shelf: ShelfBook[] = useMemo(
    () => BOOKS.map((b) => ({ slug: b.slug, title: b.title, author: b.author, colour: b.colour, progress: Math.round(((bookPos[b.slug] ?? 0) / b.sections) * 100) })),
    [bookPos],
  );
  const book = BOOKS.find((b) => b.slug === open) ?? null;

  return (
    <section className="my-10" aria-labelledby="reader-title">
      <div className="overflow-hidden rounded-[28px] border border-black/5 bg-white shadow-[0_20px_60px_-30px_rgba(20,16,60,0.35)] dark:border-white/10 dark:bg-[#15132e]">
        <header className="flex flex-wrap items-center gap-4 bg-[linear-gradient(120deg,#3b2618,#1b1446)] px-5 py-4 text-white sm:px-7">
          <BookOpen className="size-7" aria-hidden />
          <div className="flex-1">
            <p className="text-xs font-semibold tracking-[0.18em] text-white/70 uppercase">IllumEnglish</p>
            <h2 id="reader-title" className="text-2xl font-bold">IllumReader</h2>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2"><Sparkles className="size-5" /><span className="text-2xl font-bold tabular-nums">{weekState.points}</span><span className="text-sm text-white/80">reading points this week</span></div>
        </header>
        <AnimatePresence mode="wait">
          {!book ? (
            <motion.div key="shelf" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="bg-[radial-gradient(80%_100%_at_30%_0%,#4a3020,#1d140e)]">
                <Library3D books={shelf} onSelect={setOpen} />
              </div>
              <ul className="grid gap-3 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-4">
                {shelf.map((b) => (
                  <li key={b.slug}>
                    <button onClick={() => setOpen(b.slug)} className="flex w-full items-center gap-3 rounded-2xl border border-black/10 p-3 text-left hover:shadow-md dark:border-white/10">
                      <span className="h-14 w-3 shrink-0 rounded-sm" style={{ background: b.colour }} aria-hidden />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{b.title}</span>
                        <span className="block text-xs text-muted-foreground">{b.author} · {b.progress}% read</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          ) : (
            <motion.div key={book.slug} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <Reader
                meta={book}
                learner={learner}
                start={bookPos[book.slug] ?? 0}
                onClose={() => setOpen(null)}
                onDone={(section, points) => {
                  const prev = weekState.books[book.slug] ?? { section: 0, points: 0 };
                  save(
                    { books: { ...weekState.books, [book.slug]: { section, points: prev.points + points } }, points: weekState.points + points, updatedAt: Date.now() },
                    { ...bookPos, [book.slug]: Math.max(bookPos[book.slug] ?? 0, section) },
                  );
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function Reader({ meta, learner, start, onClose, onDone }: { meta: BookMeta; learner: string; start: number; onClose: () => void; onDone: (nextSection: number, points: number) => void }) {
  const [book, setBook] = useState<ReaderBook | null>(null);
  const [index, setIndex] = useState(start);
  const [stage, setStage] = useState<"read" | "check" | "result">("read");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ReturnType<typeof readingPoints> & { correct: number; total: number } | null>(null);
  const startedAt = useRef(Date.now());
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/reader/${meta.slug}.json`).then((r) => r.json()).then(setBook).catch(() => setBook(null));
  }, [meta.slug]);
  useEffect(() => {
    startedAt.current = Date.now();
    setAnswers({});
    setResult(null);
    setStage("read");
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [index]);

  if (!book) return <div className="h-96 animate-pulse" aria-busy="true" />;
  const section = book.sections[Math.min(index, book.sections.length - 1)];
  const questions = sectionQuestions(book, index, learner);
  const finishedBook = index >= book.sections.length;

  return (
    <div ref={top} className="scroll-mt-24 px-5 py-6 sm:px-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onClose} className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Library</button>
        <p className="text-sm text-muted-foreground">Section {Math.min(index + 1, book.sections.length)} of {book.sections.length}</p>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/5 dark:bg-white/10"><div className="h-full rounded-full" style={{ width: `${(index / book.sections.length) * 100}%`, background: meta.colour }} /></div>

      {finishedBook ? (
        <div className="py-16 text-center"><p className="text-3xl font-bold">You finished {meta.title}.</p><button onClick={onClose} className="mt-6 rounded-xl bg-[#1b1446] px-6 py-3 font-semibold text-white">Choose another book</button></div>
      ) : (
        <>
          <p className="mt-6 text-xs font-semibold tracking-[0.18em] uppercase" style={{ color: meta.colour }}>{meta.title} · {meta.author}</p>
          <h3 className="mt-1 text-2xl font-bold">{section.chapter}{section.part > 1 ? ` · part ${section.part}` : ""}</h3>
          {stage === "read" && (
            <>
              <article className="mx-auto mt-6 max-w-[68ch] font-serif text-[1.15rem] leading-[1.85] text-[#2a2333] dark:text-[#eae6f5]">
                {section.paragraphs.map((p, i) => <p key={i} className="mb-5 first-letter:float-none">{p}</p>)}
              </article>
              <div className="mx-auto mt-4 flex max-w-[68ch] flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-5 dark:border-white/10">
                <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground"><Clock className="size-4" /> About {Math.max(1, Math.round(section.words / 200))} min · {section.words} words</span>
                <button onClick={() => setStage("check")} className="inline-flex items-center gap-2 rounded-xl bg-[#1b1446] px-6 py-3 font-semibold text-white dark:bg-white dark:text-[#1b1446]">I&apos;ve read this section <ArrowRight className="size-4" /></button>
              </div>
            </>
          )}
          {stage === "check" && (
            <div className="mx-auto mt-6 max-w-2xl space-y-6">
              <p className="text-muted-foreground">Answer from memory. The text is hidden while you answer.</p>
              {questions.map((q, qi) => (
                <fieldset key={q.id} className="rounded-2xl border border-black/10 p-5 dark:border-white/10">
                  <legend className="px-1 text-sm font-semibold text-muted-foreground">Question {qi + 1}</legend>
                  <p className="font-semibold">{q.prompt}</p>
                  {q.quote && <blockquote className="mt-3 border-l-4 pl-4 font-serif text-lg italic" style={{ borderColor: meta.colour }}>{q.quote}</blockquote>}
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {q.options.map((o) => (
                      <button key={o} type="button" data-correct={process.env.NODE_ENV === "production" ? undefined : String(o === q.answer)} onClick={() => setAnswers({ ...answers, [q.id]: o })} aria-pressed={answers[q.id] === o} className={`rounded-xl border-2 p-3 text-left text-sm ${answers[q.id] === o ? "border-[#1b1446] bg-[#1b1446]/5 dark:border-white" : "border-black/10 dark:border-white/15"}`}>{o}</button>
                    ))}
                  </div>
                </fieldset>
              ))}
              <button disabled={Object.keys(answers).length < questions.length} onClick={() => {
                const correct = questions.filter((q) => answers[q.id] === q.answer).length;
                const r = readingPoints(section.words, correct, questions.length, (Date.now() - startedAt.current) / 1000);
                setResult({ ...r, correct, total: questions.length });
                setStage("result");
                if (r.pass) onDone(index + 1, r.points);
              }} className="rounded-xl bg-[#1b1446] px-6 py-3 font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-[#1b1446]">Check my answers</button>
            </div>
          )}
          {stage === "result" && result && (
            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className={`mx-auto mt-8 max-w-2xl rounded-3xl p-6 ${result.pass ? "bg-emerald-50 dark:bg-emerald-950/40" : "bg-amber-50 dark:bg-amber-950/30"}`}>
              <p className="flex items-center gap-2 text-xl font-bold">{result.pass ? <Check className="size-6 text-emerald-600" /> : <X className="size-6 text-amber-600" />} {result.correct} of {result.total} correct{result.pass ? ` · +${result.points} reading points` : ""}</p>
              <p className="mt-2 text-muted-foreground">{result.pass ? "Great reading. On to the next section." : result.tooFast ? "That was very quick. Read the section again carefully, then try the questions." : "Read the section again and have another go."}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {questions.map((q) => <span key={q.id} className={`rounded-full px-3 py-1 text-xs font-semibold ${answers[q.id] === q.answer ? "bg-emerald-200/70 text-emerald-900" : "bg-rose-200/70 text-rose-900"}`}>{answers[q.id] === q.answer ? "Right" : `Answer: ${q.answer.slice(0, 40)}`}</span>)}
              </div>
              <button onClick={() => (result.pass ? setIndex(index + 1) : (setStage("read"), (startedAt.current = Date.now())))} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1b1446] px-6 py-3 font-semibold text-white dark:bg-white dark:text-[#1b1446]">{result.pass ? "Next section" : "Read again"} <ArrowRight className="size-4" /></button>
            </motion.div>
          )}
          <p className="mx-auto mt-8 max-w-[68ch] text-xs text-muted-foreground">Text from <a className="underline" href={book.source} target="_blank" rel="noreferrer">Project Gutenberg</a> (public domain in the UK).</p>
        </>
      )}
    </div>
  );
}
