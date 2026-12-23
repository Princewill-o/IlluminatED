import Link from "next/link";

import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";

import { HoursGrid } from "@/components/site/hours-grid";
import { RoleLogo } from "@/components/world/role-logo";
import { LIVE_SCENARIOS, scenarioMinutes } from "@/lib/illum-world/live";
import { pathwayHours, PATHWAYS } from "@/lib/illum-world/pathways";
import { roleContract } from "@/lib/illum-world/role-contracts";

export const metadata: Metadata = {
  title: "Career pathways",
  description: "Multi-week career pathways that teach real skills, with lessons, practice, projects and a live workplace simulation, plus quick live simulations to try a job in about 30 minutes.",
  alternates: { canonical: "/pathways" },
};

const WHATS_IN = [
  ["Every week", "A lesson, marked practice, a free course from a provider such as The Open University or Harvard, and a project."],
  ["At the end", "A capstone of your own and a live simulation of a working day in the role."],
  ["To pass", "Every module, the simulation and a minimum number of weeks. It can’t be rushed, which is what makes it worth showing."],
];

export default function PathwaysPage() {
  return <div className="site-page">
    <header className="site-wrap grid gap-5 pt-12 pb-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14 lg:pt-16">
      <h1 className="site-h1-sm">Learn a job properly, a week at a time</h1>
      <div className="self-end">
        <p className="site-lead">Career pathways teach the skills behind a role over 8 to 10 weeks. Free, from beginner level, at about 5 hours a week.</p>
        <Link href="#simulations" className="site-link mt-2">Only have 30 minutes? Try a live simulation</Link>
      </div>
    </header>

    <section className="site-wrap" aria-label="Career pathways">
      <ul>{PATHWAYS.map((p) => <li key={p.id} className="border-t-2 border-[var(--site-rule)] py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <div className="flex items-start gap-5"><RoleLogo roleId={p.role} /><div><h2 className="text-3xl leading-tight sm:text-4xl">{p.title}</h2><p className="site-soft mt-1">{p.level.replace(" · ", ", ")}</p></div></div>
            <p className="mt-5 max-w-xl text-lg leading-relaxed">{p.summary}</p>
            <Link href={`/pathways/${p.id}`} className="site-btn mt-6">See the {p.weeks}-week programme <ArrowRight className="size-4" aria-hidden /></Link>
          </div>
          <div className="self-end"><HoursGrid hours={p.modules.map((m) => m.hours)} label={`Study hours by week for ${p.title}: ${p.modules.map((m) => `week ${m.week}, ${m.hours} hours`).join("; ")}`} /><p className="mt-2 text-sm"><span className="font-bold">About {pathwayHours(p)} hours over {p.weeks} weeks.</span> Each block is an hour.</p></div>
        </div>
      </li>)}</ul>
    </section>

    <section className="bg-[#1d1a4a] text-white dark:bg-[#121036]" aria-labelledby="inside-title">
      <div className="site-wrap py-16 lg:py-20">
        <h2 id="inside-title" className="site-h2 max-w-2xl">What’s in a pathway</h2>
        <dl className="mt-8 grid gap-8 md:grid-cols-3 md:gap-12">{WHATS_IN.map(([k, v]) => <div key={k} className="border-t-4 border-[#ffd23f] pt-4"><dt className="site-h3">{k}</dt><dd className="mt-2 leading-relaxed text-white/85">{v}</dd></div>)}</dl>
      </div>
    </section>

    <section id="simulations" className="site-wrap scroll-mt-28 pt-16 lg:pt-20" aria-labelledby="small-title">
      <h2 id="small-title" className="site-h2">Try the job first</h2>
      <p className="site-lead mt-4">Each pathway has a live simulation you can do any time. It’s one working day in about half an hour, with its own certificate.</p>
      <ul className="mt-8 grid gap-x-12 md:grid-cols-2">{LIVE_SCENARIOS.map((s) => { const c = roleContract(s.role); return c && <li key={s.role} className="border-t-2 border-[var(--site-rule)]"><Link href={`/world/contracts/${s.role}`} className="site-row -mx-3 flex min-h-20 items-center gap-4 rounded-xl px-3 py-3">
        <RoleLogo roleId={s.role} workplace={c.workplace} size="sm" /><span className="min-w-0 flex-1"><h3 className="text-lg font-bold">{c.title}</h3><span className="site-soft text-sm">{c.workplace}, about {scenarioMinutes(s)} minutes</span></span><ArrowRight className="site-go size-5 shrink-0" aria-hidden />
      </Link></li>; })}</ul>
      <Link href="/world/contracts" className="site-link mt-4">See every role you can try</Link>
    </section>
  </div>;
}
