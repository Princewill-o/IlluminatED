"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { Check, Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudRainWind, CloudSnow, Coins, ListChecks, MapPin, Moon, Snowflake, Sun, Wind, Zap } from "lucide-react";

import { WEATHER_NOW } from "./art";
import { HudSlot } from "./hud";
import { useNeeds } from "./use-needs";

import { AvatarFigure } from "@/components/game/avatar";
import type { Avatar } from "@/game/core/cosmetics";
import { gameDateAt } from "@/game/core/game-clock";
import { ACTIVITIES, NEEDS, moodWord, nextHint, weatherAt, weatherForecast } from "@/game/core/needs";
import { levelProgress, levelTitle } from "@/game/core/progression";
import { cn } from "@/lib/utils";

export interface Quest {
  id: string;
  title: string;
  /** "Homework", "Job", "Daily". */
  tag: string;
  due?: string;
  href?: string;
  done?: boolean;
}

/** The Sims-style overlay: today's tasks, the clock and weather, money, and your needs. */
export function LifeHud({ avatar, name, clout, quests, onLocate }: { avatar: Avatar; name: string; clout: number; quests: Quest[]; onLocate?: (q: Quest) => boolean }) {
  const { needs, last } = useNeeds();
  const [now, setNow] = useState<Date | null>(null);
  const [open, setOpen] = useState(false), [forecast, setForecast] = useState(false);
  const [weatherTick, setWeatherTick] = useState(0);
  const [dressed, setDressed] = useState(true);
  useEffect(() => { try { setDressed(localStorage.getItem("weather-clothes") !== "off"); } catch { /* private mode */ } }, []);
  useEffect(() => {
    const on = () => setWeatherTick((n) => n + 1);
    window.addEventListener("illumed:weather", on);
    return () => window.removeEventListener("illumed:weather", on);
  }, []);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!now || !needs) return null;
  // What the world is actually showing (a world owner can pick the weather), else the live forecast.
  void weatherTick;
  const w = WEATHER_NOW.kind ? { kind: WEATHER_NOW.kind, temp: WEATHER_NOW.temp } : weatherAt(now);
  // After dark a clear sky is a moon and "Clear", not a sun and "Sunny".
  const hour = gameDateAt(now.getTime()).getUTCHours();
  const dark = hour < 6 || hour >= 20;
  const WIcon = { "Light rain": CloudRain, Drizzle: CloudDrizzle, "Heavy rain": CloudRainWind, Thunderstorm: CloudLightning, Snow: CloudSnow, "Heavy snow": Snowflake, Fog: CloudFog, Windy: Wind, Cloudy: Cloud }[w.kind] ?? (dark ? Moon : Sun);
  const kindLabel = dark && w.kind === "Sunny" ? "Clear" : w.kind;
  const hint = nextHint(needs);
  const todo = quests.filter((q) => !q.done).length;

  return (
    <>
      {/* The clock, the weather and your Clout, in one strip */}
      <HudSlot area="tl" order={5} className="static [@media(max-height:430px)]:hidden"><div className="hud-card flex max-w-full items-center text-xs font-bold">
        <button type="button" onClick={() => setForecast((o) => !o)} aria-expanded={forecast} aria-label={`${kindLabel}, ${w.temp}°C. Open the forecast`} className="hud-btn !min-h-10 !gap-1.5 !px-2.5 !text-xs">
          <WIcon className={cn("size-[18px]", dark && WIcon === Moon ? "text-[#5b6bd6]" : "text-[#e98a1f]")} aria-hidden />
          <span>{w.temp}°</span>
          <span className="tabular-nums">{gameDateAt(now.getTime()).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })}</span>
        </button>
        <span className="flex items-center gap-1 border-l border-black/10 py-1 pr-3 pl-2.5 tabular-nums" title="Your Clout"><Coins className="size-4 text-[#d28a00]" aria-hidden /><span className="sr-only">Clout </span>{clout.toLocaleString("en-GB")}</span>
        <span className={cn("hidden items-center gap-1.5 border-l border-black/10 py-1 pr-3 pl-2.5 sm:flex", needs.energy >= 35 && "lg:[@media(min-height:651px)]:hidden")} title="Energy">
          <Zap className="size-4 text-[#3f9d52]" aria-hidden />
          <span className="hud-meter w-12" role="meter" aria-label="Player energy" aria-valuenow={Math.round(needs.energy)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${needs.energy}%`, background: needs.energy < 20 ? "#e2582e" : "#4bab5c" }} /></span>
        </span>
      </div>
        {forecast && <div className="hud-pop top-[calc(100%+8px)] left-0 w-60 p-3">
          <p className="mb-1 text-sm font-black">{kindLabel} now</p>
          {weatherForecast(now).map(item => <p key={item.at} className="flex justify-between py-1 text-xs"><span>{item.label}</span><span className="font-bold">{item.kind} · {item.temp}°C</span></p>)}
          <p className="mt-1 text-[11px] text-[#5b6980]">{gameDateAt(now.getTime()).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })} · shared weather, changing every few minutes</p>
          <label className="mt-2 flex min-h-10 items-center gap-2 border-t border-black/10 pt-2 text-xs font-bold">
            <input type="checkbox" checked={dressed} onChange={(e) => { try { localStorage.setItem("weather-clothes", e.target.checked ? "on" : "off"); } catch { /* private mode */ } setDressed(e.target.checked); window.dispatchEvent(new Event("illumed:weather")); }} className="size-4 accent-[#2457cb]" />
            Dress for the weather
          </label>
        </div>}
      </HudSlot>

      {/* Today's tasks */}
      <HudSlot area="tl" order={10} className="[@media(max-height:430px)]:hidden"><div className={cn("hud-card", open && "w-[min(264px,100%)] px-1 pb-1")}>
        <button type="button" onClick={() => setOpen((o) => !o)} className="hud-btn !min-h-10 !text-xs" aria-expanded={open} aria-controls="city-quests">
          <ListChecks className="size-[18px]" aria-hidden /> Today&apos;s tasks
          {todo > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#2457cb] px-1.5 text-[11px] text-white">{todo}</span>}
        </button>
        {open && (
          <ul id="city-quests" className="mt-1 max-h-[min(36dvh,260px)] space-y-1 overflow-y-auto overscroll-contain px-2 pb-2 [scrollbar-color:#b9b59e_transparent] [scrollbar-width:thin]">
            {quests.length === 0 && <li className="text-xs text-[#5a6272]">Nothing set. Join your class in Homework to see what your teacher sets.</li>}
            {quests.slice(0, 5).map((q) => {
              const body = (
                <>
                  <span className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded-[5px] border-2 border-[#1f4fbf]", q.done && "bg-[#1f4fbf] text-white")}>
                    {q.done && <Check className="size-3" strokeWidth={4} />}
                  </span>
                  <span className={cn("min-w-0 flex-1 leading-4", q.done && "text-[#5a6272] line-through")}>{q.title}</span>
                  <span className="shrink-0 rounded-full bg-[#dde8fd] px-1.5 py-0.5 text-[9px] font-black text-[#1f4fbf] uppercase">{q.due ?? q.tag}</span>
                </>
              );
              return (
                <li key={q.id} className="text-xs font-bold">
                  {q.href ? (
                    <Link href={q.href} onClick={event => { if (q.tag === "Study" && onLocate?.(q)) event.preventDefault(); }} className="flex min-h-11 items-center gap-2 hover:underline">
                      {body}
                    </Link>
                  ) : (
                    <span className="flex items-start gap-2">{body}</span>
                  )}
                  {onLocate && !q.done && (
                    <button type="button" onClick={() => onLocate(q)} className="ml-5 flex min-h-11 items-center gap-1 text-xs font-black text-[#2b5fd9]">
                      <MapPin className="size-3" aria-hidden /> {q.tag === "Study" ? "Choose quest" : "Show me where"}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div></HudSlot>

      {/* You and your needs */}
      <HudSlot area="bl" order={20} className="hidden lg:block [@media(max-height:650px)]:!hidden"><div className="hud-card flex max-w-[280px] items-center gap-2.5 py-2 pr-3 pl-2">
        <div className="flex size-12 shrink-0 justify-center overflow-hidden rounded-full bg-[#cfe0ff]">
          <div className="-mt-1 shrink-0">
            <AvatarFigure avatar={avatar} size={76} showPet={false} />
          </div>
        </div>
        <div>
          <p className="text-sm font-black">
            {name} <span className="text-xs font-bold text-[#5a6272]">· {moodWord(needs)}</span>
          </p>
          <div className="mt-1 grid grid-cols-[auto_76px] xl:grid-cols-[auto_92px] items-center gap-x-2 gap-y-1">
            {NEEDS.map((d) => (
              <div key={d.id} className="contents">
                <span className="text-[10px] font-black">{d.label}</span>
                <span className="hud-meter" role="meter" aria-label={d.label} aria-valuenow={Math.round(needs[d.id])} aria-valuemin={0} aria-valuemax={100}>
                  <span className="block h-full transition-[width] duration-500" style={{ width: `${needs[d.id]}%`, background: d.colour }} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div></HudSlot>

      {(last || hint) && (
        <HudSlot area="tc" order={50} className="pointer-events-none hidden xl:block [@media(max-height:719px)]:!hidden"><p
          className="hud-card px-4 py-1.5 text-center text-xs font-bold"
          role="status"
        >
          {last ? ACTIVITIES[last].label : hint}
        </p></HudSlot>
      )}
    </>
  );
}

/** Your level and XP, top centre, filling as you live your life in the world. */
export function LevelBadge({ xp }: { xp: number }) {
  const lp = levelProgress(xp);
  return (
    <HudSlot area="tc" order={0} className="pointer-events-none hidden lg:block"><div className="hud-card flex items-center gap-2.5 py-1.5 pr-3.5 pl-1.5">
      <span className="grid size-8 place-items-center rounded-[11px] bg-[#2457cb] text-sm font-black text-white">{lp.level}</span>
      <span className="text-xs leading-tight font-black">
        {levelTitle(lp.level)}
        <span className="hud-meter mt-1 !h-1.5 w-24 xl:w-28">
          <span className="bg-[#2457cb]" style={{ width: `${Math.round(lp.fraction * 100)}%` }} />
        </span>
      </span>
      <span className="text-[10px] font-bold text-[#5b6980] tabular-nums">
        {lp.into}/{lp.needed} XP
      </span>
    </div></HudSlot>
  );
}
