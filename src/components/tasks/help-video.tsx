"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Captions, Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { Rich } from "./rich";

import type { TaskQuestion } from "@/lib/tasks/types";

const STEP_MS = 4200;

/**
 * "Watch how": a short narrated walkthrough of the worked method for a question,
 * like a support video. Each step animates in with optional spoken narration
 * (the browser's own voice, so it works on school devices without downloads).
 */
export function HelpVideo({ question, accent, onClose }: { question: TaskQuestion; accent: string; onClose: () => void }) {
  const steps = question.steps;
  const total = steps.length + 1; // intro + steps
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voice, setVoice] = useState(true);
  const [captions, setCaptions] = useState(true);
  const started = useRef(Date.now());
  const [tick, setTick] = useState(0);
  const dialog = useRef<HTMLDivElement>(null);

  const speak = useCallback(
    (text: string) => {
      if (!voice || typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/\^/g, " to the power ").replace(/−/g, "minus ").replace(/√/g, "root "));
      u.lang = "en-GB";
      u.rate = 0.98;
      window.speechSynthesis.speak(u);
    },
    [voice],
  );

  const line = at === 0 ? `Let's work through it. ${question.prompt}` : steps[at - 1];

  useEffect(() => {
    if (playing) speak(line);
  }, [at, playing, line, speak]);

  useEffect(() => {
    if (!playing) return;
    started.current = Date.now();
    const id = window.setInterval(() => {
      setTick(Date.now() - started.current);
      if (Date.now() - started.current >= STEP_MS) {
        started.current = Date.now();
        setAt((a) => {
          if (a + 1 >= total) {
            setPlaying(false);
            return a;
          }
          return a + 1;
        });
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [playing, total]);

  useEffect(() => () => { if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel(); }, []);
  useEffect(() => {
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " ") { e.preventDefault(); setPlaying((p) => !p); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const progress = Math.min(1, (at + (playing ? Math.min(tick, STEP_MS) / STEP_MS : 1)) / total);
  const finished = !playing && at === total - 1;

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-[#0b0a1f]/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Watch how video">
      <div ref={dialog} tabIndex={-1} className="w-full max-w-3xl overflow-hidden rounded-3xl bg-[#0f0e24] text-white shadow-2xl outline-none">
        <div className="relative aspect-video overflow-hidden" style={{ background: `radial-gradient(120% 120% at 0% 0%, ${accent}55, transparent 60%), radial-gradient(120% 120% at 100% 100%, ${accent}33, transparent 55%), #12112b` }}>
          <div className="absolute top-4 left-5 flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">
            <span className="size-2 rounded-full" style={{ background: accent }} /> Watch how · {question.skill}
          </div>
          <button onClick={onClose} className="absolute top-3 right-3 rounded-full p-2 text-white/80 hover:bg-white/10" aria-label="Close video"><X className="size-5" /></button>
          <div className="absolute inset-x-6 top-14 bottom-16 flex flex-col justify-center gap-3 sm:inset-x-12">
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: at === 0 ? 1 : 0.55, y: 0, scale: at === 0 ? 1 : 0.94 }} transition={{ duration: 0.5 }} className="origin-left text-lg font-semibold sm:text-2xl">
              <Rich text={question.prompt} />
            </motion.p>
            <ol className="space-y-2">
              <AnimatePresence>
                {steps.slice(0, at).map((s, i) => (
                  <motion.li key={i} initial={{ opacity: 0, x: -24, filter: "blur(6px)" }} animate={{ opacity: i === at - 1 ? 1 : 0.6, x: 0, filter: "blur(0px)" }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }} className="flex items-start gap-3 text-base sm:text-xl">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold text-[#0f0e24]" style={{ background: accent }}>{i + 1}</span>
                    <span><Rich text={s} /></span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
            {finished && (
              <motion.p initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mt-2 self-start rounded-2xl px-4 py-2 text-base font-bold text-[#0f0e24]" style={{ background: accent }}>
                Now try one yourself.
              </motion.p>
            )}
          </div>
          {captions && (
            <p className="absolute inset-x-6 bottom-4 truncate text-center text-sm text-white/85" aria-live="polite"><Rich text={line} /></p>
          )}
        </div>
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => { if (finished) { setAt(0); } setPlaying((p) => !p || finished); }} className="rounded-full bg-white/10 p-2 hover:bg-white/20" aria-label={playing ? "Pause" : "Play"}>
            {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
          </button>
          <button onClick={() => { setAt(0); setPlaying(true); }} className="rounded-full p-2 hover:bg-white/10" aria-label="Restart"><RotateCcw className="size-5" /></button>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
            <div className="h-full rounded-full transition-[width] duration-100" style={{ width: `${progress * 100}%`, background: accent }} />
          </div>
          <button onClick={() => { setVoice((v) => !v); if (voice && "speechSynthesis" in window) window.speechSynthesis.cancel(); }} className="rounded-full p-2 hover:bg-white/10" aria-label={voice ? "Mute narration" : "Turn narration on"}>
            {voice ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
          </button>
          <button onClick={() => setCaptions((c) => !c)} className={`rounded-full p-2 hover:bg-white/10 ${captions ? "" : "opacity-50"}`} aria-label="Captions"><Captions className="size-5" /></button>
        </div>
      </div>
    </div>
  );
}
