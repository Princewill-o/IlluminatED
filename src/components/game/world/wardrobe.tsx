"use client";

import { useEffect, useRef, useState } from "react";

import { Shirt, X } from "lucide-react";

import { loadWardrobe } from "@/app/games/actions";
import { Locker } from "@/components/game/locker";
import { type Avatar, COSMETICS, isFree } from "@/game/core/cosmetics";

type Stock = { avatar: Avatar; owned: string[]; clout: number; ready: boolean };

/** The wardrobe, opened over the game: your character in the world changes the moment you save. */
export function Wardrobe({ avatar, userId, localPreview = false, onWear, onWallet, onClose }: {
  avatar: Avatar; userId: string; localPreview?: boolean;
  onWear: (avatar: Avatar) => void; onWallet: (clout: number) => void; onClose: () => void;
}) {
  const [stock, setStock] = useState<Stock | null>(localPreview ? { avatar, owned: COSMETICS.filter(isFree).map((c) => c.id), clout: 0, ready: false } : null);
  const [error, setError] = useState<string | null>(null), [tries, setTries] = useState(0);
  const panel = useRef<HTMLElement>(null), close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (localPreview) return;
    let gone = false;
    setError(null);
    loadWardrobe().then((r) => { if (gone) return; if (r.ok) setStock(r); else setError(r.error); }).catch(() => { if (!gone) setError("Your clothes didn't load. Check your connection and try again."); });
    return () => { gone = true; };
  }, [localPreview, tries]);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    // Keys pressed in here belong to the wardrobe, not to your legs.
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); close.current(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const stops = [...panel.current.querySelectorAll<HTMLElement>("button:not(:disabled), input, select, a[href]")].filter((el) => el.offsetParent);
      const first = stops[0], last = stops[stops.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last?.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    window.addEventListener("keydown", key, true);
    return () => { window.removeEventListener("keydown", key, true); before?.focus?.(); };
  }, []);
  return (
    <div className="wardrobe" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section ref={panel} role="dialog" aria-modal="true" aria-label="Wardrobe" tabIndex={-1} className="wardrobe__window outline-none">
        <header className="flex shrink-0 items-center gap-3 bg-[#2457cb] px-4 py-2.5 text-white sm:px-5">
          <Shirt className="size-5" aria-hidden />
          <h2 className="flex-1 text-lg font-extrabold">Wardrobe</h2>
          <button type="button" onClick={onClose} aria-label="Close wardrobe" className="grid size-11 place-items-center rounded-xl transition hover:bg-white/15 active:scale-95"><X className="size-5" aria-hidden /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5">
          {error ? (
            <div role="alert" className="grid h-full place-content-center justify-items-center gap-3 text-center"><p className="font-bold">{error}</p><button type="button" onClick={() => setTries((n) => n + 1)} className="h-11 rounded-xl bg-[#2457cb] px-5 font-extrabold text-white">Try again</button></div>
          ) : !stock ? (
            <p role="status" className="grid h-full place-items-center font-bold text-muted-foreground">Opening your wardrobe…</p>
          ) : (
            <Locker inGame initialAvatar={stock.avatar} initialOwned={stock.owned} initialClout={stock.clout} canSave={stock.ready} userId={userId} localPreview={localPreview} onSaved={onWear} onClout={onWallet} />
          )}
        </div>
      </section>
    </div>
  );
}
