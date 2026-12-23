import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { CertificateSpecimen } from "@/components/site/certificate-specimen";
import { RoleRow } from "@/components/site/role-row";
import { RoleLogo } from "@/components/world/role-logo";
import { DISTRICTS, districtById, districtContracts } from "@/lib/illum-world/districts";
import { hasLiveScenario, LIVE_SCENARIOS, scenarioMinutes } from "@/lib/illum-world/live";
import { ROLE_CONTRACTS, roleContract } from "@/lib/illum-world/role-contracts";

export const metadata = { title: "Virtual work experience | IllumWorld", description: "Try workplace simulations across IllumWorld’s industry districts: live working days, short shifts, practical tasks and a completion certificate." };

const PER_PAGE = 20;

export default async function ContractsPage({ searchParams }: { searchParams: Promise<{ q?: string; sector?: string; district?: string; page?: string }> }) {
  const query = await searchParams;
  const one = (v: unknown) => (Array.isArray(v) ? String(v[0] ?? "") : typeof v === "string" ? v : "");
  const search = one(query.q).trim().slice(0, 100);
  const workplace = one(query.sector);
  const district = districtById(one(query.district));
  const inDistrict = district ? new Set(districtContracts(district).map((c) => c.id)) : null;
  const matches = ROLE_CONTRACTS.filter((course) =>
    (!inDistrict || inDistrict.has(course.id)) &&
    (!workplace || course.workplace === workplace) &&
    `${course.title} ${course.workplace}`.toLowerCase().includes(search.toLowerCase()));
  matches.sort((a, b) => Number(hasLiveScenario(b.id)) - Number(hasLiveScenario(a.id)));
  const pages = Math.max(1, Math.ceil(matches.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(one(query.page) || "1") || 1));
  const pageHref = (number: number) => `/world/contracts?${new URLSearchParams({ ...(search ? { q: search } : {}), ...(workplace ? { sector: workplace } : {}), ...(district ? { district: district.id } : {}), page: String(number) })}#roles`;
  const front = !search && !workplace && !district && page === 1;

  return <div className="site-page site-wrap pt-12 lg:pt-16">
    <header className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
      <h1 className="site-h1-sm">{district ? district.name : "Virtual work experience"}</h1>
      <div className="self-end">
        <p className="site-lead">{district ? `${district.blurb}. ` : ""}Do a job for a day, on your own schedule. Your answers get replies, and a pass earns a certificate.</p>
        <p className="site-soft mt-3 text-sm leading-6">Simulations are educational. Completing one is not employment or work experience with the company named.</p>
      </div>
    </header>

    {front && <section className="mt-14" aria-labelledby="live-title">
      <h2 id="live-title" className="text-3xl">Live simulations</h2>
      <p className="site-soft mt-2 max-w-2xl leading-relaxed">A whole working day in about half an hour: messages from your team, real material, decisions and a written handover.</p>
      <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-7 md:grid-cols-2">{LIVE_SCENARIOS.map((s) => { const c = roleContract(s.role); return c && <li key={s.role}><Link href={`/world/contracts/${s.role}`} className="site-object group flex h-full flex-col p-5 transition-transform hover:-translate-y-0.5 sm:p-6">
        <span className="flex items-center gap-4"><RoleLogo roleId={s.role} workplace={c.workplace} /><span className="min-w-0 flex-1"><h3 className="site-display text-xl leading-tight font-bold sm:text-2xl">{c.title}</h3><span className="site-soft block">{c.workplace}</span></span><span className="site-display self-start text-2xl tabular-nums">{s.stages[0].clock}</span></span>
        <span className="mt-4 mb-5 block leading-relaxed">{s.premise}</span>
        <span className="mt-auto flex items-center justify-between border-t-2 border-[var(--site-rule)] pt-4 font-bold"><span>{s.stages.length} stages, about {scenarioMinutes(s)} minutes</span><ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden /></span>
      </Link></li>; })}</ul>
    </section>}

    <section id="roles" className="mt-16 min-w-0 scroll-mt-28" aria-labelledby="roles-title">
      <h2 id="roles-title" className="text-3xl">{district ? `Roles in ${district.name.replace(" District", "")}` : "Every role"}</h2>
      <nav aria-label="Districts" className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        <Link href="/world/contracts#roles" aria-current={!district ? "page" : undefined} className="site-chip shrink-0">All districts</Link>
        {DISTRICTS.map((d) => <Link key={d.id} href={`/world/contracts?district=${d.id}#roles`} aria-current={district?.id === d.id ? "page" : undefined} className="site-chip shrink-0">{d.name.replace(" District", "")}</Link>)}
      </nav>
      <form action="/world/contracts#roles" role="search" className="mt-5 grid items-end gap-4 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto]">
        {district && <input type="hidden" name="district" value={district.id} />}
        <label className="font-bold">Search roles<input type="search" name="q" defaultValue={search} placeholder="Engineer, paramedic, chef" className="site-field mt-1.5 font-normal" /></label>
        <label className="font-bold">Workplace<select name="sector" defaultValue={workplace} className="site-field mt-1.5 font-normal"><option value="">All workplaces</option>{[...new Set(ROLE_CONTRACTS.map((item) => item.workplace))].sort((a, b) => a.localeCompare(b)).map((name) => <option key={name}>{name}</option>)}</select></label>
        <button className="site-btn site-btn-primary">Find roles</button>
      </form>
      <p className="mt-8 font-bold" role="status">{matches.length} {matches.length === 1 ? "role" : "roles"}{pages > 1 ? `, page ${page} of ${pages}` : ""}</p>
      {matches.length ? <ul className="mt-3 grid grid-cols-1 gap-x-12 md:grid-cols-2">{matches.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((course) => <li key={course.id} className="border-t-2 border-[var(--site-rule)]"><RoleRow contract={course} /></li>)}</ul>
        : <div className="mt-3 border-t-2 border-[var(--site-rule)] py-8"><p className="text-lg">No roles match that search. Try fewer words, or look across every district.</p><Link href="/world/contracts#roles" className="site-link mt-2">Show every role</Link></div>}
      {pages > 1 && <nav aria-label="Pages of roles" className="mt-8 flex gap-3">
        {page > 1 && <Link href={pageHref(page - 1)} className="site-btn">Previous page</Link>}
        {page < pages && <Link href={pageHref(page + 1)} className="site-btn">Next page</Link>}
      </nav>}
      <p className="mt-6">Looking for a company? <Link href="/world/employers" className="site-link">Browse employers</Link></p>
    </section>

    <section id="certificates" className="mt-20 grid scroll-mt-28 items-center gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16" aria-labelledby="cert-title">
      <div>
        <h2 id="cert-title" className="site-h2">Your completion certificate</h2>
        <p className="site-lead mt-5">Pass every check and download an IlluminatED certificate. Sign in to keep it in My Work with a record number that anyone, such as an employer or university, can look up.</p>
        <p className="site-soft mt-4 max-w-xl text-sm leading-6">Progress is saved on this device. The certificate records that you completed the learning activity and has no external accreditation.</p>
        <div className="mt-5 flex flex-wrap gap-x-6"><a href="/api/world/contracts/data-analyst/certificate" className="site-link">View a sample PDF</a><Link href="/verify" className="site-link">Verify a certificate</Link></div>
      </div>
      <CertificateSpecimen title="Data Analyst" workplace="Microsoft" detail="Completed a workplace simulation and passed its checks." className="site-settle mx-auto w-full max-w-md" />
    </section>
  </div>;
}
