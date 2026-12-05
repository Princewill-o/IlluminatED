import Image from "next/image";
import Link from "next/link";

import { ArrowRight, Award, Briefcase, Building2, Check, Clock3, Compass, GraduationCap, LayoutDashboard, Map, School } from "lucide-react";
import type { Metadata } from "next";

import { ProductBrand } from "@/components/products/product-brand";
import { SiteStructuredData } from "@/components/seo/structured-data";
import { RoleLogo } from "@/components/world/role-logo";
import { DISTRICTS, districtContracts, districtRoles } from "@/lib/illum-world/districts";
import { hasLiveScenario } from "@/lib/illum-world/live";
import { ROLE_CONTRACTS, roleContract } from "@/lib/illum-world/role-contracts";
import { certificateMinutes } from "@/lib/illum-world/timing";

export const metadata: Metadata = {
  title: { absolute: "IllumWorld by IlluminatED | Experience your future before you choose it" },
  description: "Explore real-world careers, enter virtual workplaces, complete workplace simulations and build skills before you choose your next step. For students, schools and employers.",
  alternates: { canonical: "/" },
};

const display = "[font-family:var(--font-geist-sans)] font-semibold tracking-[-0.035em]";
const soft = "text-[var(--sky-soft)]";
const frame = "rounded-3xl border-[3px] border-[#1d1a4a] bg-[var(--sky-card)] shadow-[6px_6px_0_#1d1a4a] dark:border-white/75 dark:shadow-[6px_6px_0_rgba(179,175,255,0.4)]";
const button = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-[3px] border-[#1d1a4a] px-6 py-3 font-bold shadow-[4px_4px_0_#1d1a4a] transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:transform-none";

/** Hand-written simulations shown first. Each must exist in ROLE_CONTRACTS. */
const FEATURED = ["software-engineer", "data-analyst", "cybersecurity-analyst", "career-healthcare-nurse", "risk-analyst", "ai-engineer"];

const QUICK_LINKS = [
  { href: "/careers", label: "Explore careers", icon: Compass },
  { href: "/world/contracts", label: "Virtual work experience", icon: Briefcase },
  { href: "/companies", label: "Browse employers", icon: Building2 },
  { href: "/schools", label: "For schools & universities", icon: School },
  { href: "/employers", label: "For employers", icon: GraduationCap },
];

function Cloud({ className }: { className: string }) {
  return <svg aria-hidden="true" viewBox="0 0 200 90" className={`landing-drift pointer-events-none absolute hidden sm:block dark:hidden ${className}`}>
    <path d="M30 80 Q5 80 8 60 Q10 42 32 44 Q34 18 62 20 Q78 2 104 14 Q130 4 140 30 Q170 24 176 50 Q196 56 190 72 Q186 82 168 80 Z" fill="#fff" stroke="#1d1a4a" strokeWidth="5" strokeLinejoin="round" />
  </svg>;
}

function Shot({ src, alt, className, priority = false }: { src: string; alt: string; className: string; priority?: boolean }) {
  return <figure className={`landing-pop absolute overflow-hidden rounded-2xl border-4 border-[#1d1a4a] bg-white shadow-[8px_8px_0_#1d1a4a] dark:border-white/85 dark:shadow-[8px_8px_0_rgba(179,175,255,0.45)] ${className}`}>
    <Image src={src} alt={alt} width={1600} height={900} sizes="(min-width:1024px) 680px, 95vw" priority={priority} className="h-full w-full object-cover" />
  </figure>;
}

export default function Home() {
  const districts = DISTRICTS.map(d => ({ ...d, simulations: districtContracts(d).length, roles: districtRoles(d).length }));
  const featured = FEATURED.map(roleContract).filter(c => c !== null);
  const districtOf = (id: string) => DISTRICTS.find(d => districtContracts(d).some(c => c.id === id))?.name.replace(" District", "");
  const inDepth = ROLE_CONTRACTS.filter(c => !c.workplaceId.startsWith("training-")).length;
  const stats = [
    { value: inDepth, label: "in-depth company simulations" },
    { value: ROLE_CONTRACTS.length - inDepth, label: "introductory role scenarios" },
    { value: DISTRICTS.length, label: "industry districts" },
  ];

  return <div className="learning-home landing-sky relative isolate -mt-24 overflow-hidden pt-24 text-[var(--sky-ink)]">
    <SiteStructuredData />
    <div aria-hidden="true" className="landing-stars-tile pointer-events-none absolute inset-0 hidden dark:block" />

    <section className="relative" aria-labelledby="hero-title">
      <div aria-hidden="true" className="absolute right-[7%] top-14 hidden size-16 rounded-full border-4 border-[#1d1a4a] bg-[#ffd23f] shadow-[0_0_0_14px_rgba(255,210,63,0.3)] lg:block dark:border-transparent dark:bg-[#fff8e1] dark:shadow-[0_0_60px_20px_rgba(255,244,214,0.3)]" />
      <Cloud className="left-[3%] top-16 w-36" />
      <Cloud className="right-[12%] top-72 w-24 [animation-duration:26s]" />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-5 pt-12 text-center sm:pt-20">
        <p className="rounded-full border-[3px] border-[#1d1a4a] bg-[#ffd23f] px-4 py-2 text-xs font-black text-[#1d1a4a] shadow-[3px_3px_0_#1d1a4a] sm:text-sm">ILLUMWORLD · CAREERS YOU CAN STEP INTO</p>
        <h1 id="hero-title" className={`${display} mt-8 max-w-4xl text-5xl leading-[1.04] text-balance sm:text-7xl`}>Experience your future <span className="learning-hero-gradient">before you choose it.</span></h1>
        <p className={`mt-6 max-w-2xl text-lg leading-8 ${soft}`}>Explore real-world careers, enter virtual workplaces, complete professional challenges, develop valuable skills and discover opportunities with employers, all within one interactive world.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/games/world?map=city" className={`${button} landing-shine relative overflow-hidden bg-[#5b56c8] text-white`}>Enter IllumWorld <ArrowRight className="size-4" aria-hidden /></Link>
          <Link href="/careers" className={`${button} bg-white text-[#1d1a4a]`}>Explore careers <Compass className="size-4" aria-hidden /></Link>
        </div>
        <nav aria-label="Start here" className={`mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm font-semibold ${soft}`}>
          {QUICK_LINKS.slice(1).map(({ href, label, icon: Icon }) => <Link key={href} href={href} className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4"><Icon className="size-4" aria-hidden />{label}</Link>)}
        </nav>
      </div>

      <div className="relative mx-auto mt-10 h-[270px] max-w-7xl sm:h-[420px] lg:h-[500px]" aria-label="Inside IllumWorld">
        <Shot src="/landing/world-current-workplace.jpg" alt="A character approaching a workplace helpdesk inside IllumWorld" className="left-[2%] top-12 hidden h-[220px] w-[340px] -rotate-6 md:block lg:h-[280px] lg:w-[420px]" />
        <Shot src="/landing/world-university.webp" alt="The university building in IllumWorld’s career city" className="right-[2%] top-16 hidden h-[220px] w-[340px] rotate-6 md:block lg:h-[270px] lg:w-[430px]" />
        <Shot src="/landing/world-current-square.jpg" alt="IllumWorld’s town hall and fountain square, captured inside the game" priority className="left-1/2 top-3 z-10 h-[230px] w-[88%] -translate-x-1/2 sm:h-[340px] sm:w-[560px] lg:h-[410px] lg:w-[680px]" />
        <Link href="/world" className="landing-bob absolute -top-4 left-[7%] z-20 rounded-2xl border-[3px] border-[#1d1a4a] bg-[#fff8e8] p-2.5 text-[#1d1a4a] shadow-[4px_4px_0_#1d1a4a] sm:left-[15%]"><ProductBrand product="world" className="text-sm sm:text-base" /></Link>
        <span className="landing-bob absolute bottom-2 right-[7%] z-20 rounded-full border-[3px] border-[#1d1a4a] bg-[#b9f0c9] px-4 py-2 text-sm font-black text-[#1d1a4a] shadow-[4px_4px_0_#1d1a4a] [animation-delay:-2s] sm:bottom-7 sm:right-[17%]">Walk in. Try the job. Decide.</span>
      </div>
    </section>

    <section aria-label="IllumWorld in numbers" className="relative mx-auto max-w-5xl px-5 pt-6">
      <dl className={`${frame} grid divide-y-[3px] divide-[#1d1a4a] sm:grid-cols-3 sm:divide-x-[3px] sm:divide-y-0 dark:divide-white/40`}>
        {stats.map(s => <div key={s.label} className="p-6 text-center"><dt className={`text-sm font-semibold ${soft}`}>{s.label}</dt><dd className={`${display} order-first text-4xl`}>{s.value}</dd></div>)}
      </dl>
    </section>

    <section id="districts" className="relative mx-auto max-w-7xl scroll-mt-28 px-5 py-16 sm:px-8 sm:py-20" aria-labelledby="districts-title">
      <div className="mx-auto max-w-2xl text-center"><p className="text-sm font-black text-[var(--sky-accent)]">EXPLORE THE WORLD</p><h2 id="districts-title" className={`${display} mt-3 text-4xl sm:text-5xl`}>Every district is an industry.</h2><p className={`mt-5 leading-7 ${soft}`}>Walk the city or jump straight in. Each district holds workplaces, roles and simulations, so you can find out what you actually enjoy, not just what pays.</p></div>
      <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {districts.map(d => <li key={d.id}><Link href={`/world/contracts?district=${d.id}`} className={`${frame} group flex h-full flex-col p-6 transition hover:-translate-y-1 motion-reduce:transform-none`}>
          <span aria-hidden className="h-2 w-12 rounded-full" style={{ backgroundColor: d.colour }} />
          <h3 className="mt-4 text-xl font-black">{d.name}</h3>
          <p className={`mt-2 flex-1 text-sm leading-6 ${soft}`}>{d.blurb}</p>
          <p className="mt-5 flex items-center justify-between text-sm font-bold"><span>{d.simulations} scenarios · {d.roles} roles</span><ArrowRight className="size-4 transition group-hover:translate-x-1 motion-reduce:transform-none" aria-hidden /></p>
        </Link></li>)}
        <li><Link href="/careers" className={`${frame} group flex h-full flex-col border-dashed p-6 transition hover:-translate-y-1 motion-reduce:transform-none`}>
          <Map className="size-6" aria-hidden />
          <h3 className="mt-4 text-xl font-black">Career District</h3>
          <p className="mt-2 flex-1 text-sm leading-6">Careers advice, apprenticeships, interviews and real opportunities in one place.</p>
          <p className="mt-5 flex items-center justify-between text-sm font-bold"><span>Careers & opportunities</span><ArrowRight className="size-4 transition group-hover:translate-x-1 motion-reduce:transform-none" aria-hidden /></p>
        </Link></li>
      </ul>
    </section>

    <section id="how-it-works" className="relative mx-auto max-w-7xl scroll-mt-28 px-5 py-12 sm:px-8 sm:py-16" aria-labelledby="sim-title"><div className={`${frame} grid gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:p-12`}>
      <div><p className="inline-flex items-center gap-2 text-sm font-black text-[var(--sky-accent)]"><Briefcase className="size-5" aria-hidden /> VIRTUAL WORK EXPERIENCE</p><h2 id="sim-title" className={`${display} mt-5 text-4xl sm:text-5xl`}>Real tasks.<br />Real decisions.</h2><p className={`mt-5 max-w-lg leading-7 ${soft}`}>Live simulations put you in the role for a working day: your manager and colleagues message you, you work with real material like code, data or patient observations, make decisions that have consequences, and write the deliverable. Then you get feedback on each skill.</p>
        <ol className="mt-7 space-y-4">{["Pick a role and see exactly how long it takes to earn the certificate.","Read the brief, learn the skill and make a practical decision.","Work through a simulated day: messages from your team, real material, decisions and a write-up.","Keep a completion certificate you can add to your CV."].map((step,i)=><li key={step} className="flex items-start gap-3 text-sm leading-6"><span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-[#1d1a4a] bg-[#ffd76a] font-black text-[#1d1a4a]">{i+1}</span>{step}</li>)}</ol>
      </div>
      <div><h3 className="text-lg font-black">Popular simulations</h3><ul className="mt-4 grid gap-3 sm:grid-cols-2">{featured.map(c => <li key={c.id}><Link href={`/world/contracts/${c.id}`} className="flex h-full flex-col rounded-2xl bg-white/60 p-4 transition hover:bg-white dark:bg-white/5 dark:hover:bg-white/10">
        <span className="flex items-center gap-2.5"><RoleLogo roleId={c.id} workplace={c.workplace} size="sm" /><span className={`text-xs font-bold ${soft}`}>{c.workplace} · {districtOf(c.id) ?? "IllumWorld"}</span></span>
        <span className="mt-1 font-black">{c.title}</span>
        <span className={`mt-2 flex items-center gap-1.5 text-xs ${soft}`}><Clock3 className="size-3.5" aria-hidden /> {hasLiveScenario(c.id) ? "Live simulation · " : ""}{certificateMinutes(c)} min to certificate</span>
      </Link></li>)}</ul>
      <Link href="/world/contracts" className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4">See all {ROLE_CONTRACTS.length} scenarios <ArrowRight className="size-4" aria-hidden /></Link></div>
    </div></section>

    <section className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8" aria-labelledby="sizes-title">
      <div className={`${frame} grid gap-8 p-7 sm:p-10 md:grid-cols-[1.1fr_1fr_1fr]`}>
        <div><p className="text-sm font-black text-[var(--sky-accent)]">LEARN PROPERLY</p><h2 id="sizes-title" className={`${display} mt-3 text-4xl`}>Try it in 30 minutes. Learn it in 8 weeks.</h2><p className={`mt-4 leading-7 ${soft}`}>Every live simulation is backed by a career pathway that teaches the skills properly.</p><Link href="/pathways" className="mt-5 inline-flex min-h-11 items-center gap-2 font-bold">Explore career pathways <ArrowRight className="size-4" aria-hidden /></Link></div>
        <div><h3 className="text-xl font-black">Live simulation</h3><ul className={`mt-3 space-y-2 text-sm ${soft}`}><li>About 25–35 minutes</li><li>A working day with your team</li><li>Certificate of completion</li></ul></div>
        <div><h3 className="text-xl font-black">Career pathway</h3><ul className={`mt-3 space-y-2 text-sm ${soft}`}><li>6–10 weeks, about 5 hours a week</li><li>Lessons, practice, weekly projects and free courses from The Open University, Harvard and more</li><li>A certificate that can’t be rushed</li></ul></div>
      </div>
    </section>

    <section className="relative mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-2" aria-labelledby="ways-title">
      <h2 id="ways-title" className="sr-only">Two ways in</h2>
      <div className={`${frame} p-7 sm:p-9`}><Map className="size-8 text-[var(--sky-accent)]" aria-hidden /><h3 className={`${display} mt-5 text-3xl`}>Walk the world.</h3><p className={`mt-4 leading-7 ${soft}`}>Create your character, explore the districts, walk into a workplace and meet the people who work there.</p><Link href="/games/world?map=city" className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold">Enter IllumWorld <ArrowRight className="size-4" aria-hidden /></Link></div>
      <div className={`${frame} p-7 sm:p-9`}><LayoutDashboard className="size-8 text-[var(--sky-accent)]" aria-hidden /><h3 className={`${display} mt-5 text-3xl`}>Or skip straight to the work.</h3><p className={`mt-4 leading-7 ${soft}`}>No time to explore? Launch any simulation from your dashboard. The 3D world is there to enjoy, never a barrier to finishing a task.</p><Link href="/dashboard" className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold">Open my dashboard <ArrowRight className="size-4" aria-hidden /></Link></div>
    </section>

    <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2" aria-labelledby="record-title">
      <div><p className="inline-flex items-center gap-2 text-sm font-black text-[var(--sky-accent)]"><Award className="size-5" aria-hidden /> SOMETHING TO SHOW FOR IT</p><h2 id="record-title" className={`${display} mt-4 text-4xl sm:text-5xl`}>Finish the simulation.<br />Keep the proof.</h2><p className={`mt-5 leading-7 ${soft}`}>Every simulation lists its shifts, time and completion requirements up front. Pass the checks to earn an IlluminatED completion certificate you can download, add to your CV and share on LinkedIn. Anyone can check it on our verification page.</p><ul className="mt-6 space-y-3">{["Choose a role that interests you.","Practise through three focused shifts.","Download a record of the simulation you completed."].map(item=><li key={item} className="flex gap-3 text-sm leading-6"><Check className="mt-1 size-4 shrink-0 text-[var(--sky-accent)]" aria-hidden />{item}</li>)}</ul><Link href="/world/contracts#certificates" className="mt-7 inline-flex min-h-11 items-center font-bold underline underline-offset-4">How certificates work</Link><p className={`mt-4 text-xs leading-6 ${soft}`}>Simulations are educational. A completion certificate records the activity you finished; it is not employment with any company and is not a regulated qualification.</p></div>
      <figure className={`${frame} -rotate-1 p-3 sm:p-5`}><Image src="/landing/world-current-workplace.jpg" alt="An IllumWorld character approaching a workplace helpdesk" width={750} height={410} sizes="(min-width:1024px) 50vw, 95vw" className="aspect-[4/3] w-full rounded-xl object-cover" /><figcaption className={`mt-4 px-2 text-center text-xs leading-5 ${soft}`}>Your character. A virtual workplace. A practical way to try a career.</figcaption></figure>
    </section>

    <section id="organisations" className="relative mx-auto max-w-7xl scroll-mt-28 px-5 py-16 sm:px-8" aria-labelledby="orgs-title">
      <div className="mx-auto max-w-2xl text-center"><p className="text-sm font-black text-[var(--sky-accent)]">FOR ORGANISATIONS</p><h2 id="orgs-title" className={`${display} mt-3 text-4xl sm:text-5xl`}>Bridge education and employment.</h2></div>
      <div className="mt-12 grid gap-8 md:grid-cols-2">
        <div className={`${frame} flex flex-col p-7 sm:p-9`}><School className="size-8 text-[var(--sky-accent)]" aria-hidden /><h3 className={`${display} mt-5 text-3xl`}>Schools, colleges & universities</h3><p className={`mt-4 leading-7 ${soft}`}>Give students a hands-on way to explore careers, then see who started and completed each simulation you set. Start with a pilot before you commit to an annual licence.</p>
          <ul className="mt-5 flex-1 space-y-2 text-sm">{["Assign simulations to classes and track completion","Completion certificates for every simulation","Data protection and safeguarding pack before you sign"].map(i=><li key={i} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-[var(--sky-accent)]" aria-hidden />{i}</li>)}</ul>
          <div className="mt-7 flex flex-wrap gap-4"><Link href="/book" className={`${button} bg-[#5b56c8] text-white`}>Request a demo <ArrowRight className="size-4" aria-hidden /></Link><Link href="/pricing" className="inline-flex min-h-12 items-center font-bold underline underline-offset-4">Pilot pricing</Link></div></div>
        <div className={`${frame} flex flex-col p-7 sm:p-9`}><Building2 className="size-8 text-[var(--sky-accent)]" aria-hidden /><h3 className={`${display} mt-5 text-3xl`}>Employers</h3><p className={`mt-4 leading-7 ${soft}`}>Introduce young people to your industry from your own virtual office in IllumWorld. Share advice, hold office hours and point students to your real opportunities.</p>
          <ul className="mt-5 flex-1 space-y-2 text-sm">{["Verified with your work email","Your own virtual office and office hours","Safeguarding built in for contact with students"].map(i=><li key={i} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-[var(--sky-accent)]" aria-hidden />{i}</li>)}</ul>
          <div className="mt-7 flex flex-wrap gap-4"><Link href="/employers" className={`${button} bg-white text-[#1d1a4a]`}>Partner with us <ArrowRight className="size-4" aria-hidden /></Link><Link href="/companies" className="inline-flex min-h-12 items-center font-bold underline underline-offset-4">Browse employers</Link></div></div>
      </div>
    </section>

    <section className="relative mx-auto max-w-4xl px-5 pb-24 pt-10 text-center sm:pb-32" aria-labelledby="start-title"><h2 id="start-title" className={`${display} text-4xl sm:text-6xl`}>Which future will you try first?</h2><p className={`mx-auto mt-5 max-w-lg leading-7 ${soft}`}>Pick a district, step into a role and see if it fits. It’s free to start.</p><div className="mt-8 flex flex-wrap justify-center gap-4"><Link href="/games/world?map=city" className={`${button} bg-[#5b56c8] text-white`}>Enter IllumWorld <ArrowRight className="size-4" aria-hidden /></Link><Link href="#districts" className={`${button} bg-white text-[#1d1a4a]`}>See the districts</Link></div></section>
  </div>;
}
