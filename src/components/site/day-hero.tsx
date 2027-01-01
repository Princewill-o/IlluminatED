"use client";

import { useEffect, useRef, useState } from "react";

import { Pause, Play } from "lucide-react";

import { Tiggy } from "@/components/tiggy";


export type DayPerson = { name: string; role: string; colour: string };
export type DayMoment = {
  clock: string;
  job: string;
  place: string;
  logo: React.ReactNode;
  from: DayPerson;
  message: string;
  material: { title: string; lines: string[]; mono: boolean };
  prompt: string;
  options: {
    id: string;
    label: string;
    right: boolean;
    by: DayPerson;
    reply: string;
  }[];
};

const STEP_MS = 6500;

function Bubble({
  person,
  children,
  delay = 0,
}: {
  person: DayPerson;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <div
      className="day-arrive flex gap-3"
      style={{ "--d": `${delay}ms` } as React.CSSProperties}
    >
      <Tiggy paper action="wave" alt="" className="w-11 shrink-0" />
      <div className="min-w-0 rounded-2xl rounded-tl-sm bg-[var(--site-tint)] px-4 py-2.5">
        <p className="text-sm font-bold">
          {person.name}, <span className="font-normal">{person.role}</span>
        </p>
        <p className="mt-0.5 leading-snug">{children}</p>
      </div>
    </div>
  );
}

export function DayHero({
  moments,
  summary,
  children,
}: {
  moments: DayMoment[];
  summary: React.ReactNode;
  children: React.ReactNode;
}) {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLElement>(null);
  const last = moments.length;

  // Start only if motion is welcome; pause while the hero is off screen.
  const wanted = useRef(true);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      wanted.current = false;
      return;
    }
    const seen = new IntersectionObserver(
      ([e]) => setPlaying(e.isIntersecting && wanted.current),
      { threshold: 0.35 },
    );
    if (root.current) seen.observe(root.current);
    return () => seen.disconnect();
  }, []);
  useEffect(() => {
    if (!playing) return;
    if (at >= last) {
      wanted.current = false;
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setAt((n) => n + 1), STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, at, last]);

  const stop = () => {
    wanted.current = false;
    setPlaying(false);
  };
  const goTo = (n: number) => {
    stop();
    setAt(n);
  };
  const toggle = () => {
    if (playing) return stop();
    wanted.current = true;
    if (at >= last) setAt(0);
    setPlaying(true);
  };
  const missed = moments.filter(
    (m, i) => picked[i] && !m.options.find((o) => o.id === picked[i])?.right,
  );
  const answered = Object.keys(picked).length;
  const stops = [
    ...moments.map((m) => ({ clock: m.clock, label: m.job })),
    { clock: "17:00", label: "Review" },
  ];

  return (
    <section
      ref={root}
      className="day-hero"
      data-moment={at}
      aria-labelledby="hero-title"
    >
      {stops.map((s, i) => (
        <div key={s.clock} aria-hidden className={`day-sky day-sky-${i}`} />
      ))}
      <div aria-hidden className="day-clouds" />
      <div className="site-wrap grid items-center gap-10 pt-10 pb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-14 lg:pt-14">
        <div>{children}</div>

        <div className="min-w-0">
          <div
            className="site-object overflow-hidden"
            role="group"
            aria-label="Try a study session with Tiggy"
          >
            <div
              className="day-stack"
              onPointerDown={stop}
              onFocusCapture={(e) => {
                if (e.target.matches(":focus-visible")) stop();
              }}
            >
              {moments.map((m, i) => {
                const on = i === at;
                const answer = m.options.find((o) => o.id === picked[i]);
                return (
                  <div
                    key={m.clock}
                    className="day-layer flex flex-col"
                    data-on={on}
                    inert={!on}
                  >
                    <div className="flex items-center gap-3 border-b-2 border-[var(--site-rule)] px-4 py-3 sm:px-5">
                      {m.logo}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold">{m.job}</p>
                        <p className="site-soft truncate text-sm">{m.place}</p>
                      </div>
                      <p className="site-display text-2xl tabular-nums">
                        {m.clock}
                      </p>
                    </div>
                    <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
                      <Bubble person={m.from}>{m.message}</Bubble>
                      <div
                        className={`day-arrive rounded-xl px-4 py-3 text-sm leading-6 ${m.material.mono ? "bg-[#14122e] font-mono text-[#e9e6ff]" : "border-2 border-[var(--site-rule)]"}`}
                        style={{ "--d": "140ms" } as React.CSSProperties}
                      >
                        <p
                          className={`font-sans font-bold ${m.material.mono ? "text-[#cfc9ff]" : ""}`}
                        >
                          {m.material.title}
                        </p>
                        {m.material.lines.map((l) => (
                          <p
                            key={l}
                            className="break-words whitespace-pre-wrap"
                          >
                            {l}
                          </p>
                        ))}
                      </div>
                      <div className="day-stack">
                        <fieldset
                          className="day-layer"
                          data-on={!answer}
                          inert={Boolean(answer)}
                        >
                          <legend className="font-bold">{m.prompt}</legend>
                          <div className="mt-2 grid gap-2">
                            {m.options.map((o) => (
                              <button
                                key={o.id}
                                type="button"
                                onClick={() => {
                                  stop();
                                  setPicked((p) => ({ ...p, [i]: o.id }));
                                }}
                                className={`min-h-11 rounded-xl border-2 border-[color-mix(in_srgb,var(--site-ink)_32%,transparent)] px-3.5 py-2 text-left text-[0.9375rem] leading-snug transition-colors hover:border-[var(--site-accent)] hover:bg-[var(--site-tint)] ${m.material.mono ? "font-mono text-sm break-words" : ""}`}
                              >
                                {o.label}
                              </button>
                            ))}
                          </div>
                        </fieldset>
                        <div
                          className="day-layer flex flex-col gap-3"
                          data-on={Boolean(answer)}
                          inert={!answer}
                          role="status"
                        >
                          {answer && (
                            <>
                              <p
                                className={`day-arrive ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-[#5141b5] px-4 py-2.5 text-[0.9375rem] leading-snug text-white ${m.material.mono ? "font-mono text-sm break-words" : ""}`}
                              >
                                {answer.label}
                              </p>
                              <Bubble person={answer.by} delay={260}>
                                {answer.reply}
                              </Bubble>
                              <div className="flex flex-wrap items-center gap-x-5">
                                <button
                                  type="button"
                                  className="site-link"
                                  onClick={() => goTo(i + 1)}
                                >
                                  {i + 1 === last
                                    ? "See my results"
                                    : "Next question"}
                                </button>
                                {!answer.right && (
                                  <button
                                    type="button"
                                    className="site-link"
                                    onClick={() =>
                                      setPicked((p) => {
                                        const n = { ...p };
                                        delete n[i];
                                        return n;
                                      })
                                    }
                                  >
                                    Try again
                                  </button>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div
                className="day-layer grid place-content-center gap-5 p-5 sm:p-8"
                data-on={at === last}
                inert={at !== last}
              >
                <div
                  key={at === last ? "play" : "wait"}
                  className={at === last ? "cert-play" : undefined}
                >
                  {summary}
                </div>
                <p className="mx-auto max-w-sm text-center leading-relaxed">
                  {answered ? (
                    <>
                      You got {answered - missed.length} of {answered} attempted
                      questions right.{" "}
                      {missed.length
                        ? "Select Retry below to revisit a missed question."
                        : "Keep practising with your own notes."}
                    </>
                  ) : (
                    "Select a step below to try a question."
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="site-wrap pb-14">
        <div
          className="day-track"
          style={{ "--p": at / last } as React.CSSProperties}
        >
          <span aria-hidden className="day-fill" />
          <span aria-hidden className="day-sun" />
          <ol className="relative grid grid-cols-5">
            {stops.map((s, i) => (
              <li key={s.clock} className="text-center">
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={i === at ? "step" : undefined}
                  className="group inline-flex w-full flex-col items-center rounded-xl pb-1"
                >
                  <span aria-hidden className="grid size-11 place-items-center">
                    <span
                      className={`size-4 rounded-full border-[3px] border-[var(--site-ink)] ${i <= at ? "bg-[var(--site-ink)]" : "bg-[var(--site-panel)]"} group-hover:bg-[var(--site-sun)]`}
                    />
                  </span>
                  <span
                    className={`site-display mt-1 text-base tabular-nums sm:text-lg ${i === at ? "" : "opacity-80"}`}
                  >
                    {moments[i]?.options.find((o) => o.id === picked[i])
                      ?.right === false
                      ? "Retry"
                      : s.clock}
                  </span>
                  <span className="hidden text-sm sm:block">{s.label}</span>
                  <span className="sr-only sm:hidden">{s.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 text-sm">
          <button
            type="button"
            onClick={toggle}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-bold"
          >
            {playing ? (
              <Pause className="size-4" aria-hidden />
            ) : (
              <Play className="size-4" aria-hidden />
            )}
            {playing
              ? "Pause the demo"
              : at >= last
                ? "Play the demo again"
                : "Play the demo"}
          </button>
          <p className="site-soft">Pick an answer for feedback from Tiggy.</p>
        </div>
      </div>
      <div aria-hidden className="day-river" />
    </section>
  );
}
