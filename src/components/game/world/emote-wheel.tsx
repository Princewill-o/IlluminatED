"use client";

import { useEffect, useMemo, useState } from "react";

import Image from "next/image";

import { ChevronLeft, ChevronRight, Lock, X } from "lucide-react";

import { usePass } from "@/components/game/season/pass-store";
import { EMOTE_LIST, type Emote } from "@/game/core/emotes";
import { claimedEmotes } from "@/game/core/season";
import { EMOTES, PHRASES } from "@/game/core/world";

const PER_PAGE = 8;
const LAST_PAGE = "illumed:emote-page";

/** The emote wheel: eight moves round a dial, number keys 1 to 8, arrows for more, and the set phrases underneath. */
export function EmoteWheel({ userId, onSay, onClose }: { userId: string; onSay: (id: string) => void; onClose: () => void }) {
  const { pass } = usePass(userId);
  const won = useMemo(() => new Set(claimedEmotes(pass).map((l) => l.toLowerCase())), [pass]);
  const open = (e: Emote) => !e.season || won.has(e.label.toLowerCase());
  const pages = Math.ceil(EMOTE_LIST.length / PER_PAGE);
  const [page, setPage] = useState(0);
  const [over, setOver] = useState<Emote | null>(null);
  useEffect(() => { try { setPage(Math.min(pages - 1, Number(sessionStorage.getItem(LAST_PAGE)) || 0)); } catch { /* Starts on the first page. */ } }, [pages]);
  const turn = (by: number) => { setOver(null); setPage((p) => { const next = (p + by + pages) % pages; try { sessionStorage.setItem(LAST_PAGE, String(next)); } catch { /* Not remembered. */ } return next; }); };
  const shown = EMOTE_LIST.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
  const doIt = (e: Emote) => {
    if (!open(e)) { setOver(e); return; }
    window.dispatchEvent(new CustomEvent("illumed:emote", { detail: { id: e.id } }));
    onClose();
  };
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]")) return;
      if (event.key === "Escape") { event.stopPropagation(); onClose(); return; }
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); event.stopPropagation(); turn(event.key === "ArrowRight" ? 1 : -1); return; }
      const n = Number(event.key);
      if (n >= 1 && n <= shown.length) { event.preventDefault(); event.stopPropagation(); doIt(shown[n - 1]); }
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  });
  return (
    <div className="emote-wheel" role="dialog" aria-label="Emotes" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="emote-wheel__dial" key={page}>
        {shown.map((e, i) => {
          const a = (i / PER_PAGE) * Math.PI * 2 - Math.PI / 2, can = open(e);
          return (
            <button key={e.id} type="button" onClick={() => doIt(e)} onPointerEnter={() => setOver(e)} onFocus={() => setOver(e)} aria-label={can ? e.label : `${e.label}, a Season Pass reward`}
              className="emote-wheel__slot" data-locked={!can || undefined}
              style={{ left: `${50 + Math.cos(a) * 38}%`, top: `${50 + Math.sin(a) * 38}%`, animationDelay: `${i * 22}ms` }}>
              <Image src={`/emotes/${e.id}.webp`} alt="" width={72} height={72} unoptimized draggable={false} />
              <span className="emote-wheel__name" aria-hidden>{e.label}</span>
              <span className="emote-wheel__key" aria-hidden>{can ? i + 1 : <Lock className="size-3" />}</span>
            </button>
          );
        })}
        <div className="emote-wheel__middle">
          <p className="text-lg leading-tight font-extrabold">{over?.label ?? "Emotes"}</p>
          <p className="mt-0.5 text-xs font-semibold text-[#5b6980]">{over && !open(over) ? "Win it on the Season Pass" : over?.loop ? "Keeps going until you move" : over ? "Plays once" : `${page + 1} of ${pages}`}</p>
          <div className="mt-1.5 flex justify-center gap-1">
            <button type="button" onClick={() => turn(-1)} aria-label="Previous emotes" className="emote-wheel__turn"><ChevronLeft className="size-5" /></button>
            <button type="button" onClick={onClose} aria-label="Close emotes" className="emote-wheel__turn"><X className="size-4" /></button>
            <button type="button" onClick={() => turn(1)} aria-label="More emotes" className="emote-wheel__turn"><ChevronRight className="size-5" /></button>
          </div>
        </div>
      </div>
      <div className="emote-wheel__say">
        {[...EMOTES.map((e) => ({ id: e.id as string, text: e.label as string })), ...PHRASES.map((p) => ({ id: p.id as string, text: p.text as string }))].map((p) => (
          <button key={p.id} type="button" onClick={() => { onSay(p.id); onClose(); }}>{p.text}</button>
        ))}
      </div>
    </div>
  );
}
