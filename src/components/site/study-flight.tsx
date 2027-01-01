"use client";
import { useEffect, useRef, useState } from "react";

import Link from "next/link";

import { ArrowDown, ArrowRight } from "lucide-react";

import { drawCampus } from "./campus-flight";

const chapters = [
  ["Welcome to London", "Follow Tiggy from the Tube to the university hall."],
  ["Bring your notes", "Upload your lecture slides or select a saved module."],
  ["Talk it through", "Ask Tiggy to explain a tricky idea in your own notes."],
  [
    "Check your progress",
    "Try an exam question and see what needs more practice.",
  ],
];
export function StudyFlight() {
  const track = useRef<HTMLElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [chapter, setChapter] = useState(0);
  useEffect(() => {
    const root = track.current,
      screen = canvas.current;
    const ctx = screen?.getContext("2d");
    if (!root || !screen || !ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      current = -1,
      dirty = true,
      disposed = false;
    // Local scroll progress and damping adapted from oso95/scroll-world's scrub engine.
    let entered: number | undefined;
    let visible = false,
      last = -100;
    function draw() {
      frame = 0;
      if (!root || !screen || !ctx) return;
      const bounds = root.getBoundingClientRect();
      const panel = root.firstElementChild as HTMLElement;
      const top = parseFloat(getComputedStyle(panel).top) || 0;
      const range = Math.max(1, bounds.height - panel.offsetHeight);
      const target = reduced.matches
        ? 0
        : Math.min(1, Math.max(0, (top - bounds.top) / range));
      if (current < 0 || reduced.matches || Math.abs(target - current) < 0.0004)
        current = target;
      else current += (target - current) * 0.18;
      const now = performance.now();
      const idle = !dirty && screen.dataset.progress === current.toFixed(5);
      if (idle && (!visible || reduced.matches)) return;
      if (idle && now - last < 32) {
        queue();
        return;
      }
      last = now;
      dirty = false;
      screen.dataset.progress = current.toFixed(5);
      if (visible) entered ??= now;
      drawCampus(
        ctx,
        current,
        reduced.matches ? 0 : (now - (entered ?? now)) / 1000,
      );
      setChapter(
        current < 0.26 ? 0 : current < 0.51 ? 1 : current < 0.86 ? 2 : 3,
      );
      if (current !== target || (visible && !reduced.matches)) queue();
    }
    function queue() {
      if (!frame && !disposed) frame = requestAnimationFrame(draw);
    }
    function size() {
      if (!screen) return;
      const mobile = window.innerWidth < 700;
      const width = Math.min(
        3840,
        Math.ceil((screen.clientWidth * Math.max(1.5, devicePixelRatio)) / 16) *
          16,
      );
      screen.width = width;
      screen.height = Math.round(width * (mobile ? 5 / 7 : 9 / 16));
      dirty = true;
      queue();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) queue();
    });
    observer.observe(screen);
    size();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", size);
    reduced.addEventListener("change", size);
    return () => {
      observer.disconnect();
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", size);
      reduced.removeEventListener("change", size);
    };
  }, []);
  return (
    <section
      ref={track}
      className="study-flight site-wrap"
      aria-label="A study session with Tiggy"
    >
      <div className="flight-panel">
        <div className="flex items-center justify-between gap-3 pb-4 text-sm font-bold">
          <span className="flight-hint inline-flex items-center gap-2">
            <ArrowDown size={16} /> Scroll through London
          </span>
          <a className="site-link ml-auto" href="#sources">
            Skip to study tools
          </a>
        </div>
        <div className="flight-card">
          <canvas
            ref={canvas}
            width={3840}
            height={2160}
            role="img"
            aria-label="Walk from the London Underground past cafés and student support into the great hall with Tiggy."
          />
          <div className="flight-copy">
            <div>
              <h2 className="site-h3">{chapters[chapter][0]}</h2>
              <p className="site-soft mt-1">{chapters[chapter][1]}</p>
            </div>
            <Link className="site-btn site-btn-primary" href="/ask-tiggy">
              Ask Tiggy <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
