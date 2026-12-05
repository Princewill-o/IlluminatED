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
  return <main className="mx-auto max-w-3xl px-5 py-12 text-[#1d1a4a] dark:text-white">
    <Link href={`/pathways/${p.id}`} className="text-sm font-bold underline">← {p.title} pathway</Link>
    <p className="mt-6 text-sm font-black uppercase tracking-widest text-[#5141b5] dark:text-violet-300">Week {m.week} of {p.weeks} · about {m.hours} hours</p>
    <h1 className="mt-2 text-4xl font-black tracking-tight">{m.title}</h1>
    {state.status === "done" && <p role="status" className="mt-4 rounded-2xl bg-emerald-50 p-4 font-bold dark:bg-emerald-400/10">You completed this module on {ukDate(state.completedAt!)}.</p>}
    {state.status === "waiting" && <p role="status" className="mt-4 rounded-2xl bg-amber-50 p-4 dark:bg-amber-400/10"><strong>Opens {ukDateTime(state.opensAt!)}.</strong> Modules open 20 hours apart so each week has time to sink in. You can read and practise now.</p>}
    <section className="mt-6 rounded-2xl border-2 border-[#1d1a4a]/15 p-5 dark:border-white/15" aria-labelledby="outcomes-title"><h2 id="outcomes-title" className="font-black">By the end of this week you can</h2><ul className="mt-2 list-disc pl-6">{m.outcomes.map(o => <li key={o}>{o}</li>)}</ul></section>
    <section className="mt-10" aria-labelledby="lesson-title"><h2 id="lesson-title" className="mb-4 text-2xl font-black">Lesson</h2><Lesson blocks={m.lesson} /></section>
    <section className="mt-10" aria-labelledby="study-title">
      <h2 id="study-title" className="text-2xl font-black">Go deeper this week</h2>
      <p className="mt-1 text-muted-foreground">Free courses from trusted providers. They count towards this week’s hours, and their own certificates are a bonus.</p>
      <ul className="mt-4 space-y-3">{m.resources.map(r => <li key={r.url} className="rounded-2xl border-2 border-[#1d1a4a]/15 p-4 dark:border-white/15">
        <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-lg font-black underline">{r.title}<span className="sr-only"> (opens in a new tab)</span> ↗</a>
        <p className="text-sm">{r.provider} · {r.time} · {r.cost}</p><p className="mt-2"><span className="font-bold">This week: </span>{r.use}</p>
        <p className="mt-1 text-xs text-muted-foreground">Link checked {ukDate(`${r.checked}T12:00:00Z`)}</p>
      </li>)}</ul>
    </section>
    <div className="mt-12"><ModuleWork pathwayId={p.id} module={m} canSubmit={state.status === "open"} signInHref={`/sign-in?next=${encodeURIComponent(`/pathways/${p.id}/${m.id}`)}`} /></div>
    <nav aria-label="Modules" className="mt-12 flex justify-between gap-4 border-t pt-6 font-bold">
      {prev ? <Link href={`/pathways/${p.id}/${prev.id}`} className="underline">← Week {prev.week}</Link> : <span />}
      {next ? <Link href={`/pathways/${p.id}/${next.id}`} className="underline">Week {next.week} →</Link> : <Link href={`/pathways/${p.id}`} className="underline">Certificate →</Link>}
    </nav>
  </main>;
}
