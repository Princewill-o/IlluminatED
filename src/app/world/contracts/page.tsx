import Link from "next/link";

import { ArrowRight, Award, Clock3 } from "lucide-react";

import { RoleLogo } from "@/components/world/role-logo";
import { DISTRICTS, districtById, districtContracts } from "@/lib/illum-world/districts";
import { hasLiveScenario, liveScenario } from "@/lib/illum-world/live";
import {
  ROLE_CONTRACTS,
} from "@/lib/illum-world/role-contracts";
import { certificateMinutes, simulationFormat } from "@/lib/illum-world/timing";

export const metadata = { title: "Virtual work experience | IllumWorld", description: "Try workplace simulations across IllumWorld\u2019s industry districts: three short shifts, practical tasks and a completion certificate." };

export default async function ContractsPage({ searchParams }: { searchParams: Promise<{ q?: string; sector?: string; district?: string; page?: string }> }) {
  const query = await searchParams;
  const search = (query.q ?? "").trim().slice(0, 100);
  const sector = query.sector ?? "";
  const district = districtById(query.district ?? "");
  const inDistrict = district ? new Set(districtContracts(district).map(c => c.id)) : null;
  const matches = ROLE_CONTRACTS.filter(course =>
    (!inDistrict || inDistrict.has(course.id)) &&
    (!sector || course.workplace === sector) &&
    `${course.title} ${course.workplace}`.toLowerCase().includes(search.toLowerCase()));
  matches.sort((a, b) => Number(hasLiveScenario(b.id)) - Number(hasLiveScenario(a.id)));
  const pages = Math.max(1, Math.ceil(matches.length / 18));
  const page = Math.min(pages, Math.max(1, Number.parseInt(query.page ?? "1") || 1));
  const pageHref = (number: number) => "/world/contracts?" + new URLSearchParams({ q: search, sector, ...(district ? { district: district.id } : {}), page: String(number) });

  return (
    <main className="mx-auto max-w-6xl px-5 py-14 text-[#1d1a4a] sm:px-8 dark:text-white">
      <Link
        href="/world"
        className="font-semibold underline underline-offset-4"
      >
        ← IllumWorld
      </Link>
      <header className="mt-6 mb-9 max-w-3xl">
        <h1 className="text-5xl font-black tracking-tight sm:text-6xl">
          {district ? district.name : "Virtual work experience"}
        </h1>
        <p className="mt-5 text-lg">
          {district ? `${district.blurb}. ` : ""}Step into a workplace role inside
          IllumWorld. Each simulation has three self-paced shifts, with a brief,
          a worked example and a knowledge check in each shift.
        </p>
        <p className="mt-3 text-sm">
          Simulations are educational. Completing one is not employment or
          work experience with the company named.
        </p>
      </header>
      <nav aria-label="Districts" className="mb-6 flex flex-wrap gap-2">
        <Link href="/world/contracts" aria-current={!district ? "page" : undefined} className="inline-flex min-h-11 items-center rounded-full border-2 border-[#1d1a4a] px-4 text-sm font-bold aria-[current=page]:bg-[#1d1a4a] aria-[current=page]:text-white dark:border-violet-300">All districts</Link>
        {DISTRICTS.map(d => <Link key={d.id} href={`/world/contracts?district=${d.id}`} aria-current={district?.id === d.id ? "page" : undefined} className="inline-flex min-h-11 items-center rounded-full border-2 border-[#1d1a4a] px-4 text-sm font-bold aria-[current=page]:bg-[#1d1a4a] aria-[current=page]:text-white dark:border-violet-300">{d.name.replace(" District", "")}</Link>)}
      </nav>
      <form className="mb-6 flex flex-wrap items-end gap-3">{district && <input type="hidden" name="district" value={district.id} />}
        <label className="font-bold">Search roles<input name="q" defaultValue={search} className="mt-1 block min-h-11 rounded-lg border bg-white p-2 text-[#1d1a4a]" /></label>
        <label className="font-bold">Workplace or sector<select name="sector" defaultValue={sector} className="mt-1 block min-h-11 rounded-lg border bg-white p-2 text-[#1d1a4a]"><option value="">All sectors</option>{[...new Set(ROLE_CONTRACTS.map(item => item.workplace))].map(name => <option key={name}>{name}</option>)}</select></label>
        <button className="min-h-11 rounded-lg bg-[#5141b5] px-5 font-bold text-white">Find scenarios</button>
      </form>
      <p className="mb-5">{matches.length} scenarios · Page {page} of {pages}</p>
      <p className="mb-6 text-sm">Live simulations run as a working day: messages from your manager and colleagues, real work material and a written deliverable. Other scenarios use three short shifts with knowledge checks and a practical task. Each card shows the time it takes to earn the certificate.</p>
      <div className="grid gap-5 md:grid-cols-3">
        {matches.slice((page - 1) * 18, page * 18).map((course) => (
          <article
            key={course.id}
            className="flex flex-col rounded-3xl border-2 border-[#1d1a4a] bg-white p-6 shadow-[4px_4px_0_#1d1a4a] dark:border-violet-300 dark:bg-[#201b49]"
          >
            <div className="flex items-center gap-3">
              <RoleLogo roleId={course.id} workplace={course.workplace} size="sm" />
              <p className="font-black text-[#5141b5] dark:text-violet-200">
                {course.workplace}
              </p>
            </div>
            {hasLiveScenario(course.id) && <p className="mt-2 inline-flex w-fit rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-black text-emerald-900">Live simulation</p>}
            <p className="mt-2 flex items-center gap-2 text-sm font-bold">
              <Clock3 className="size-4" aria-hidden /> {simulationFormat(course)} · about {certificateMinutes(course)} min to certificate
            </p>
            <h2 className="mt-4 text-2xl font-black">{course.title}</h2>
            <p className="mt-3 mb-6 flex-1 leading-relaxed">{liveScenario(course.id)?.premise ?? course.summary}</p>
            <Link
              href={`/world/contracts/${course.id}`}
              className="flex min-h-11 items-center gap-2 font-bold text-[#5141b5] underline underline-offset-4 dark:text-violet-200"
            >
              Read the contract <ArrowRight className="size-4" aria-hidden />
            </Link>
          </article>
        ))}
      </div>
      <nav aria-label="Scenario pages" className="my-6 flex gap-6">
        {page > 1 && <Link href={pageHref(page - 1)} className="min-h-11 font-bold underline">Previous page</Link>}
        {page < pages && <Link href={pageHref(page + 1)} className="min-h-11 font-bold underline">Next page</Link>}
      </nav>
      <section
        id="certificates"
        className="mt-10 rounded-3xl border-2 border-[#1d1a4a] bg-[#fff3c4] p-6 text-[#1d1a4a]"
      >
        <h2 className="flex items-center gap-2 text-2xl font-black">
          <Award aria-hidden /> Completion certificate
        </h2>
        <p className="mt-2 max-w-3xl">
          Pass all three shift checks to download an IlluminatED certificate for
          the in-game activity. Your progress is saved on this device. The
          certificate records game-course completion and has no external
          accreditation. Each certificate has a record number that anyone,
          such as an employer or university, can check on our{" "}
          <Link href="/verify" className="font-bold underline">verification page</Link>.
        </p>
        <a
          href="/api/world/contracts/data-analyst/certificate"
          className="mt-4 inline-flex min-h-11 items-center font-bold underline underline-offset-4"
        >
          View the marked sample PDF
        </a>
      </section>
    </main>
  );
}
