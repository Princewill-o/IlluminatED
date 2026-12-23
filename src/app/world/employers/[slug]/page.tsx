import Link from "next/link";
import { notFound } from "next/navigation";

import { ArrowRight, ExternalLink } from "lucide-react";
import type { Metadata } from "next";

import { RoleRow } from "@/components/site/role-row";
import { RoleLogo } from "@/components/world/role-logo";
import { employerBySlug, employers } from "@/lib/illum-world/employers";
import { liveHref, liveScenario, scenarioMinutes } from "@/lib/illum-world/live";
import { pathwayHours } from "@/lib/illum-world/pathways";
import { certificateMinutes } from "@/lib/illum-world/timing";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return employers().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = employerBySlug((await params).slug);
  return e ? { title: `${e.name} roles to try in IllumWorld`, description: `${e.about} Try ${e.roles.length} ${e.roles.length === 1 ? "role" : "roles"} in educational simulations set at ${e.name}.`, alternates: { canonical: `/world/employers/${e.slug}` } } : {};
}

export default async function EmployerPage({ params }: Props) {
  const e = employerBySlug((await params).slug);
  if (!e) notFound();
  const times = e.roles.map(certificateMinutes);
  const [least, most] = [Math.min(...times), Math.max(...times)];
  const facts: [string, React.ReactNode][] = [
    ["Sector", e.sector],
    ["District", e.districts.join(", ")],
    ["Roles to try", e.roles.length],
    ["Time to certificate", least === most ? `about ${least} min` : `${least} to ${most} min a role`],
  ];
  const shifts = e.roles.filter((r) => !e.liveRoles.includes(r));

  return <div className="site-page site-wrap pt-10 lg:pt-14">
    <Link href="/world/employers" className="site-link">All employers</Link>
    <header className="mt-5 grid items-start gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-8">
      <RoleLogo roleId={e.roles[0].id} workplace={e.name} size="lg" className="sm:size-28" />
      <div>
        <h1 className="site-h1-sm">{e.name}</h1>
        <p className="site-lead mt-4">{e.about}</p>
        {e.website && <a href={e.website} target="_blank" rel="noopener noreferrer" className="site-link mt-2">Visit the official website <ExternalLink className="size-4" aria-hidden /><span className="sr-only">(opens in a new tab)</span></a>}
      </div>
    </header>

    <dl className="mt-10 grid grid-cols-2 border-y-2 border-[var(--site-rule)] lg:grid-cols-4">{facts.map(([k, v]) => <div key={k} className="py-5 pr-4"><dt className="site-soft text-sm">{k}</dt><dd className="mt-1 text-lg leading-snug font-bold">{v}</dd></div>)}</dl>
    <p className="site-soft mt-4 max-w-3xl text-sm leading-6">These simulations are educational, written by IlluminatED and use fictional people and data. Completing one is not employment, work experience or a job application with {e.name}.</p>

    <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-20">
      <div className="space-y-14">
        {e.liveRoles.length > 0 && <section aria-labelledby="live-title">
          <h2 id="live-title" className="text-3xl">Work a live day</h2>
          <ul className="mt-5 space-y-5">{e.liveRoles.map((r) => { const s = liveScenario(r.id)!; return <li key={r.id} className="site-object p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-4"><h3 className="site-display text-2xl leading-tight font-bold">{r.title}</h3><p className="site-display text-2xl tabular-nums">{s.stages[0].clock}</p></div>
            <p className="mt-2 max-w-2xl leading-relaxed">{s.premise}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3"><Link href={liveHref(r.id)} className="site-btn site-btn-primary">Start the day <ArrowRight className="size-4" aria-hidden /></Link><Link href={`/world/contracts/${r.id}`} className="site-link">See what’s involved</Link><span className="site-soft text-sm">About {scenarioMinutes(s)} minutes</span></div>
          </li>; })}</ul>
        </section>}
        {shifts.length > 0 && <section aria-labelledby="roles-title">
          <h2 id="roles-title" className="text-3xl">{e.liveRoles.length ? "More roles to try" : "Roles to try"}</h2>
          <p className="site-soft mt-2 max-w-2xl leading-relaxed">Three short shifts and a practical task for each role.</p>
          <ul className="mt-4 divide-y-2 divide-[var(--site-rule)] border-t-2 border-[var(--site-rule)]">{shifts.map((r) => <li key={r.id}><RoleRow contract={r} showWorkplace={false} /></li>)}</ul>
        </section>}
      </div>
      <aside className="space-y-10 lg:sticky lg:top-28 lg:self-start">
        <section aria-labelledby="skills-title">
          <h2 id="skills-title" className="text-2xl">Skills you’ll practise</h2>
          <ul className="mt-4 flex flex-wrap gap-2">{e.skills.map((s) => <li key={s} className="rounded-lg bg-[var(--site-tint)] px-3 py-1.5 text-[0.9375rem] font-medium">{s}</li>)}</ul>
        </section>
        <section aria-labelledby="pathways-title">
          <h2 id="pathways-title" className="text-2xl">Learn the job properly</h2>
          {e.pathways.length ? <ul className="mt-3 divide-y-2 divide-[var(--site-rule)]">{e.pathways.map((p) => <li key={p.id}><Link href={`/pathways/${p.id}`} className="site-row -mx-3 block rounded-xl px-3 py-3"><span className="block text-lg font-bold">{p.title} pathway</span><span className="site-soft text-sm">{p.weeks} weeks, about {pathwayHours(p)} hours, free</span></Link></li>)}</ul>
            : <><p className="mt-3 leading-relaxed">There isn’t a pathway for these roles yet. The ones we have cover data, cybersecurity, software and nursing.</p><Link href="/pathways" className="site-link mt-1">See career pathways</Link></>}
        </section>
      </aside>
    </div>
  </div>;
}
