import Link from "next/link";

import type { Metadata } from "next";

import { LiveTag } from "@/components/site/role-row";
import { RoleLogo } from "@/components/world/role-logo";
import { DISTRICTS } from "@/lib/illum-world/districts";
import { employers } from "@/lib/illum-world/employers";

export const metadata: Metadata = {
  title: "Employers in IllumWorld",
  description: "Browse the organisations named in IllumWorld simulations: what they do, the roles you can try and how long each certificate takes.",
  alternates: { canonical: "/world/employers" },
};

const plain = (name: string) => name.replace(" District", "");

export default async function EmployersDirectory({ searchParams }: { searchParams: Promise<{ q?: string | string[]; sector?: string | string[] }> }) {
  const query = await searchParams;
  const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v) ?? "";
  const search = one(query.q).trim().slice(0, 80);
  const sector = DISTRICTS.find((d) => d.id === one(query.sector)) ?? null;
  const all = employers();
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = all.filter((e) => {
    const text = `${e.name} ${e.sector} ${e.about} ${e.roles.map((r) => r.title).join(" ")}`.toLowerCase();
    return (!sector || e.districts.includes(plain(sector.name))) && words.every((w) => text.includes(w));
  });
  const used = DISTRICTS.filter((d) => all.some((e) => e.districts.includes(plain(d.name))));

  return <div className="site-page site-wrap pt-12 lg:pt-16">
    <header className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
      <h1 className="site-h1-sm">Try a role at a workplace you know</h1>
      <div className="self-end">
        <p className="site-lead">{all.length} organisations appear in IllumWorld simulations. Pick one to see what it does and which jobs you can try.</p>
        <p className="site-soft mt-3 text-sm leading-6">Simulations are educational and written by IlluminatED. Completing one is not employment or work experience with the company named.</p>
      </div>
    </header>

    <form className="mt-10 grid items-end gap-4 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto]" role="search">
      <label className="font-bold">Company or job<input type="search" name="q" defaultValue={search} placeholder="NHS, engineer, law" className="site-field mt-1.5 font-normal" /></label>
      <label className="font-bold">Sector<select name="sector" defaultValue={sector?.id ?? ""} className="site-field mt-1.5 font-normal"><option value="">All sectors</option>{used.map((d) => <option key={d.id} value={d.id}>{plain(d.name)}</option>)}</select></label>
      <button className="site-btn site-btn-primary">Find employers</button>
    </form>

    <p className="mt-8 font-bold" role="status">{matches.length} {matches.length === 1 ? "employer" : "employers"}{sector ? ` in ${plain(sector.name)}` : ""}{search ? ` for “${search}”` : ""}</p>
    {matches.length ? <ul className="mt-3 grid gap-x-12 md:grid-cols-2">{matches.map((e) => <li key={e.slug} className="border-t-2 border-[var(--site-rule)]">
      <Link href={`/world/employers/${e.slug}`} className="site-row -mx-3 flex h-full min-h-24 items-center gap-4 rounded-xl px-3 py-4">
        <RoleLogo roleId={e.roles[0].id} workplace={e.name} />
        <span className="min-w-0 flex-1">
          <h2 className="text-xl leading-tight">{e.name}</h2>
          <span className="site-soft mt-1 block text-[0.9375rem] leading-snug">{e.about}</span>
        </span>
        <span className="shrink-0 text-right text-sm"><span className="block font-bold tabular-nums">{e.roles.length} {e.roles.length === 1 ? "role" : "roles"}</span>{e.liveRoles.length > 0 && <LiveTag />}</span>
      </Link>
    </li>)}</ul> : <div className="mt-4 border-t-2 border-[var(--site-rule)] py-8">
      <p className="text-lg">No employer matches that search. Try a job title, such as “nurse”, or look at every sector.</p>
      <Link href="/world/employers" className="site-link mt-2">Show all employers</Link>
    </div>}

    <aside className="mt-16 flex flex-wrap items-center justify-between gap-6 rounded-[1.125rem] bg-[var(--site-tint)] p-6 sm:p-8">
      <div className="max-w-xl"><h2 className="text-2xl">Do you work at one of these?</h2><p className="mt-2 leading-relaxed">Verify with your work email to open a virtual office, share advice and hold office hours.</p></div>
      <Link href="/employers" className="site-btn">For employers</Link>
    </aside>
  </div>;
}
