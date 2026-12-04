import Link from "next/link";

import { ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";

import { DISTRICTS } from "@/lib/illum-world/districts";
import { ROLE_CONTRACTS } from "@/lib/illum-world/role-contracts";

export const metadata: Metadata = {
  title: "For schools, colleges & universities",
  description: "Bring career education to life with IllumWorld: virtual workplaces and workplace simulations for students from Year 7 to university, with a pilot to start.",
  alternates: { canonical: "/schools" },
};

const STAGES = [
  { group: "Years 7–9", focus: "Career exploration and industry discovery", use: "Walk the districts and try introductory role scenarios to see what different jobs involve." },
  { group: "Years 10–11", focus: "Workplace preparation and career pathways", use: "Complete three-shift simulations and talk through the decisions students made." },
  { group: "Sixth form", focus: "University, apprenticeship and employment preparation", use: "Try in-depth company simulations linked to the routes students are applying for." },
  { group: "College", focus: "Industry-specific skills development", use: "Focus on the district that matches each course, from engineering to hospitality." },
  { group: "University", focus: "Graduate employability and internship preparation", use: "Practise the tasks graduate roles involve before applications and assessment centres." },
  { group: "Adult learners", focus: "Reskilling and career transitions", use: "Compare sectors quickly before committing to retraining." },
];

const NOW = [
  "Free student access to every IllumWorld district",
  "Assign any simulation to a class and see who started and completed it",
  "Read each pupil’s handover note from the simulations they finish",
  "A careers dashboard showing participation, industries explored and skills practised",
  "Reports to download as CSV or PDF for your careers programme",
  "Downloadable completion certificates for each simulation",
  "A guided pilot lesson you can run with a class",
  "Data protection and safeguarding pack before you sign",
];

export default function SchoolsPage() {
  const inDepth = ROLE_CONTRACTS.filter(c => !c.workplaceId.startsWith("training-")).length;
  return <main className="container max-w-6xl py-12 sm:py-16">
    <header className="max-w-3xl">
      <p className="text-xs font-black uppercase tracking-[.22em] text-primary">For schools, colleges & universities</p>
      <h1 className="mt-4 text-4xl font-black tracking-tight text-balance sm:text-6xl">Career education students actually take part in.</h1>
      <p className="mt-5 text-lg leading-8 text-muted-foreground">IllumWorld lets students step into virtual workplaces across {DISTRICTS.length} industry districts. They try {inDepth} in-depth company simulations and {ROLE_CONTRACTS.length - inDepth} introductory role scenarios before choosing a subject, course or career.</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link href="/book" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 font-bold text-primary-foreground">Request a demo <ArrowRight className="size-4" aria-hidden /></Link>
        <Link href="/pricing#institutions" className="inline-flex min-h-12 items-center rounded-full border px-6 font-bold hover:bg-muted">See pricing</Link>
        <Link href="/world/pilot" className="inline-flex min-h-12 items-center px-2 font-bold underline underline-offset-4">Plan a pilot lesson</Link>
      </div>
    </header>

    <section className="mt-14" aria-labelledby="stages-title">
      <h2 id="stages-title" className="text-3xl font-black">Use it at every stage</h2>
      <p className="mt-2 max-w-2xl text-muted-foreground">Suggested ways to use IllumWorld with each age group.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {STAGES.map(s => <article key={s.group} className="rounded-3xl border bg-card p-6">
          <p className="text-xs font-black uppercase tracking-widest text-primary">{s.group}</p>
          <h3 className="mt-2 text-lg font-black">{s.focus}</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{s.use}</p>
        </article>)}
      </div>
    </section>

    <section className="mt-14 grid gap-8 lg:grid-cols-2" aria-labelledby="included-title">
      <div className="rounded-3xl border bg-card p-6 sm:p-8">
        <h2 id="included-title" className="text-2xl font-black">What your school gets today</h2>
        <ul className="mt-5 space-y-3 text-sm">{NOW.map(i => <li key={i} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />{i}</li>)}</ul>
      </div>
      <div className="rounded-3xl border bg-muted/50 p-6 sm:p-8">
        <h2 className="text-2xl font-black">Built for careers leaders</h2>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">Teachers see each pupil in the classes they run. Principals see whole-school totals, never an individual pupil’s work. Pupils’ answers stay private to them and their class teacher.</p>
        <p className="mt-5 text-xs leading-6 text-muted-foreground">IllumWorld supports your careers programme. It does not on its own meet every statutory or institutional work experience requirement.</p>
      </div>
    </section>
  </main>;
}
