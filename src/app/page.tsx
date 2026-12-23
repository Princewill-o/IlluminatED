import Image from "next/image";
import Link from "next/link";

import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";

import { SiteStructuredData } from "@/components/seo/structured-data";
import { CertificateSpecimen } from "@/components/site/certificate-specimen";
import { DayHero, type DayMoment, type DayPerson } from "@/components/site/day-hero";
import { DistrictBoard } from "@/components/site/district-board";
import { HoursGrid } from "@/components/site/hours-grid";
import { DistrictIcon, RoleLogo } from "@/components/world/role-logo";
import { DISTRICTS, districtContracts } from "@/lib/illum-world/districts";
import { employers } from "@/lib/illum-world/employers";
import { LIVE_SCENARIOS, liveHref, liveScenario, scenarioMinutes } from "@/lib/illum-world/live";
import { companyLogo } from "@/lib/illum-world/logos";
import { pathwayHours, PATHWAYS } from "@/lib/illum-world/pathways";
import { ROLE_CONTRACTS, roleContract } from "@/lib/illum-world/role-contracts";
import { certificateMinutes } from "@/lib/illum-world/timing";

export const metadata: Metadata = {
  title: { absolute: "IllumWorld by IlluminatED | Experience your future before you choose it" },
  description: "Try a real job for a day: answer your manager, work with real material and earn a certificate in about 30 minutes. For students, schools and employers.",
  alternates: { canonical: "/" },
};

/** Real decisions taken from the live simulations, in the order of a working day. */
const DAY: { role: string; task: string; material?: { title: string; lines: string[]; mono?: boolean }; prompt?: string }[] = [
  { role: "career-healthcare-nurse", task: "nu-allergy" },
  { role: "cybersecurity-analyst", task: "cy-escalate", material: { title: "Incident playbook", lines: ["Account compromised and mail forwarded outside: Severity 2.", "Tell the incident manager and the Data Protection Officer within one hour."] }, prompt: "What do you do?" },
  { role: "software-engineer", task: "se-fix", material: { title: "checkout/total.ts, line 7", lines: ["const delivery = total >= FREE_DELIVERY_FROM", "  ? 0 : DELIVERY_FEE;"], mono: true } },
  { role: "data-analyst", task: "da-pushback", material: { title: "Transactions per staff hour, clean days", lines: ["Station: 17.9", "High Street: 13.75"] } },
];

function dayMoments(): DayMoment[] {
  return DAY.flatMap(({ role, task: taskId, material, prompt }) => {
    const live = liveScenario(role);
    const contract = roleContract(role);
    const stage = live?.stages.find((s) => s.tasks.some((t) => t.id === taskId));
    const task = stage?.tasks.find((t) => t.id === taskId);
    if (!live || !contract || !stage || task?.kind !== "choice") return [];
    const person = (id: string): DayPerson => {
      const p = live.people.find((x) => x.id === id);
      return { name: p?.name ?? "Your team", role: p?.role ?? "colleague", colour: p?.colour ?? "#5141b5" };
    };
    const doc = stage.artefacts.find((a) => a.kind === "document");
    return [{
      clock: stage.clock,
      job: contract.title,
      place: contract.workplace,
      logo: <RoleLogo roleId={role} workplace={contract.workplace} size="sm" />,
      from: person(stage.messages[0].from),
      message: stage.messages[0].text,
      material: { mono: false, ...(material ?? { title: doc?.title ?? stage.title, lines: doc?.kind === "document" ? doc.lines.slice(0, 2) : [] }) },
      prompt: prompt ?? task.prompt,
      options: task.options.map((o) => {
        const right = o.id === task.answer;
        const reply = right ? task.correct : o.reply ?? task.retry;
        return { id: o.id, label: o.label, right, by: person(reply.by), reply: reply.text };
      }),
      href: liveHref(role),
      minutes: scenarioMinutes(live),
    }];
  });
}

export default function Home() {
  const rows = DISTRICTS.map((d) => {
    const contracts = districtContracts(d);
    const picks = [...contracts].sort((a, b) => Number(Boolean(liveScenario(b.id))) - Number(Boolean(liveScenario(a.id)))).slice(0, 6);
    return {
      id: d.id,
      name: d.name.replace(" District", ""),
      blurb: d.blurb,
      count: contracts.length,
      colour: d.colour,
      icon: <DistrictIcon districtId={d.id} />,
      panel: <div>
        <h3 className="site-h3">Jobs to try in {d.name.replace(" District", "")}</h3>
        <ul className="mt-3 divide-y divide-[var(--site-rule)]">{picks.map((c) => <li key={c.id}><Link href={`/world/contracts/${c.id}`} className="site-row -mx-3 flex min-h-16 items-center gap-4 rounded-xl px-3 py-2">
          <RoleLogo roleId={c.id} workplace={c.workplace} size="sm" />
          <span className="min-w-0 flex-1"><span className="block font-bold">{c.title}</span><span className="site-soft block text-sm">{c.workplace}</span></span>
          <span className="site-soft shrink-0 text-sm tabular-nums">{certificateMinutes(c)} min</span>
        </Link></li>)}</ul>
      </div>,
    };
  });
  const pathway = PATHWAYS[0];
  const minutes = LIVE_SCENARIOS.map(scenarioMinutes);
  const logos = employers().filter((e) => companyLogo(e.name));

  return <div className="site-page">
    <SiteStructuredData />
    <DayHero
      moments={dayMoments()}
      certificate={<CertificateSpecimen title="Data Analyst" workplace="Microsoft" detail="Completed a live simulation: checking data, analysis, clear charts and a written recommendation." className="w-full max-w-md" />}
    >
      <h1 id="hero-title" className="site-h1">Experience your future before you choose it.</h1>
      <p className="site-lead mt-6">Spend a day in a real job without leaving your desk. Your manager messages you, the work lands in front of you, and what you decide has consequences.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/world/contracts" className="site-btn site-btn-primary">Try a job <ArrowRight className="size-4" aria-hidden /></Link>
        <Link href="/games/world?map=city" className="site-btn">Enter IllumWorld</Link>
      </div>
      <p className="mt-6 text-[0.9375rem]">Free to start. A live simulation takes {Math.min(...minutes)} to {Math.max(...minutes)} minutes.</p>
    </DayHero>

    <section className="site-wrap pt-6 pb-16" aria-labelledby="orgs-title">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <h2 id="orgs-title" className="site-h3">Simulations set at workplaces you know</h2>
        <Link href="/world/employers" className="site-link">See all {employers().length} employers</Link>
      </div>
      <ul className="mt-5 flex flex-wrap gap-2.5">{logos.map((e) => <li key={e.slug}><Link href={`/world/employers/${e.slug}`} className="block rounded-2xl" aria-label={e.name}><RoleLogo roleId={e.roles[0].id} workplace={e.name} className="transition-transform hover:-translate-y-0.5" /></Link></li>)}</ul>
      <p className="site-soft mt-4 max-w-2xl text-sm leading-6">Simulations are educational and written by IlluminatED. Completing one is not employment or work experience with the company named.</p>
    </section>

    <section id="districts" className="site-wrap scroll-mt-28 py-16 lg:py-24" aria-labelledby="districts-title">
      <div className="mb-10 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        <h2 id="districts-title" className="site-h2">A city where every district is an industry</h2>
        <p className="site-lead self-end">{ROLE_CONTRACTS.length} roles across {DISTRICTS.length} districts. Find out what you enjoy doing, as well as what it pays.</p>
      </div>
      <DistrictBoard rows={rows} />
    </section>

    <section className="bg-[#1d1a4a] text-white dark:bg-[#121036]" aria-labelledby="sizes-title">
      <div className="site-wrap grid gap-12 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-20 lg:py-24">
        <div>
          <h2 id="sizes-title" className="site-h2">Try it in 30 minutes. Learn it in 8 weeks.</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/85">A live simulation tells you whether you’d like the job. A career pathway teaches you how to do it, with lessons, marked practice and a project each week.</p>
          <Link href="/pathways" className="site-btn mt-8 !border-white !bg-white !text-[#1d1a4a] ![--site-shadow:#8b83f0]">See the career pathways</Link>
        </div>
        <div className="self-end">
          <div className="flex items-end gap-6 sm:gap-10">
            <div className="w-24 shrink-0"><span aria-hidden className="block h-2 w-full rounded-[4px] bg-[#ffd23f]" /><p className="mt-3 text-sm leading-5"><span className="block text-lg font-bold">Half an hour</span>Live simulation</p></div>
            <div className="min-w-0 flex-1"><HoursGrid tone="light" hours={pathway.modules.map((m) => m.hours)} label={`${pathway.title} pathway: ${pathway.modules.length} weeks, about ${pathwayHours(pathway)} hours`} /><p className="mt-3 text-sm leading-5"><span className="block text-lg font-bold">About {pathwayHours(pathway)} hours over {pathway.weeks} weeks</span>{pathway.title} career pathway. Each block is an hour of study.</p></div>
          </div>
        </div>
      </div>
    </section>

    <section className="site-wrap grid items-center gap-12 py-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16 lg:py-24" aria-labelledby="walk-title">
      <figure className="site-settle"><Image src="/landing/world-current-square.jpg" alt="IllumWorld’s town hall and fountain square, captured inside the game" width={1600} height={900} sizes="(min-width:1024px) 55vw, 95vw" className="site-object aspect-[16/10] w-full object-cover" /></figure>
      <div>
        <h2 id="walk-title" className="site-h2">Walk to work, or go straight to your desk</h2>
        <p className="site-lead mt-5">IllumWorld is a 3D city you can explore with your own character. Walk into a workplace and meet the people who work there. Short on time? Every simulation also opens straight from the list.</p>
        <div className="mt-6 flex flex-wrap gap-x-6"><Link href="/games/world?map=city" className="site-link">Enter IllumWorld</Link><Link href="/world/contracts" className="site-link">Browse the list</Link></div>
      </div>
    </section>

    <section className="site-wrap grid items-center gap-12 pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20 lg:pb-24" aria-labelledby="record-title">
      <div>
        <h2 id="record-title" className="site-h2">Finish the day and keep the proof</h2>
        <p className="site-lead mt-5">Pass the checks and download a certificate for your CV or LinkedIn. It has a record number, so an employer or university can check it on our site.</p>
        <div className="mt-6 flex flex-wrap gap-x-6"><Link href="/world/contracts#certificates" className="site-link">How certificates work</Link><Link href="/verify" className="site-link">Verify a certificate</Link></div>
        <p className="site-soft mt-5 max-w-lg text-sm leading-6">A certificate records the learning activity you finished. It is not employment and not a regulated qualification.</p>
      </div>
      <CertificateSpecimen title="Software Engineer" workplace="GitHub" detail="Completed a live simulation: triage, debugging, tests, code review and a customer update." className="site-settle mx-auto w-full max-w-md shadow-[0_6px_0_var(--site-shadow)] lg:-rotate-2" />
    </section>

    <section id="organisations" className="scroll-mt-28 border-y-2 border-[var(--site-rule)]" aria-label="For organisations">
      <div className="site-wrap grid md:grid-cols-2 md:divide-x-2 md:divide-[var(--site-rule)]">
        <div className="py-14 md:pr-12 lg:py-20 lg:pr-20">
          <h2 className="site-h2 !text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)]">For schools and universities</h2>
          <p className="site-lead mt-4">Set a simulation for a class, see who started and finished, and download reports for your careers programme. Start with a pilot.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3"><Link href="/book" className="site-btn site-btn-primary">Request a demo</Link><Link href="/schools" className="site-link">How schools use it</Link></div>
        </div>
        <div className="border-t-2 border-[var(--site-rule)] py-14 md:border-t-0 md:pl-12 lg:py-20 lg:pl-20">
          <h2 className="site-h2 !text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)]">For employers</h2>
          <p className="site-lead mt-4">Open a virtual office in the city, share advice and hold office hours. Every contact with students has safeguarding built in.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3"><Link href="/employers" className="site-btn">Partner with us</Link><Link href="/world/employers" className="site-link">Browse employers</Link></div>
        </div>
      </div>
    </section>

    <section className="site-wrap pt-20 lg:pt-28" aria-labelledby="start-title">
      <h2 id="start-title" className="site-h1 max-w-4xl">Which job will you try first?</h2>
      <ul className="mt-10 grid gap-x-10 sm:grid-cols-2">{LIVE_SCENARIOS.map((s) => { const c = roleContract(s.role); return c && <li key={s.role} className="border-t-2 border-[var(--site-rule)]"><Link href={`/world/contracts/${s.role}`} className="site-row -mx-3 flex min-h-20 items-center gap-4 rounded-xl px-3 py-3">
        <RoleLogo roleId={s.role} workplace={c.workplace} />
        <span className="min-w-0 flex-1"><span className="site-display block text-xl">{c.title}</span><span className="site-soft block text-sm">{c.workplace}, starts at {s.stages[0].clock}, about {scenarioMinutes(s)} minutes</span></span>
        <ArrowRight className="site-go size-5 shrink-0" aria-hidden />
      </Link></li>; })}</ul>
    </section>
  </div>;
}
