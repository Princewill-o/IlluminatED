"use client";

import { useState } from "react";

import Link from "next/link";

import { ArrowRight } from "lucide-react";

export type BoardRow = { id: string; name: string; blurb: string; count: number; colour: string; icon: React.ReactNode; panel: React.ReactNode };

/** The city's directory, like the board in a building's lobby. Pointing at a district shows some of its jobs. */
export function DistrictBoard({ rows }: { rows: BoardRow[] }) {
  const [at, setAt] = useState(0);
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
      <ul className="overflow-hidden rounded-[1.125rem] bg-[#1d1a4a] py-2 text-white dark:bg-[#17153f] dark:ring-2 dark:ring-[var(--site-rule)]">
        {rows.map((r, i) => (
          <li key={r.id} className="border-b border-white/12 last:border-0">
            <Link
              href={`/world/contracts?district=${r.id}`}
              onPointerEnter={() => setAt(i)}
              onFocus={() => setAt(i)}
              data-on={i === at}
              className="group flex min-h-14 items-center gap-4 px-4 py-2 transition-colors focus-visible:!outline-[#ffd23f] focus-visible:-outline-offset-4 sm:px-6 lg:data-[on=true]:bg-white/12"
            >
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg text-white" style={{ backgroundColor: r.colour }}>{r.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="site-display block text-lg leading-tight sm:text-xl">{r.name}</span>
                <span className="block text-sm text-white/80">{r.blurb}</span>
              </span>
              <span className="shrink-0 text-right tabular-nums"><span className="font-bold">{r.count}</span><span className="sr-only sm:not-sr-only"> roles</span></span>
              <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <div className="day-stack hidden content-start lg:sticky lg:top-28 lg:grid lg:self-start">
        {rows.map((r, i) => <div key={r.id} className="day-layer" data-on={i === at} inert={i !== at}><div className="day-arrive">{r.panel}</div></div>)}
      </div>
    </div>
  );
}
