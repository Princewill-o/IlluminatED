import Link from "next/link";
import { notFound } from "next/navigation";

import { Check, Circle, Clock3, Download, Lock } from "lucide-react";
import type { Metadata } from "next";

import { setPathwayVerification, startPathway } from "../actions";

import { RoleLogo } from "@/components/world/role-logo";
import { liveHref, liveScenario, scenarioMinutes } from "@/lib/illum-world/live";
import { pathwayCode } from "@/lib/illum-world/pathway-certificate";
import { pathwayById, pathwayHours } from "@/lib/illum-world/pathways";
import { loadPathwayProgress, ukDate, ukDateTime } from "@/lib/illum-world/pathways/server";
import { PUBLIC_WEB_URL } from "@/lib/site";


export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = pathwayById((await params).id);
  return p ? { title: `${p.title} career pathway`, description: p.summary } : {};
}

const card = "rounded-2xl border-2 border-[#1d1a4a] bg-white p-5 dark:border-violet-300 dark:bg-[#201b49]";

export default async function PathwayPage({ params }: { params: Promise<{ id: string }> }) {
  const p = pathwayById((await params).id);
  if (!p) notFound();
  const live = liveScenario(p.role);
  const progress = await loadPathwayProgress(p);
  const done = progress.modules.filter(m => m.status === "done").length;
  const periodMet = progress.certificateFrom ? Date.parse(progress.certificateFrom) <= Date.now() : false;
  const requirements = [
    { label: `All ${p.modules.length} modules passed, with projects`, met: done === p.modules.length },
    { label: `Live ${p.title} simulation completed (about ${live ? scenarioMinutes(live) : 30} min)`, met: progress.liveDone },
    { label: `At least ${p.minDays} days since you started${progress.certificateFrom ? ` (from ${ukDate(progress.certificateFrom)})` : ""}`, met: periodMet },
  ];
  const signInHref = `/sign-in?next=${encodeURIComponent(`/pathways/${p.id}`)}`;
  const linkedIn = progress.completion ? `https://www.linkedin.com/profile/add?${new URLSearchParams({ startTask: "CERTIFICATION_NAME", name: `${p.title} Career Pathway, IllumWorld`, organizationName: "IlluminatED", issueYear: String(new Date(progress.completion.completed_at).getUTCFullYear()), issueMonth: String(new Date(progress.completion.completed_at).getUTCMonth() + 1), certUrl: `${PUBLIC_WEB_URL}/verify/${pathwayCode(progress.completion.id)}`, certId: pathwayCode(progress.completion.id) })}` : null;

  return <main className="mx-auto max-w-5xl px-5 py-12 text-[#1d1a4a] dark:text-white">
    <Link href="/pathways" className="text-sm font-bold underline">← Career pathways</Link>
    <div className="mt-6 flex items-center gap-4"><RoleLogo roleId={p.role} size="lg" /><div><p className="text-sm font-black uppercase tracking-widest text-[#5141b5] dark:text-violet-300">Career pathway · {p.level}</p>
    <h1 className="mt-2 text-5xl font-black tracking-tight">{p.title}</h1></div></div>
    <p className="mt-4 max-w-3xl text-lg leading-8">{p.summary}</p>
    <dl className="mt-6 grid gap-3 sm:grid-cols-4">
      {[["Length", `${p.weeks} weeks`], ["Study time", p.hoursPerWeek], ["Total", `about ${pathwayHours(p)} hours`], ["Certificate", `after at least ${Math.round(p.minDays / 7)} weeks`]].map(([k, v]) => <div key={k} className={card}><dt className="text-sm">{k}</dt><dd className="text-xl font-black">{v}</dd></div>)}
    </dl>
    <p className="mt-4 text-sm"><span className="font-bold">Who it’s for: </span>{p.forWho}</p>

    {!progress.startedAt ? <form action={startPathway} className="mt-6"><input type="hidden" name="pathway" value={p.id} /><button className="inline-flex min-h-12 items-center rounded-xl bg-[#5141b5] px-6 font-bold text-white">{progress.signedIn ? "Start this pathway" : "Sign in to start"}</button><span className="ml-3 text-sm">Free. You can read every lesson before starting.</span></form>
      : <p className="mt-6 rounded-2xl bg-emerald-50 p-4 font-bold dark:bg-emerald-400/10">Started {ukDate(progress.startedAt)} · {done} of {p.modules.length} modules done</p>}

    <section className="mt-12" aria-labelledby="learn-title">
      <h2 id="learn-title" className="text-2xl font-black">What you’ll be able to do</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">{p.outcomes.map(o => <li key={o} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-emerald-600" aria-hidden />{o}</li>)}</ul>
    </section>

    <section className="mt-12" aria-labelledby="plan-title">
      <h2 id="plan-title" className="text-2xl font-black">Week by week</h2>
      <ol className="mt-4 space-y-3">{p.modules.map((m, i) => { const s = progress.modules[i]; return <li key={m.id}><Link href={`/pathways/${p.id}/${m.id}`} className={`${card} flex items-start gap-4 hover:bg-violet-50 dark:hover:bg-white/10`}>
        <span className="mt-1" aria-hidden>{s.status === "done" ? <Check className="size-6 text-emerald-600" /> : s.status === "open" ? <Circle className="size-6 text-[#5141b5]" /> : s.status === "waiting" ? <Clock3 className="size-6 text-amber-600" /> : <Lock className="size-6 opacity-40" />}</span>
        <span className="flex-1"><span className="block text-sm font-bold">Week {m.week} · about {m.hours} hours</span><span className="block text-lg font-black">{m.title}</span>
          <span className="block text-sm opacity-80">{s.status === "done" ? `Completed ${ukDate(s.completedAt!)}` : s.status === "waiting" ? `Opens ${ukDateTime(s.opensAt!)}` : s.status === "open" ? "Open now" : progress.startedAt ? "Unlocks after the previous week" : "Read now; submit after starting"}</span></span>
      </Link></li>; })}
        {live && <li className={`${card} flex items-start gap-4`}><span className="mt-1" aria-hidden>{progress.liveDone ? <Check className="size-6 text-emerald-600" /> : <Circle className="size-6 text-[#5141b5]" />}</span><span><span className="block text-sm font-bold">Capstone · about {scenarioMinutes(live)} minutes</span><Link href={liveHref(p.role)} className="block text-lg font-black underline">Live simulation: a day as a {p.title}</Link><span className="block text-sm opacity-80">{progress.liveDone ? "Completed" : "Do it any time. It’s best after week 7."}</span></span></li>}
      </ol>
    </section>

    <section className="mt-12" aria-labelledby="cert-title">
      <h2 id="cert-title" className="text-2xl font-black">Your Career Pathway certificate</h2>
      <p className="mt-2 max-w-3xl">{p.certificateNote}</p>
      <ul className="mt-4 space-y-2">{requirements.map(r => <li key={r.label} className="flex gap-2">{r.met ? <Check className="mt-1 size-4 shrink-0 text-emerald-600" aria-hidden /> : <Circle className="mt-1 size-4 shrink-0 opacity-50" aria-hidden />}<span>{r.label}<span className="sr-only">{r.met ? ": done" : ": not yet"}</span></span></li>)}</ul>
      {progress.completion ? <div className="mt-5 flex flex-wrap items-center gap-3">
        <a href={`/api/pathways/${p.id}/certificate`} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#5141b5] px-5 font-bold text-white"><Download className="size-4" aria-hidden /> Download certificate</a>
        {!progress.completion.verification_hidden_at && <><Link href={`/verify/${pathwayCode(progress.completion.id)}`} className="inline-flex min-h-11 items-center font-bold underline">Verification page</Link>{linkedIn && <a href={linkedIn} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-bold underline">Add to LinkedIn<span className="sr-only"> (opens in a new tab)</span></a>}</>}
        <form action={setPathwayVerification}><input type="hidden" name="pathway" value={p.id} /><input type="hidden" name="public" value={progress.completion.verification_hidden_at ? "1" : "0"} /><button className="inline-flex min-h-11 items-center text-sm underline opacity-80">{progress.completion.verification_hidden_at ? "Turn verification back on" : "Turn off public verification"}</button></form>
      </div> : requirements.every(r => r.met) ? <a href={`/api/pathways/${p.id}/certificate`} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#5141b5] px-5 font-bold text-white"><Download className="size-4" aria-hidden /> Claim your certificate</a>
      : !progress.signedIn && <Link href={signInHref} className="mt-5 inline-flex min-h-11 items-center font-bold underline">Sign in to track your progress</Link>}
    </section>

    <section className="mt-12" aria-labelledby="next-title">
      <h2 id="next-title" className="text-2xl font-black">Where this can lead</h2>
      <ul className="mt-3 list-disc space-y-1.5 pl-6">{p.nextSteps.map(s => <li key={s}>{s}</li>)}</ul>
    </section>
  </main>;
}
