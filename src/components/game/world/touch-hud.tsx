"use client";

import { useEffect, useState, type ReactNode } from "react";

import { ArrowUp, Briefcase, Coins, Footprints, Menu, Smartphone, SmilePlus } from "lucide-react";

import { AvatarFigure } from "@/components/game/avatar";
import type { Avatar } from "@/game/core/cosmetics";
import { gameDateAt } from "@/game/core/game-clock";
import { nativeFeel } from "@/lib/native-feel";
import { cn } from "@/lib/utils";

import "./touch-hud.css";

/** The game clock, ticking on its own so the whole city screen need not redraw. */
function Clock() {
  const [now, setNow] = useState(() => gameDateAt());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(gameDateAt()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <span className="ml-1 tabular-nums">{now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })}</span>;
}

/** A round glass button. `size`: how big a target the thumb gets. */
function Round({ label, onPress, size = "md", tone, pressed, children }: { label: string; onPress: () => void; size?: "sm" | "md" | "lg"; tone?: "gold" | "on"; pressed?: boolean; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} aria-pressed={pressed} className={cn("touch-round", `touch-round--${size}`, tone && `touch-round--${tone}`)}
      // Fires as the finger lands: a jump that waits for the finger to lift feels broken.
      onPointerDown={(e) => { if (e.pointerType !== "mouse") { e.preventDefault(); nativeFeel("tap"); onPress(); } }}
      onClick={(e) => { if (e.detail === 0 || (e.nativeEvent as PointerEvent).pointerType === "mouse") onPress(); }}>
      {children}
    </button>
  );
}

/**
 * The controls on a phone or tablet: who you are top left, places to go top right, the stick under
 * the left thumb and moves in an arc under the right. The web version keeps its own toolbar.
 */
export function TouchHud({ avatar, username, clout, onFoot, job, onLife, onJobs, onPhone, onMenu }: {
  avatar: Avatar; username: string; clout: number; onFoot: boolean; job: string | null;
  onLife: () => void; onJobs: () => void; onPhone: () => void; onMenu: () => void;
}) {
  const [running, setRunning] = useState(false);
  const run = () => setRunning((on) => { window.dispatchEvent(new CustomEvent("illumed:run", { detail: !on })); return !on; });
  return (
    <>
      <button type="button" onClick={onLife} aria-label={`${username}. ${clout} Clout. Open My life`} className="touch-me">
        <span className="touch-me__face" aria-hidden><AvatarFigure avatar={avatar} size={56} headOnly still showPet={false} title="" /></span>
        <span className="min-w-0 text-left">
          <span className="block max-w-[8.5rem] truncate text-[13px] leading-tight font-bold">{username}</span>
          <span className="flex items-center gap-1 text-[12px] leading-tight font-semibold text-white/80"><Coins className="size-3.5 text-[#ffcf4a]" aria-hidden />{clout.toLocaleString("en-GB")}<Clock /></span>
        </span>
      </button>
      <div className="touch-top">
        <button type="button" onClick={onJobs} className={cn("touch-pill", job && "touch-pill--working")}><Briefcase className="size-[18px]" aria-hidden />{job ?? "Jobs"}</button>
        <Round label="Open your game phone" size="sm" onPress={onPhone}><Smartphone className="size-5" aria-hidden /></Round>
        <Round label="Game menu" size="sm" onPress={onMenu}><Menu className="size-5" aria-hidden /></Round>
      </div>
      {onFoot && (
        <div className="touch-moves">
          <Round label="Emotes and phrases" onPress={() => window.dispatchEvent(new Event("illumed:emotes"))}><SmilePlus className="size-6" aria-hidden /></Round>
          <Round label={running ? "Stop running" : "Run"} pressed={running} tone={running ? "on" : undefined} onPress={run}><Footprints className="size-6" aria-hidden /></Round>
          <Round label="Jump. Tap again in the air to flip" size="lg" tone="gold" onPress={() => window.dispatchEvent(new Event("illuminated:jump"))}><ArrowUp className="size-9" strokeWidth={3} aria-hidden /></Round>
        </div>
      )}
    </>
  );
}
