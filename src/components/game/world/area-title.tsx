"use client";

import { useEffect, useRef, useState } from "react";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { PLAYER } from "./art";

import { AREA_COLOURS, AREA_NOTES, areaAt } from "@/game/core/map-guide";
import { TILE } from "@/game/core/world";

/** The district you're in (city only), checked a few times a second rather than on every frame. */
export function useCityArea(active: boolean) {
  const [area, setArea] = useState<string | null>(null);
  useEffect(() => {
    if (!active) { setArea(null); return; }
    const read = () => setArea(areaAt(Math.floor(PLAYER.x / TILE), Math.floor(PLAYER.y / TILE)));
    read();
    const timer = window.setInterval(read, 600);
    return () => window.clearInterval(timer);
  }, [active]);
  return area;
}

/** Walk into a new district and its name sweeps in, then gets out of the way. */
export function AreaTitle({ active }: { active: boolean }) {
  const area = useCityArea(active), reduce = useReducedMotion();
  const [shown, setShown] = useState<string | null>(null);
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (!area || area === last.current) return;
    // Settle first: brushing along a boundary shouldn't flash names at you.
    const enter = window.setTimeout(() => { last.current = area; setShown(area); }, last.current ? 900 : 1500);
    return () => window.clearTimeout(enter);
  }, [area]);
  useEffect(() => {
    if (!shown) return;
    const leave = window.setTimeout(() => setShown(null), 3200);
    return () => window.clearTimeout(leave);
  }, [shown]);
  const colour = shown ? AREA_COLOURS[shown] ?? "#2457cb" : "#2457cb";
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[21%] z-[100000] flex justify-center px-4" role="status">
      <AnimatePresence>
        {shown && (
          <motion.div key={shown} className="flex flex-col items-center text-center"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}>
            <motion.span className="block overflow-hidden rounded-2xl px-6 py-2 text-3xl font-black tracking-tight text-white shadow-[0_10px_30px_rgba(16,28,54,.35)] sm:text-4xl" style={{ background: colour }}
              initial={reduce ? false : { clipPath: "inset(0 50% 0 50% round 16px)" }} animate={{ clipPath: "inset(0 0% 0 0% round 16px)" }} transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}>
              {shown}
            </motion.span>
            {AREA_NOTES[shown] && <motion.span className="mt-2 rounded-full bg-white px-3 py-1 text-sm font-bold text-[#14233b] shadow-lg"
              initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.3, duration: 0.35 }}>{AREA_NOTES[shown]}</motion.span>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
