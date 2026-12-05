import Link from "next/link";

import { ArrowRight, Clock3, GraduationCap, Zap } from "lucide-react";
import type { Metadata } from "next";

import { RoleLogo } from "@/components/world/role-logo";
import { LIVE_SCENARIOS, liveHref, scenarioMinutes } from "@/lib/illum-world/live";
import { pathwayHours, PATHWAYS } from "@/lib/illum-world/pathways";
import { roleContract } from "@/lib/illum-world/role-contracts";

export const metadata: Metadata = {
  title: "Career pathways",
  description: "Multi-week career pathways that teach real skills, with lessons, practice, projects and a live workplace simulation, plus quick live simulations to try a job in about 30 minutes.",
  alternates: { canonical: "/pathways" },
};

const frame = "rounded-3xl border-2 border-[#1d1a4a] bg-white p-6 shadow-[4px_4px_0_#1d1a4a] dark:border-violet-300 dark:bg-[#201b49]";

export default function PathwaysPage() {
  return <main className="mx-auto max-w-6xl px-5 py-12 text-[#1d1a4a] dark:text-white">
    <header className="max-w-3xl">
      <p className="text-sm font-black uppercase tracking-widest text-[#5141b5] dark:text-violet-300">IllumWorld learning</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-6xl">Try a job in 30 minutes. Learn it properly in 8 weeks.</h1>
      <p className="mt-5 text-lg leading-8">There are two sizes of course. A <strong>live simulation</strong> lets you experience a working day. A <strong>career pathway</strong> teaches the skills over several weeks, with lessons, practice, projects and the simulation as your final test.</p>
    </header>

    <section className="mt-10 grid gap-5 md:grid-cols-2" aria-label="Course sizes">
      <div className={frame}><Zap className="size-7 text-amber-500" aria-hidden /><h2 className="mt-3 text-2xl font-black">Small course job: live simulation</h2>
        <ul className="mt-3 space-y-1.5"><li>About 25–35 minutes</li><li>A simulated working day with your manager and team</li><li>Real material, decisions and a written deliverable</li><li>Certificate of completion</li></ul>
        <p className="mt-3 text-sm">Best for: finding out whether you’d enjoy the job.</p></div>
      <div className={frame}><GraduationCap className="size-7 text-[#5141b5]" aria-hidden /><h2 className="mt-3 text-2xl font-black">Big course job: career pathway</h2>
        <ul className="mt-3 space-y-1.5"><li>6–10 weeks at about 5 hours a week</li><li>Weekly lessons, marked practice and free courses from The Open University, Harvard and others</li><li>A project every week and a capstone of your own</li><li>Career Pathway certificate: modules can’t be rushed, and you need a minimum number of weeks</li></ul>
        <p className="mt-3 text-sm">Best for: building skills you can show an employer, college or university.</p></div>
    </section>

    <section className="mt-14" aria-labelledby="big-title">
      <h2 id="big-title" className="text-3xl font-black">Career pathways</h2>
      <ul className="mt-5 grid gap-5 md:grid-cols-2">{PATHWAYS.map(p => <li key={p.id}><Link href={`/pathways/${p.id}`} className={`${frame} group flex h-full flex-col`}>
        <div className="flex items-center gap-4"><RoleLogo roleId={p.role} /><div><p className="text-sm font-bold text-[#5141b5] dark:text-violet-300">{p.level}</p>
        <h3 className="mt-1 text-2xl font-black">{p.title}</h3></div></div>
        <p className="mt-2 flex-1 leading-7">{p.summary}</p>
        <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold"><span className="inline-flex items-center gap-1"><Clock3 className="size-4" aria-hidden />{p.weeks} weeks · {p.hoursPerWeek}</span><span>About {pathwayHours(p)} hours</span><span>{p.modules.length} modules</span></p>
        <span className="mt-4 inline-flex items-center gap-2 font-bold text-[#5141b5] dark:text-violet-300">See the full programme <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden /></span>
      </Link></li>)}</ul>
      <p className="mt-4 text-sm">More pathways are being written. Each one is built around a live simulation and researched free courses.</p>
    </section>

    <section className="mt-14" aria-labelledby="small-title">
      <h2 id="small-title" className="text-3xl font-black">Live simulations</h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{LIVE_SCENARIOS.map(s => { const c = roleContract(s.role); return c && <li key={s.role}><Link href={liveHref(s.role)} className={`${frame} block h-full p-5`}>
        <RoleLogo roleId={s.role} workplace={c.workplace} size="sm" className="mb-3" /><h3 className="text-lg font-black">{c.title}</h3><p className="mt-1 text-sm">{c.workplace}</p><p className="mt-3 text-sm font-bold">About {scenarioMinutes(s)} minutes</p>
      </Link></li>; })}</ul>
      <Link href="/world/contracts" className="mt-5 inline-flex min-h-11 items-center gap-2 font-bold underline">See all simulations <ArrowRight className="size-4" aria-hidden /></Link>
    </section>
  </main>;
}
