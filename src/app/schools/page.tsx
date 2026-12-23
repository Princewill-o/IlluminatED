import Link from "next/link";

import { Check, Download } from "lucide-react";
import type { Metadata } from "next";

import { DISTRICTS } from "@/lib/illum-world/districts";
import { ROLE_CONTRACTS } from "@/lib/illum-world/role-contracts";

export const metadata: Metadata = {
  title: "For schools, colleges & universities",
  description: "Bring career education to life with IllumWorld: virtual workplaces and workplace simulations for students from Year 7 to university, with a pilot to start.",
  alternates: { canonical: "/schools" },
};

const STAGES = [
  { group: "Years 7–9", focus: "Discover industries", use: "Walk the districts and try introductory roles to see what different jobs involve." },
  { group: "Years 10–11", focus: "Prepare for the workplace", use: "Complete three-shift simulations and talk through the decisions students made." },
  { group: "Sixth form", focus: "Choose a route", use: "Try in-depth company simulations linked to the degrees, apprenticeships and jobs students are applying for." },
  { group: "College", focus: "Build industry skills", use: "Focus on the district that matches each course, from engineering to hospitality." },
  { group: "University", focus: "Get ready for graduate roles", use: "Practise the tasks a role involves before applications and assessment centres." },
  { group: "Adult learners", focus: "Change career", use: "Compare sectors quickly before committing to retraining." },
];

const NOW = [
  ["Set work", "Assign any simulation to a class and see who started and completed it."],
  ["Read the work", "Open each pupil’s handover note from the simulations they finish."],
  ["See the whole picture", "A careers dashboard shows participation, industries explored and skills practised."],
  ["Report on it", "Download reports as CSV or PDF for your careers programme."],
  ["Reward it", "Every simulation has a completion certificate students can keep."],
  ["Check it first", "You get a data protection and safeguarding pack before you sign."],
];

const EXAMPLE = [
  ["Data Analyst", 24, 28],
  ["Nurse", 19, 28],
  ["Site Manager", 11, 28],
] as const;

const PRODUCTS = [
  { name: "IllumMaths", href: "/maths", text: "Methods, worked examples and practice for Years 7–11." },
  { name: "IllumScience", href: "/science", text: "Biology, chemistry, physics and working scientifically." },
  { name: "IllumEnglish", href: "/english", text: "Language and literature: reading, analysis and writing." },
];

export default function SchoolsPage() {
  const inDepth = ROLE_CONTRACTS.filter((c) => !c.workplaceId.startsWith("training-")).length;
  return <div className="site-page">
    <header className="site-wrap grid items-center gap-12 pt-12 pb-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:pt-16 lg:pb-24">
      <div>
        <h1 className="site-h1-sm">Career education students take part in</h1>
        <p className="site-lead mt-5">Students step into workplaces across {DISTRICTS.length} industry districts, with {inDepth} in-depth company simulations and {ROLE_CONTRACTS.length - inDepth} introductory roles to try before they choose a subject, course or career.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Link href="/book" className="site-btn site-btn-primary">Request a demo</Link><Link href="/pricing#institutions" className="site-btn">See pricing</Link></div>
        <Link href="/world/pilot" className="site-link mt-3">Plan a pilot lesson</Link>
      </div>
      <figure>
        <div className="site-object p-5 sm:p-6" role="img" aria-label="Example of the class view: how many pupils finished each simulation that was set, with reports to download">
          <div className="flex items-baseline justify-between gap-4"><p className="site-display text-2xl font-bold">10B Careers</p><p className="site-soft text-sm">28 pupils</p></div>
          <ul className="mt-5 space-y-5">{EXAMPLE.map(([role, done, all]) => <li key={role}><p className="flex justify-between gap-4"><span className="font-bold">{role}</span><span className="site-soft tabular-nums">{done} of {all} finished</span></p><span className="mt-2 grid gap-1" style={{ gridTemplateColumns: `repeat(${all}, minmax(0, 1fr))` }}>{Array.from({ length: all }, (_, i) => <span key={i} className={`h-5 rounded-[3px] ${i < done ? "bg-[var(--site-accent)]" : "bg-[var(--site-tint)]"}`} />)}</span></li>)}</ul>
          <p className="mt-6 flex items-center gap-2 border-t-2 border-[var(--site-rule)] pt-4 font-bold"><Download className="size-4" aria-hidden /> Download report</p>
        </div>
        <figcaption className="site-soft mt-4 text-sm">Example with made-up numbers. Each block is one pupil.</figcaption>
      </figure>
    </header>

    <section className="bg-[#1d1a4a] text-white dark:bg-[#121036]" aria-labelledby="stages-title">
      <div className="site-wrap py-16 lg:py-20">
        <h2 id="stages-title" className="site-h2">Use it at every stage</h2>
        <ol className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{STAGES.map((s) => <li key={s.group} className="border-t-4 border-[#ffd23f] pt-4">
          <p className="text-white/85">{s.group}</p><h3 className="site-h3 mt-1">{s.focus}</h3><p className="mt-2 leading-relaxed text-white/85">{s.use}</p>
        </li>)}</ol>
      </div>
    </section>

    <section className="site-wrap grid gap-10 py-16 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-20 lg:py-24" aria-labelledby="included-title">
      <div className="lg:sticky lg:top-28 lg:self-start"><h2 id="included-title" className="site-h2">What your school gets today</h2><p className="site-soft mt-5 max-w-md leading-relaxed">IllumWorld supports your careers programme. It does not on its own meet every statutory or institutional work experience requirement.</p></div>
      <dl className="border-t-2 border-[var(--site-rule)]">{NOW.map(([t, d]) => <div key={t} className="grid gap-1 border-b-2 border-[var(--site-rule)] py-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6"><dt className="flex items-start gap-3 text-lg font-bold"><Check className="mt-1 size-5 shrink-0 text-[var(--site-accent)]" aria-hidden />{t}</dt><dd className="leading-relaxed">{d}</dd></div>)}</dl>
    </section>

    <section className="site-wrap" aria-labelledby="privacy-title">
      <div className="rounded-[1.125rem] bg-[var(--site-tint)] p-6 sm:p-10">
        <h2 id="privacy-title" className="site-h2 max-w-3xl !text-[clamp(1.6rem,1.2rem+1.6vw,2.4rem)]">Teachers see their own classes. Principals see totals.</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed">Pupils’ answers stay private to them and their class teacher. School leaders see whole-school figures, never one pupil’s work.</p>
        <div className="mt-3 flex flex-wrap gap-x-6"><Link href="/safeguarding" className="site-link">Safeguarding</Link><Link href="/your-data" className="site-link">How we handle data</Link></div>
      </div>
    </section>

    <section className="site-wrap pt-16 lg:pt-24" aria-labelledby="subjects-title">
      <h2 id="subjects-title" className="site-h2">Subject support, on the same account</h2>
      <ul className="mt-8 grid gap-x-10 md:grid-cols-3">{PRODUCTS.map((p) => <li key={p.href} className="border-t-2 border-[var(--site-rule)] py-5"><h3 className="site-h3"><Link href={p.href} className="site-link">{p.name}</Link></h3><p className="site-soft mt-1 leading-relaxed">{p.text}</p></li>)}</ul>
    </section>
  </div>;
}
