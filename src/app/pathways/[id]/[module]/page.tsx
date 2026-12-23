import Link from "next/link";
import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { Lesson } from "@/components/pathways/lesson";
import { ModuleWork } from "@/components/pathways/module-work";
import { pathwayById } from "@/lib/illum-world/pathways";
import { loadPathwayProgress, ukDate, ukDateTime } from "@/lib/illum-world/pathways/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string; module: string }> }): Promise<Metadata> {
  const { id, module } = await params;
  const m = pathwayById(id)?.modules.find(x => x.id === module);
  return m ? { title: `Week ${m.week}: ${m.title}` } : {};
}

export default async function ModulePage({ params }: { params: Promise<{ id: string; module: string }> }) {
  const { id, module: moduleId } = await params;
  const p = pathwayById(id);
  const index = p?.modules.findIndex(m => m.id === moduleId) ?? -1;
  if (!p || index < 0) notFound();
  const m = p.modules[index];
  const progress = await loadPathwayProgress(p);
  const state = progress.modules[index];
  const prev = p.modules[index - 1];
  const next = p.modules[index + 1];
  return <div className="site-page mx-auto max-w-3xl px-5 pt-10">
    <Link href={`/pathways/${p.id}`} className="site-link">{p.title} pathway</Link>
    <div className="mt-5 flex gap-1.5" aria-hidden>{p.modules.map((x, i) => <span key={x.id} className={`h-2 flex-1 rounded-[4px] ${i < index ? "bg-[var(--site-accent)]" : i === index ? "bg-[#ffd23f] ring-2 ring-[#1d1a4a]" : "bg-[var(--site-rule)]"}`} />)}</div>
    <p className="site-soft mt-4">Week {m.week} of {p.weeks}, about {m.hours} hours</p>
    <h1 className="site-h1-sm mt-2 !text-[clamp(2rem,1.5rem+2.2vw,3.1rem)]">{m.title}</h1>
    {state.status === "done" && <p role="status" className="mt-4 rounded-2xl bg-emerald-50 p-4 font-bold dark:bg-emerald-400/10">You completed this module on {ukDate(state.completedAt!)}.</p>}
    {state.status === "waiting" && <p role="status" className="mt-4 rounded-2xl bg-amber-50 p-4 dark:bg-amber-400/10"><strong>Opens {ukDateTime(state.opensAt!)}.</strong> Modules open 20 hours apart so each week has time to sink in. You can read and practise now.</p>}
    <section className="mt-7 rounded-[1.125rem] bg-[var(--site-tint)] p-5 sm:p-6" aria-labelledby="outcomes-title"><h2 id="outcomes-title" className="text-xl">By the end of this week you can</h2><ul className="mt-2 list-disc pl-6">{m.outcomes.map(o => <li key={o}>{o}</li>)}</ul></section>
    <section className="mt-14" aria-labelledby="lesson-title"><h2 id="lesson-title" className="mb-4 text-3xl">Lesson</h2><Lesson blocks={m.lesson} /></section>
    <section className="mt-14" aria-labelledby="study-title">
      <h2 id="study-title" className="text-3xl">Go deeper this week</h2>
      <p className="mt-1 site-soft">Free courses from trusted providers. They count towards this week’s hours, and their own certificates are a bonus.</p>
      <ul className="mt-4 divide-y-2 divide-[var(--site-rule)] border-y-2 border-[var(--site-rule)]">{m.resources.map(r => <li key={r.url} className="py-5">
        <a href={r.url} target="_blank" rel="noopener noreferrer" className="site-link !min-h-0 text-lg">{r.title}<span className="sr-only"> (opens in a new tab)</span></a>
        <p className="text-sm">{r.provider}, {r.time}, {r.cost}</p><p className="mt-2"><span className="font-bold">This week: </span>{r.use}</p>
        <p className="mt-1 site-soft text-sm">Link checked {ukDate(`${r.checked}T12:00:00Z`)}</p>
      </li>)}</ul>
    </section>
    <div className="mt-12"><ModuleWork pathwayId={p.id} module={m} canSubmit={state.status === "open"} signInHref={`/sign-in?next=${encodeURIComponent(`/pathways/${p.id}/${m.id}`)}`} /></div>
    <nav aria-label="Modules" className="mt-12 flex justify-between gap-4 border-t-2 border-[var(--site-rule)] pt-4">
      {prev ? <Link href={`/pathways/${p.id}/${prev.id}`} className="site-link">Back to week {prev.week}</Link> : <span />}
      {next ? <Link href={`/pathways/${p.id}/${next.id}`} className="site-link">Next: week {next.week}</Link> : <Link href={`/pathways/${p.id}`} className="site-link">Certificate</Link>}
    </nav>
  </div>;
}
