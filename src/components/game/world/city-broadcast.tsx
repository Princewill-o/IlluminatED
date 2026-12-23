"use client";

import { useEffect, useState } from "react";

import { Newspaper } from "lucide-react";

import { HudSlot } from "./hud";

export interface CityHeadline { title: string; url: string; published: string | null }
export function useCityNews() {
  const [headlines, setHeadlines] = useState<CityHeadline[]>([]);
  const [updated, setUpdated] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const refresh = async () => {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/city-news", { signal: controller.signal });
        if (!response.ok) throw new Error("Unavailable");
        const data = await response.json();
        setHeadlines(Array.isArray(data.headlines) ? data.headlines : []);
        setUpdated(data.updated); setOffline(false);
      } catch { if (!controller.signal.aborted) setOffline(true); }
    };
    void refresh();
    const timer = setInterval(() => void refresh(), 900_000);
    document.addEventListener("visibilitychange", refresh);
    return () => { controller.abort(); clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, []);
  return { headlines, updated, offline };
}

export function CityBroadcast({ headlines, updated, offline }: ReturnType<typeof useCityNews>) {
  const [open, setOpen] = useState(false);
  return <HudSlot area="tr-tools" order={4} className="static">
    <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label="City broadcast: news and announcements" title="City news" className="hud-btn"><Newspaper className="size-[18px]" aria-hidden /></button>
    {open && <section aria-label="City broadcast" className="hud-pop top-[calc(100%+8px)] right-0 w-[min(320px,82vw)] overflow-hidden">
      <p className="px-4 pt-3 text-sm font-black">City broadcast</p>
      <div className="max-h-[44dvh] space-y-2 overflow-y-auto px-4 pt-1 pb-4 text-xs">
        <p className="text-[#5b6980]">{offline ? "Feed unavailable · retrying automatically" : updated ? `Checked ${new Date(updated).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}` : "Connecting to the newsroom…"}</p>
        {headlines.map(item => <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer" className="block rounded-xl bg-[#eef3fb] p-3 font-semibold hover:bg-[#dde8fb]">{item.title}<span className="mt-1 block text-[11px] text-[#5b6980]">GOV.UK · {item.published ? new Date(item.published).toLocaleDateString("en-GB") : "Announcement"}</span></a>)}
        <p>Visit company offices to start a shift. Walk to a terminal to begin work.</p>
        <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/" target="_blank" rel="noopener noreferrer" className="block text-[11px] text-[#5b6980] underline">Contains public sector information licensed under OGL v3.0</a>
      </div>
    </section>}
  </HudSlot>;
}
