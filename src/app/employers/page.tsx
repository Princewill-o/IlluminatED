import Link from "next/link";

import type { Metadata } from "next";

import { RoleLogo } from "@/components/world/role-logo";
import { employers } from "@/lib/illum-world/employers";
import { companyLogo } from "@/lib/illum-world/logos";

export const metadata: Metadata = {
  title: "For employers",
  description:
    "Give your company a virtual office in IllumWorld. Verify with your work email, share advice and hold office hours with people choosing their careers.",
  alternates: { canonical: "/employers" },
};

const STEPS = [
  ["Verify your company", "We send a code to your work email address. Your team gets a Verified badge everywhere it appears."],
  ["Open your office", "A walkable office named after your company, with a reception, an advice desk and meeting rooms."],
  ["Share advice", "Post tips about your industry, applications and apprenticeships for learners to read on your page."],
  ["Hold office hours", "Publish slots. Learners book one and meet you in your office’s meeting room."],
];

const SAFETY = [
  ["Under 18s", "They can only message you after a parent or carer approves. Those chats are checked, moderators can see them and contact details can’t be shared."],
  ["Adults", "Conversations with learners aged 18 and over are end-to-end encrypted. We can’t read them."],
  ["Your team", "Employer accounts are for people aged 18+ who work at the company. We may suspend any office that breaks our rules."],
];

export default function EmployersPage() {
  const shown = employers().filter((e) => companyLogo(e.name)).slice(0, 12);
  return <div className="site-page">
    <header className="site-wrap grid items-center gap-12 pt-12 pb-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:pt-16 lg:pb-24">
      <div>
        <h1 className="site-h1-sm">Meet people while they’re still deciding</h1>
        <p className="site-lead mt-5">IllumWorld is a city where learners try jobs before they choose one. Open an office there, share what your industry is really like and answer their questions.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Link href="/employers/join" className="site-btn site-btn-primary">Verify your company</Link><Link href="/contact" className="site-btn">Talk to us</Link></div>
      </div>
      {/* An office front, drawn for this page. */}
      <figure>
        <svg viewBox="0 0 520 380" role="img" aria-label="Drawing of a virtual office with a sign reading Your company" className="w-full">
          <path d="M20 350h480" stroke="var(--site-line)" strokeWidth="4" strokeLinecap="round" />
          <rect x="70" y="60" width="380" height="290" rx="14" fill="#5141b5" stroke="#1d1a4a" strokeWidth="4" />
          <rect x="110" y="34" width="300" height="62" rx="12" fill="#ffd23f" stroke="#1d1a4a" strokeWidth="4" />
          <text x="260" y="75" textAnchor="middle" fill="#1d1a4a" fontSize="30" fontWeight="750" className="site-display">Your company</text>
          {[0, 1, 2].map((c) => [0, 1].map((r) => <rect key={`${c}${r}`} x={100 + c * 114} y={120 + r * 66} width="92" height="50" rx="8" fill={(c + r) % 3 === 0 ? "#fff3c4" : "#cfe6ff"} stroke="#1d1a4a" strokeWidth="4" />))}
          <rect x="206" y="262" width="108" height="88" rx="8" fill="#cfe6ff" stroke="#1d1a4a" strokeWidth="4" /><path d="M260 262v88" stroke="#1d1a4a" strokeWidth="4" />
          <rect x="100" y="272" width="84" height="46" rx="8" fill="#fff" stroke="#1d1a4a" strokeWidth="4" /><text x="142" y="301" textAnchor="middle" fill="#1d1a4a" fontSize="17" fontWeight="700">Advice</text>
          <rect x="336" y="272" width="84" height="46" rx="8" fill="#fff" stroke="#1d1a4a" strokeWidth="4" /><text x="378" y="301" textAnchor="middle" fill="#1d1a4a" fontSize="17" fontWeight="700">Meet us</text>
          <path d="M480 350v-58" stroke="#1d1a4a" strokeWidth="6" /><circle cx="480" cy="272" r="26" fill="#4faf7b" stroke="#1d1a4a" strokeWidth="4" />
          <path d="M40 350v-44" stroke="#1d1a4a" strokeWidth="6" /><circle cx="40" cy="290" r="21" fill="#4faf7b" stroke="#1d1a4a" strokeWidth="4" />
        </svg>
      </figure>
    </header>

    <section className="site-wrap" aria-labelledby="steps-title">
      <h2 id="steps-title" className="site-h2">From work email to open office</h2>
      <ol className="mt-8 grid gap-x-14 md:grid-cols-2">{STEPS.map(([t, d], i) => <li key={t} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-4 border-t-2 border-[var(--site-rule)] py-6"><span aria-hidden className="site-display text-3xl leading-none tabular-nums">{i + 1}</span><div><h3 className="site-h3">{t}</h3><p className="mt-1.5 leading-relaxed">{d}</p></div></li>)}</ol>
    </section>

    <section className="mt-16 bg-[#1d1a4a] text-white lg:mt-24 dark:bg-[#121036]" aria-labelledby="safe-title">
      <div className="site-wrap grid gap-10 py-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:gap-20 lg:py-20">
        <div><h2 id="safe-title" className="site-h2">Safeguarding comes first</h2><Link href="/safeguarding" className="mt-5 inline-flex min-h-11 items-center font-bold underline underline-offset-4 focus-visible:outline-[#ffd23f]">Read our safeguarding rules</Link></div>
        <dl>{SAFETY.map(([t, d]) => <div key={t} className="border-t-2 border-white/25 py-5 first:border-t-0 first:pt-0"><dt className="site-h3">{t}</dt><dd className="mt-1.5 max-w-2xl leading-relaxed text-white/85">{d}</dd></div>)}</dl>
      </div>
    </section>

    <section className="site-wrap pt-16 lg:pt-24" aria-labelledby="profiles-title">
      <h2 id="profiles-title" className="site-h2">See how companies appear</h2>
      <p className="site-lead mt-4">Every organisation named in a simulation has a profile with its roles, the skills involved and a link to its official site.</p>
      <ul className="mt-7 flex flex-wrap gap-2.5">{shown.map((e) => <li key={e.slug}><Link href={`/world/employers/${e.slug}`} aria-label={e.name} className="block rounded-2xl"><RoleLogo roleId={e.roles[0].id} workplace={e.name} /></Link></li>)}</ul>
      <p className="site-soft mt-4 max-w-2xl text-sm leading-6">Simulations are educational and written by IlluminatED.</p>
      <Link href="/world/employers" className="site-link mt-1">Browse employer profiles</Link>
    </section>
  </div>;
}
