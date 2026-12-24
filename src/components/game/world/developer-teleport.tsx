"use client";

import { useState } from "react";

import { MapPinned, X } from "lucide-react";

import { HudSlot } from "./hud";

export type TeleportDestination = { id: string; label: string; mapId: string; x: number; y: number };

export function DeveloperTeleport({ destinations, onTeleport }: {
  destinations: TeleportDestination[];
  onTeleport: (destination: TeleportDestination) => void;
}) {
  const [open, setOpen] = useState(false);
  return <HudSlot area="tr-tools" order={10} className="static"><div onPointerDown={event => event.stopPropagation()}>
    <button type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-label="Developer teleport" title="Developer teleport" className="hud-btn"><MapPinned size={18} aria-hidden/></button>
    {open && <section aria-label="Developer teleport destinations" className="hud-pop top-[calc(100%+8px)] right-0 w-64 p-3">
      <div className="mb-2 flex items-center justify-between"><p className="text-xs font-black uppercase tracking-wider text-violet-800">Jump to a feature</p><button type="button" onClick={() => setOpen(false)} aria-label="Close teleport list" className="rounded-full p-1 hover:bg-violet-100"><X size={16}/></button></div>
      <div className="max-h-[55dvh] space-y-1 overflow-y-auto">{destinations.map(destination => <button key={destination.id} type="button" onClick={() => { onTeleport(destination); setOpen(false); }} className="block w-full rounded-xl px-3 py-2 text-left text-sm font-bold hover:bg-violet-100">{destination.label}</button>)}</div>
      <p className="mt-2 border-t border-violet-100 pt-2 text-[10px] leading-relaxed text-violet-800">Jump between available places to explore the city.</p>
    </section>}
  </div></HudSlot>;
}
