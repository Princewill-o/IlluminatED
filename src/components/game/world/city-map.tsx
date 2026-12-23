"use client";

import { useEffect, useMemo, useRef } from "react";

import { ArrowUp, Maximize2 } from "lucide-react";

import { PLAYER } from "./art";
import { HudSlot } from "./hud";
import { paintMap } from "./location-map";

import { KIND, placesFor, type Place, type PlaceKind } from "@/game/core/map-guide";
import type { WorldNavigation } from "@/game/core/navigation";
import { CITY, TILE, type WorldMap } from "@/game/core/world";

/**
 * London map: a minimap that follows you, and a full map with every station,
 * bus stop, bike dock, job and venue. Pick a place (or a task) to set a
 * waypoint; an arrow and distance then guide you there.
 */
export { placesFor, type Place, type PlaceKind } from "@/game/core/map-guide";
export const PLACES = placesFor(CITY);

/** Where a task sends you: the nearest matching place. */
export function placeForTask(tag: string, title: string): PlaceKind | null {
  const t = `${tag} ${title}`.toLowerCase();
  if (t.includes("bus")) return "bus";
  if (t.includes("study") || t.includes("learn")) return "study";
  if (t.includes("job") || t.includes("shift")) return "job";
  if (t.includes("arcade") || t.includes("game")) return "games";
  if (t.includes("homework")) return "home";
  return null;
}

export const nearest = (kind: PlaceKind, places: Place[] = PLACES) =>
  places.filter((p) => p.kind === kind).sort((a, b) => Math.hypot(a.x - PLAYER.x, a.y - PLAYER.y) - Math.hypot(b.x - PLAYER.x, b.y - PLAYER.y))[0] ?? null;

export { LocationMap as CityMap } from "./location-map";

/** Small map that follows you, with your heading, nearby places and the way to your waypoint. */
export function MiniMap({ map, waypoint, navigation = null, onOpen, onArrive, searchArea }: { navigation?: WorldNavigation | null; searchArea?: { origin: { x: number; y: number }; radius: number } | null; map: WorldMap; waypoint: Place | null; onOpen: () => void; onArrive: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const arrow = useRef<HTMLDivElement>(null);
  const dist = useRef<HTMLSpanElement>(null);
  const places = useMemo(() => placesFor(map), [map]);
  // The whole town is painted once; each redraw only copies the part around you.
  const base = useRef<{ map: WorldMap; image: HTMLCanvasElement } | null>(null);
  const live = useRef({ waypoint, navigation, searchArea, onArrive });
  live.current = { waypoint, navigation, searchArea, onArrive };
  useEffect(() => {
    let raf = 0, last = "", lastAt = 0, heading = 0, px = PLAYER.x, py = PLAYER.y;
    const S = 6;
    if (base.current?.map !== map) {
      const image = document.createElement("canvas");
      image.width = map.cols * S; image.height = map.rows * S;
      const ctx = image.getContext("2d");
      if (ctx) paintMap(ctx, map, S, false);
      base.current = { map, image };
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const c = canvas.current;
      if (!c || now - lastAt < 90) return;
      lastAt = now;
      const { waypoint: goal, navigation: nav, searchArea: search, onArrive: arrived } = live.current;
      if (Math.hypot(PLAYER.x - px, PLAYER.y - py) > 1.5) { heading = Math.atan2(PLAYER.y - py, PLAYER.x - px); px = PLAYER.x; py = PLAYER.y; }
      if (goal) {
        const dx = goal.x - PLAYER.x, dy = goal.y - PLAYER.y;
        if (arrow.current) arrow.current.style.transform = `rotate(${Math.atan2(dy, dx) + Math.PI / 2}rad)`;
        // Rough metres: a tile is about 8 m of London.
        if (!nav && Math.hypot(dx, dy) < TILE * 1.6) arrived();
        const text = nav ? `${nav.metres} m${nav.driving ? " · park & walk" : ""}` : `${Math.round((Math.hypot(dx, dy) / TILE) * 8)} m`;
        if (dist.current && dist.current.textContent !== text) dist.current.textContent = text;
      }
      const size = c.clientWidth, ratio = Math.min(2, window.devicePixelRatio || 1);
      const key = `${Math.round(PLAYER.x / 3)}|${Math.round(PLAYER.y / 3)}|${heading.toFixed(1)}|${goal?.id}|${nav?.points.length}|${size}|${search?.radius}`;
      if (key === last || !size) return;
      last = key;
      if (c.width !== Math.round(size * ratio)) c.width = c.height = Math.round(size * ratio);
      const ctx = c.getContext("2d")!;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const ox = size / 2 - (PLAYER.x / TILE) * S, oy = size / 2 - (PLAYER.y / TILE) * S;
      const at = (x: number, y: number): [number, number] => [ox + (x / TILE) * S, oy + (y / TILE) * S];
      ctx.fillStyle = "#cfe0c3"; ctx.fillRect(0, 0, size, size);
      ctx.drawImage(base.current!.image, ox, oy);
      if (search) {
        const [x, y] = at(search.origin.x, search.origin.y);
        ctx.beginPath(); ctx.arc(x, y, (search.radius / TILE) * S, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(224,74,63,.2)"; ctx.fill(); ctx.strokeStyle = "#e04a3f"; ctx.lineWidth = 2; ctx.stroke();
      }
      if (nav && nav.points.length > 1) for (const [width, colour] of [[6, "#fff"], [3.5, "#e0218a"]] as const) {
        ctx.beginPath(); nav.points.forEach((p, i) => { const [x, y] = at(p.x, p.y); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
        ctx.lineWidth = width; ctx.strokeStyle = colour; ctx.lineJoin = ctx.lineCap = "round"; ctx.stroke();
      }
      for (const p of places) {
        const [x, y] = at(p.x, p.y);
        if (x < -6 || y < -6 || x > size + 6 || y > size + 6) continue;
        ctx.beginPath(); ctx.arc(x, y, p.kind === "bus" || p.kind === "bike" ? 2.6 : 4.2, 0, Math.PI * 2);
        ctx.fillStyle = KIND[p.kind].colour; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#fff"; ctx.stroke();
      }
      if (goal) {
        // Held at the rim when it's out of view, so it always points the way.
        let [x, y] = at(goal.x, goal.y);
        const edge = size / 2 - 10, k = Math.max(Math.abs(x - size / 2), Math.abs(y - size / 2)) / edge;
        if (k > 1) { x = size / 2 + (x - size / 2) / k; y = size / 2 + (y - size / 2) / k; }
        ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fillStyle = "#e0218a"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = "#fff"; ctx.stroke();
      }
      ctx.save(); ctx.translate(size / 2, size / 2); ctx.rotate(heading);
      ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, 6.5); ctx.lineTo(-3, 0); ctx.lineTo(-6, -6.5); ctx.closePath();
      ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.strokeStyle = "#fff"; ctx.stroke(); ctx.fillStyle = "#2457cb"; ctx.fill(); ctx.restore();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [map, places]);
  return (
    <HudSlot area="tr" order={60}><button type="button" onClick={onOpen} aria-label="Open the map" title="Map" className="hud-card relative block overflow-hidden !border-[3px] !border-white">
      <canvas ref={canvas} className="block size-[84px] sm:size-[124px] xl:size-[148px] [@media(max-height:560px)]:size-[84px]" aria-hidden />
      <span className="absolute right-1 bottom-1 grid size-6 place-items-center rounded-lg bg-white text-[#14233b] shadow">
        <Maximize2 className="size-3.5" aria-hidden />
      </span>
      {waypoint && (
        <span className="flex max-w-[84px] items-center justify-center gap-1.5 bg-white px-1.5 py-1 text-xs font-black sm:max-w-[124px] xl:max-w-[148px]">
          <span ref={arrow} className="inline-block text-[#e0218a]">
            <ArrowUp className="size-3.5" strokeWidth={3} aria-hidden />
          </span>
          <span className="hidden min-w-0 truncate sm:inline">{waypoint.name}</span>
          <span ref={dist} className="shrink-0 text-[#5b6980] tabular-nums" />
        </span>
      )}
    </button></HudSlot>
  );
}
