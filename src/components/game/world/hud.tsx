"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { Ellipsis, X } from "lucide-react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

import "./hud.css";

/**
 * Collision-free HUD layout for the 3D world.
 *
 * Every on-screen widget is placed in one of five rails instead of being pinned to
 * its own pixel position. A rail stacks its widgets with a fixed gap, so widgets in
 * the same corner can never overlap; side rails are capped at half the screen width
 * on small screens so the left and right corners never meet either.
 *
 *   tl ─ where you are, clock and Clout,       tr ─ map, with small tools under it
 *        tasks, train times                          (people, news, music, camera, alerts)
 *                    tc ─ level, wanted stars, statuses and hints
 *   bl ─ adverts, your needs, chat, controls   br ─ the dock: Jobs, games, browser,
 *                                                    phone, reactions, menu
 *                    bc ─ interact prompt, get off / park
 *
 * Use <HudSlot area="tr" order={30}> around a widget. Lower `order` sits closer to the
 * screen edge (top for top rails, bottom for bottom rails). Outside a HudLayout the
 * widget simply renders in place, so components still work on other pages.
 */
export type HudArea = "tl" | "tr" | "tc" | "bl" | "br" | "bc" | "tr-tools" | "br-nav" | "br-act" | "bl-row";

/** Rows that live inside a rail: small buttons sit side by side instead of stacking. */
const ROWS: Record<string, { rail: HudArea; order: number; className: string }> = {
  "tr-tools": { rail: "tr", order: 62, className: "hud-dock hud-tools flex flex-row-reverse flex-wrap items-center justify-start gap-0.5" },
  "br-nav": { rail: "br", order: 10, className: "hud-dock flex flex-row-reverse flex-wrap items-center justify-start gap-0.5" },
  "br-act": { rail: "br", order: 20, className: "flex flex-row-reverse flex-wrap items-center justify-start gap-2" },
  "bl-row": { rail: "bl", order: 30, className: "flex flex-row flex-wrap items-end gap-2" },
};

type Rails = Partial<Record<HudArea, HTMLElement | null>>;
const HudContext = createContext<Rails | null>(null);
/** Phones and tablets: true rails for the centre, and the web toolbar gives way to touch-hud.tsx. */
const TouchContext = createContext(false);

const RAIL: Record<"tl" | "tr" | "tc" | "bl" | "br" | "bc", string> = {
  // Top rails grow downwards from the top edge; bottom rails grow upwards.
  tl: "top-[max(0.75rem,env(safe-area-inset-top))] left-[max(0.75rem,env(safe-area-inset-left))] flex-col items-start max-w-[calc(50%-1.125rem)] lg:max-w-[300px]",
  tr: "top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] flex-col items-end max-w-[calc(50%-1.125rem)] lg:max-w-[300px] xl:max-w-[460px]",
  // Top centre (large screens; on narrow screens its items join the top-left rail).
  tc: "top-[max(0.75rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 flex-col items-center w-max lg:max-w-[calc(100%-40rem)] xl:max-w-[calc(100%-50rem)]",
  bl: "bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] flex-col-reverse items-start max-w-[calc(50%-1.125rem)] lg:max-w-[340px]",
  br: "bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] flex-col-reverse items-end max-w-[calc(50%-1.125rem)] sm:max-w-[400px]",
  // Centre rail (large screens; on narrow screens its items join the bottom-right rail).
  bc: "left-1/2 -translate-x-1/2 bottom-[max(0.75rem,env(safe-area-inset-bottom))] flex-col-reverse items-center w-max lg:max-w-[calc(100%-46rem)]",
};

export function HudLayout({ children, hidden = false, touch = false }: { children: ReactNode; hidden?: boolean; touch?: boolean }) {
  const [rails, setRails] = useState<Rails>({});
  // Stable ref callbacks: one per rail, created once.
  const [refs] = useState(() =>
    Object.fromEntries(
      ([...Object.keys(RAIL), ...Object.keys(ROWS)] as HudArea[]).map((area) => [
        area,
        (el: HTMLElement | null) => setRails((prev) => (prev[area] === el ? prev : { ...prev, [area]: el })),
      ]),
    ) as Record<HudArea, (el: HTMLElement | null) => void>,
  );
  const [tools, setTools] = useState(false);
  return (
    <HudContext.Provider value={rails}><TouchContext.Provider value={touch}>
      {children}
      {(Object.keys(RAIL) as (keyof typeof RAIL)[]).map((area) => (
        <div
          key={area}
          ref={refs[area]}
          data-hud-rail={area}
          data-touch={touch || undefined}
          hidden={hidden}
          inert={hidden}
          style={hidden ? { display: "none" } : undefined}
          className={cn("hud-rail pointer-events-none absolute z-[100001] flex gap-2", RAIL[area])}
        >
          {Object.entries(ROWS)
            .filter(([, row]) => row.rail === area)
            .map(([id, row]) => (
              <div key={id} ref={refs[id as HudArea]} data-hud-rail={id} data-open={id === "tr-tools" ? tools : undefined} className={cn("hud-row max-w-full empty:hidden", row.className)} style={{ order: row.order }} />
            ))}
          {/* Phones: the small tools fold away behind one button. */}
          {area === "tr" && (
            <button type="button" onClick={() => setTools((v) => !v)} aria-expanded={tools} aria-label={tools ? "Hide tools" : "More tools: people, camera, music, news"} className={cn("hud-card pointer-events-auto grid size-11 place-items-center", touch ? "hud-more" : "sm:hidden")} style={{ order: 61 }}>
              {tools ? <X className="size-5" aria-hidden /> : <Ellipsis className="size-5" aria-hidden />}
            </button>
          )}
        </div>
      ))}
    </TouchContext.Provider></HudContext.Provider>
  );
}

/** Below this width the two side columns already fill the screen, so centre items join them. */
const NARROW = "(max-width: 1023px)";
function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(NARROW);
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return narrow;
}

/** Places a widget in a HUD rail. `order`: lower = nearer the screen edge. */
export function HudSlot({ area, order = 50, narrowArea, className, children }: { area: HudArea; order?: number; /** Rail to use below 1024px instead. */ narrowArea?: HudArea; className?: string; children: ReactNode }) {
  const rails = useContext(HudContext);
  const small = useNarrow(), touch = useContext(TouchContext);
  const narrow = small && !touch;
  if (!rails) return <>{children}</>;
  if (narrow && narrowArea) area = narrowArea;
  // On narrow screens: top-centre statuses go under the top-left items, and
  // bottom-centre prompts sit above the bottom-right buttons.
  if (narrow && area === "tc") [area, order] = ["tl", 100 + order];
  if (narrow && area === "bc") [area, order] = ["br", 100 + order];
  const el = rails[area];
  if (!el) return null;
  return createPortal(
    <div data-pixel-hud="widget" className={cn("hud-item pointer-events-auto relative max-w-full", className)} style={{ order }}>
      {children}
    </div>,
    el,
  );
}

/** True when rendered inside a HudLayout (widgets drop their own absolute positioning). */
export function useInHud() {
  return useContext(HudContext) !== null;
}
