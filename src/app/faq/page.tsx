import Link from "next/link";

import type { Metadata } from "next";

import { LIVE_SCENARIOS, scenarioMinutes } from "@/lib/illum-world/live";

export const metadata: Metadata = {
  title: "Questions and answers",
  description: "How IllumWorld simulations, career pathways, certificates, accounts and school access work.",
  alternates: { canonical: "/faq" },
};

const minutes = LIVE_SCENARIOS.map(scenarioMinutes);

const FAQ: { id: string; group: string; items: { q: string; a: React.ReactNode }[] }[] = [
  { id: "simulations", group: "Simulations", items: [
    { q: "What is a live simulation?", a: <>A working day in one job, played in your browser. Your manager and colleagues message you, you work with material such as code, data or patient observations, and your answers get replies. <Link href="/world/contracts">See the live simulations</Link>.</> },
    { q: "How long does one take?", a: `A live simulation takes about ${Math.min(...minutes)} to ${Math.max(...minutes)} minutes. Other roles have three short shifts and a practical task. Every role shows its time before you start, and your progress is saved on your device.` },
    { q: "Do I have to play the 3D game?", a: "No. You can open any live simulation straight from the list. The city is there if you’d like to walk to work." },
    { q: "Is this real work experience with the company?", a: "No. Simulations are educational, written by IlluminatED and use fictional people and data. Completing one is not employment or work experience with the company named." },
  ] },
  { id: "pathways", group: "Career pathways", items: [
    { q: "How is a pathway different from a simulation?", a: <>A simulation shows you what a job is like in about half an hour. A <Link href="/pathways">career pathway</Link> teaches the skills over 8 to 10 weeks, with lessons, marked practice and a project each week.</> },
    { q: "Do I need any experience?", a: "No. Every pathway starts from beginner level. You can read all the lessons before you sign up." },
    { q: "Why can’t I finish a pathway in a weekend?", a: "Modules open about 20 hours apart and the certificate needs a minimum number of weeks. That gives you time to practise and makes the certificate mean more." },
  ] },
  { id: "certificates", group: "Certificates", items: [
    { q: "What does a certificate show?", a: "That you completed the activity and passed its checks. It is a record of learning. It is not a regulated qualification and has no external accreditation." },
    { q: "Can an employer or university check it?", a: <>Yes. Certificates saved to an account have a record number that anyone can enter on the <Link href="/verify">verification page</Link>. You can turn public verification off.</> },
    { q: "Can I add it to LinkedIn or my CV?", a: "Yes. Download the PDF, or use the LinkedIn link in My Work, which fills in the details for you." },
  ] },
  { id: "schools", group: "Schools and employers", items: [
    { q: "Can my school set simulations for a class?", a: <>Yes. Teachers can assign a simulation, see who started and finished, and download reports. <Link href="/schools">See how schools use it</Link> or <Link href="/book">request a demo</Link>.</> },
    { q: "What are IllumMaths, IllumScience and IllumEnglish?", a: <>Subject support for Years 7–11, on the same school account. <Link href="/maths">Maths</Link>, <Link href="/science">science</Link> and <Link href="/english">English</Link> each have their own page.</> },
    { q: "Can my company take part?", a: <>Yes. Verify with your work email to open a virtual office, share advice and hold office hours. <Link href="/employers">Read more for employers</Link>.</> },
  ] },
  { id: "accounts", group: "Accounts and your data", items: [
    { q: "Do I need an account?", a: "You can try simulations and read pathway lessons without one. A free account saves certificates and lets you start a pathway. Anyone aged 13 or over can sign up." },
    { q: "How much does it cost?", a: <>It’s free to start. Optional paid plans and school licences are on the <Link href="/pricing">pricing page</Link>.</> },
    { q: "Will my progress follow me to another device?", a: <>Certificates and completed pathway modules are saved to your account. A simulation or project you haven’t finished is saved only in the browser you used. <Link href="/your-data">See what we save</Link>.</> },
    { q: "Something is wrong. Who do I tell?", a: <>Use the <Link href="/contact">contact form</Link>, or <Link href="/about#corrections">report a mistake</Link> in the content.</> },
  ] },
];

export default function FaqPage() {
  return <div className="site-page site-wrap grid gap-10 pt-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.5fr)] lg:gap-20 lg:pt-16">
    <header className="lg:sticky lg:top-28 lg:self-start">
      <h1 className="site-h1-sm">Questions and answers</h1>
      <nav aria-label="Topics" className="mt-7"><ul className="flex flex-wrap gap-x-6 lg:block">{FAQ.map((g) => <li key={g.id}><a href={`#${g.id}`} className="site-link">{g.group}</a></li>)}</ul></nav>
    </header>
    <div className="space-y-14">{FAQ.map((g) => <section key={g.id} id={g.id} className="scroll-mt-28" aria-labelledby={`${g.id}-title`}>
      <h2 id={`${g.id}-title`} className="text-3xl">{g.group}</h2>
      <div className="mt-4 border-t-2 border-[var(--site-rule)]">{g.items.map((i) => <details key={i.q} className="group border-b-2 border-[var(--site-rule)]">
        <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-bold [&::-webkit-details-marker]:hidden">{i.q}<span aria-hidden className="relative size-5 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-[3px] before:-translate-y-1/2 before:rounded before:bg-current after:absolute after:inset-y-0 after:left-1/2 after:w-[3px] after:-translate-x-1/2 after:rounded after:bg-current after:transition-transform group-open:after:scale-y-0" /></summary>
        <div className="max-w-2xl pb-6 text-lg leading-relaxed [&_a]:font-bold [&_a]:text-[var(--site-accent)] [&_a]:underline [&_a]:underline-offset-4">{i.a}</div>
      </details>)}</div>
    </section>)}</div>
  </div>;
}
