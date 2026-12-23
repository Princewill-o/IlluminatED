import Link from "next/link";
import { notFound } from "next/navigation";

import { Check, Circle, Clock3, Download } from "lucide-react";
import type { Metadata } from "next";

import { setPathwayVerification, startPathway } from "../actions";

import { HoursGrid } from "@/components/site/hours-grid";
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

  return <div className="site-page site-wrap pt-10 lg:pt-14">
    <Link href="/pathways" className="site-link">All career pathways</Link>
    <header className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16">
      <div>
        <div className="flex items-center gap-5"><RoleLogo roleId={p.role} /><p className="site-soft">{p.level.replace(" · ", ", ")}</p></div>
        <h1 className="site-h1-sm mt-5">{p.title}</h1>
        <p className="site-lead mt-5">{p.summary}</p>
        <p className="mt-4 max-w-xl leading-relaxed"><span className="font-bold">Who it’s for: </span>{p.forWho}</p>
        {!progress.startedAt && <form action={startPathway} className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3"><input type="hidden" name="pathway" value={p.id} /><button className="site-btn site-btn-primary">{progress.signedIn ? "Start this pathway" : "Sign in to start"}</button><span className="site-soft text-[0.9375rem]">Free. You can read every lesson first.</span></form>}
      </div>
      <div className="self-end">
        {progress.startedAt ? <div className="site-object p-5 sm:p-6"><p className="site-display text-4xl tabular-nums">{done} of {p.modules.length}</p><p className="site-soft">modules done since {ukDate(progress.startedAt)}</p>
          <div className="mt-4 flex gap-1.5" role="progressbar" aria-label="Modules done" aria-valuemin={0} aria-valuemax={p.modules.length} aria-valuenow={done}>{p.modules.map((m, i) => <span key={m.id} className={`h-3 flex-1 rounded-[4px] ${progress.modules[i].status === "done" ? "sim-arrive bg-emerald-600 dark:bg-emerald-400" : "bg-[var(--site-rule)]"}`} style={{ animationDelay: `${i * 60}ms` }} />)}</div>
        </div> : <><HoursGrid hours={p.modules.map((m) => m.hours)} label={`Study hours by week: ${p.modules.map((m) => `week ${m.week}, ${m.hours} hours`).join("; ")}`} /><p className="mt-2 text-sm">Hours of study each week</p></>}
        <dl className="mt-6 grid grid-cols-2 border-y-2 border-[var(--site-rule)]">
          {[["Length", `${p.weeks} weeks`], ["Study time", p.hoursPerWeek], ["Total", `about ${pathwayHours(p)} hours`], ["Certificate", `after at least ${Math.round(p.minDays / 7)} weeks`]].map(([k, v]) => <div key={k} className="py-3 pr-3"><dt className="site-soft text-sm">{k}</dt><dd className="font-bold">{v}</dd></div>)}
        </dl>
      </div>
    </header>

    <section className="mt-16 lg:mt-20" aria-labelledby="learn-title">
      <h2 id="learn-title" className="text-3xl">What you’ll be able to do</h2>
      <ul className="mt-5 grid max-w-5xl gap-x-12 gap-y-3 leading-relaxed sm:grid-cols-2">{p.outcomes.map(o => <li key={o} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden />{o}</li>)}</ul>
    </section>

    <section className="mt-16 lg:mt-20" aria-labelledby="plan-title">
      <h2 id="plan-title" className="text-3xl">Week by week</h2>
      <ol className="mt-6 max-w-4xl">{p.modules.map((m, i) => { const state = progress.modules[i]; const status = state.status; return <li key={m.id} className="border-t-2 border-[var(--site-rule)]"><Link href={`/pathways/${p.id}/${m.id}`} className="site-row -mx-3 grid min-h-20 grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-4 rounded-xl px-3 py-3">
        <span className={`site-display grid size-12 place-items-center rounded-xl border-2 text-xl tabular-nums ${status === "done" ? "border-emerald-700 bg-emerald-700 text-white" : status === "open" ? "!border-[#1d1a4a] bg-[#ffd23f] text-[#1d1a4a]" : "border-[var(--site-rule)]"}`}><span className="sr-only">Week </span>{status === "done" ? <Check className="size-6" aria-label={`${m.week}, done`} /> : m.week}</span>
        <span className="min-w-0"><span className="block text-lg leading-snug font-bold">{m.title}</span>
          <span className="site-soft block text-sm">{status === "done" ? `Completed ${ukDate(state.completedAt!)}` : status === "waiting" ? `Opens ${ukDateTime(state.opensAt!)}` : status === "open" ? "Open now" : progress.startedAt ? "Unlocks after the previous week" : "Read it now, submit once you’ve started"}</span></span>
        <span className="site-soft text-right text-sm tabular-nums">{m.hours} hours</span>
      </Link></li>; })}
        {live && <li className="border-y-2 border-[var(--site-rule)]"><Link href={liveHref(p.role)} className="site-row -mx-3 grid min-h-20 grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-4 rounded-xl px-3 py-3">
          <span className="grid size-12 place-items-center rounded-xl bg-[var(--site-accent)] text-white dark:text-[#1d1a4a]">{progress.liveDone ? <Check className="size-6" aria-label="Done" /> : <Clock3 className="size-6" aria-hidden />}</span>
          <span className="min-w-0"><span className="block text-lg leading-snug font-bold">Live simulation: a day in the job</span><span className="site-soft block text-sm">{progress.liveDone ? "Completed" : `Do it any time. It’s best after week ${p.weeks - 1}.`}</span></span>
          <span className="site-soft text-right text-sm tabular-nums">{scenarioMinutes(live)} min</span>
        </Link></li>}
      </ol>
    </section>

    <section className="mt-16 lg:mt-20" aria-labelledby="cert-title">
      <h2 id="cert-title" className="text-3xl">Your Career Pathway certificate</h2>
      <p className="mt-3 max-w-2xl leading-relaxed">{p.certificateNote}</p>
      <ul className="mt-4 space-y-2">{requirements.map(r => <li key={r.label} className="flex gap-2">{r.met ? <Check className="mt-1 size-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden /> : <Circle className="mt-1 size-4 shrink-0 opacity-50" aria-hidden />}<span>{r.label}<span className="sr-only">{r.met ? ": done" : ": not yet"}</span></span></li>)}</ul>
      {progress.completion ? <div className="mt-5 flex flex-wrap items-center gap-3">
        <a href={`/api/pathways/${p.id}/certificate`} className="site-btn site-btn-primary"><Download className="size-4" aria-hidden /> Download certificate</a>
        {!progress.completion.verification_hidden_at && <><Link href={`/verify/${pathwayCode(progress.completion.id)}`} className="site-link">Verification page</Link>{linkedIn && <a href={linkedIn} target="_blank" rel="noopener noreferrer" className="site-link">Add to LinkedIn<span className="sr-only"> (opens in a new tab)</span></a>}</>}
        <form action={setPathwayVerification}><input type="hidden" name="pathway" value={p.id} /><input type="hidden" name="public" value={progress.completion.verification_hidden_at ? "1" : "0"} /><button className="inline-flex min-h-11 items-center text-sm underline">{progress.completion.verification_hidden_at ? "Turn verification back on" : "Turn off public verification"}</button></form>
      </div> : requirements.every(r => r.met) ? <a href={`/api/pathways/${p.id}/certificate`} className="mt-5 site-btn site-btn-primary"><Download className="size-4" aria-hidden /> Claim your certificate</a>
      : !progress.signedIn && <Link href={signInHref} className="mt-5 site-link">Sign in to track your progress</Link>}
    </section>

    <section className="mt-16 lg:mt-20" aria-labelledby="next-title">
      <h2 id="next-title" className="text-3xl">Where this can lead</h2>
      <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-6 leading-relaxed">{p.nextSteps.map(s => <li key={s}>{s}</li>)}</ul>
    </section>
  </div>;
}
