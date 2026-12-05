import Link from "next/link";

import { AlertTriangle, Download, FileText } from "lucide-react";

import type { CareersReport } from "@/lib/school/careers";

const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" });
const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "–");

function Bars({ rows, label }: { rows: { name: string; value: number; colour?: string }[]; label: string }) {
  const max = Math.max(1, ...rows.map(r => r.value));
  return <ul className="mt-4 space-y-2.5" aria-label={label}>
    {rows.map(r => <li key={r.name} className="grid grid-cols-[minmax(0,10rem)_1fr_2.5rem] items-center gap-3 text-sm">
      <span className="truncate">{r.name}</span>
      <span className="h-2.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${(r.value / max) * 100}%`, ...(r.colour ? { backgroundColor: r.colour } : {}) }} /></span>
      <span className="text-right font-semibold tabular-nums">{r.value}</span>
    </li>)}
  </ul>;
}

export function CareersDashboard({ report, canSeeSchool }: { report: CareersReport; canSeeSchool: boolean }) {
  const t = report.totals;
  const tiles = [
    ["Pupils", t.pupils.toLocaleString("en-GB")],
    ["Completed a simulation", `${t.activePupils.toLocaleString("en-GB")} (${pct(t.activePupils, t.pupils)})`],
    ["Simulations completed", t.completions.toLocaleString("en-GB")],
    ["In the last 30 days", t.completionsLast30.toLocaleString("en-GB")],
    ["Assignments set", t.assignmentsSet.toLocaleString("en-GB")],
  ];
  const exportHref = (format: "csv" | "pdf") => `/school/careers/export?scope=${report.scope}&format=${format}`;
  const active = report.districts.filter(d => d.completions);

  return <main className="mx-auto max-w-7xl px-5 py-10">
    <Link href="/school" className="text-sm font-semibold underline">← School dashboard</Link>
    <div className="mt-6 flex flex-wrap items-end justify-between gap-5">
      <div>
        <p className="text-sm font-bold tracking-widest text-primary uppercase">Careers dashboard · {report.title}</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">Career education at a glance.</h1>
        <p className="mt-3 max-w-3xl text-muted-foreground">{report.scope === "school"
          ? "Participation across your whole school. You see totals only, never an individual pupil’s work."
          : "Participation and skills for the pupils in classes you teach. Pupils’ answers and written work stay on the class page."}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={exportHref("csv")} className="inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold hover:bg-muted"><Download className="size-4" aria-hidden /> CSV</a>
        <a href={exportHref("pdf")} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"><FileText className="size-4" aria-hidden /> PDF report</a>
      </div>
    </div>

    {canSeeSchool && <nav aria-label="Report scope" className="mt-6 inline-flex rounded-full bg-muted p-1 text-sm font-semibold">
      {([["classes", "My classes"], ["school", "Whole school"]] as const).map(([scope, label]) => <Link key={scope} href={`/school/careers?scope=${scope}`} aria-current={report.scope === scope ? "page" : undefined} className="rounded-full px-4 py-2 aria-[current=page]:bg-card aria-[current=page]:shadow">{label}</Link>)}
    </nav>}

    <dl className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-5">
      {tiles.map(([label, value]) => <div key={label} className="rounded-2xl border bg-card p-5"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="order-first text-2xl font-bold tabular-nums">{value}</dd></div>)}
    </dl>

    {report.gaps.length > 0 && <section aria-labelledby="gaps-title" className="mt-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5">
      <h2 id="gaps-title" className="flex items-center gap-2 font-bold"><AlertTriangle className="size-5 text-amber-600" aria-hidden /> Engagement gaps</h2>
      <ul className="mt-2 list-disc space-y-1 pl-6 text-sm">{report.gaps.map(g => <li key={g}>{g}</li>)}</ul>
    </section>}

    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border bg-card p-6" aria-labelledby="districts-title">
        <h2 id="districts-title" className="text-xl font-bold">Industries explored</h2>
        <p className="mt-1 text-sm text-muted-foreground">{report.scope === "school" ? "Pupils completing simulations in each district." : "Simulations completed in each district."} {active.length} of {report.districts.length} districts so far.</p>
        <Bars label="Completions by district" rows={report.districts.map(d => ({ name: d.name.replace(" District", ""), value: d.completions, colour: d.colour }))} />
      </section>
      <section className="rounded-2xl border bg-card p-6" aria-labelledby="skills-title">
        <h2 id="skills-title" className="text-xl font-bold">Skills practised</h2>
        <p className="mt-1 text-sm text-muted-foreground">Completed simulations that practise each skill. Based on simulation checks, not an independent assessment.</p>
        {report.skills.length ? <Bars label="Completions by skill" rows={report.skills.map(s => ({ name: s.skill, value: s.completions }))} /> : <p className="mt-4 text-sm text-muted-foreground">Skills appear once pupils complete simulations.</p>}
      </section>
    </div>

    <section className="mt-8" aria-labelledby="classes-title">
      <h2 id="classes-title" className="text-xl font-bold">Classes</h2>
      {!report.classes.length ? <p className="mt-2 text-sm text-muted-foreground">No classes yet. <Link href="/school" className="underline">Create a class</Link> and share its join code.</p> :
      <div className="mt-3 overflow-x-auto rounded-2xl border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted text-xs uppercase"><tr><th scope="col" className="p-3">Class</th><th scope="col" className="p-3">Pupils</th><th scope="col" className="p-3">Completed a simulation</th><th scope="col" className="p-3">Simulations assigned</th><th scope="col" className="p-3">Assigned work completed</th></tr></thead>
          <tbody>{report.classes.map((c, i) => <tr key={`${c.name}-${i}`} className="border-t"><th scope="row" className="p-3 font-bold">{c.name}{c.subject && <span className="font-normal text-muted-foreground"> · {c.subject}</span>}</th><td className="p-3 tabular-nums">{c.learners}</td><td className="p-3 tabular-nums">{c.active} ({pct(c.active, c.learners)})</td><td className="p-3 tabular-nums">{c.assigned}</td><td className="p-3 tabular-nums">{c.assignedCompleted} of {c.assigned * c.learners}</td></tr>)}</tbody>
        </table>
      </div>}
    </section>

    {report.pupils && <section className="mt-8" aria-labelledby="pupils-title">
      <h2 id="pupils-title" className="text-xl font-bold">Pupils</h2>
      <p className="mt-1 text-sm text-muted-foreground">Completed simulations include ones pupils chose themselves, not only those you assigned.</p>
      {!report.pupils.length ? <p className="mt-2 text-sm text-muted-foreground">No pupils have joined your classes yet.</p> :
      <div className="mt-3 overflow-x-auto rounded-2xl border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted text-xs uppercase"><tr><th scope="col" className="p-3">Pupil</th><th scope="col" className="p-3">Class</th><th scope="col" className="p-3">Completed</th><th scope="col" className="p-3">Districts</th><th scope="col" className="p-3">Most recent</th><th scope="col" className="p-3">Assigned to finish</th></tr></thead>
          <tbody>{report.pupils.map((p, i) => <tr key={`${p.username}-${p.className}-${i}`} className={`border-t ${p.completed ? "" : "bg-amber-500/5"}`}>
            <th scope="row" className="p-3 font-semibold">@{p.username}</th><td className="p-3">{p.className}</td><td className="p-3 tabular-nums">{p.completed}</td>
            <td className="p-3">{p.districts.join(", ") || <span className="text-muted-foreground">None yet</span>}</td>
            <td className="p-3">{p.latest ? <>{p.latest} <span className="text-muted-foreground">· {date(p.latestAt!)}</span></> : <span className="text-muted-foreground">–</span>}</td>
            <td className="p-3 tabular-nums">{p.assignedOutstanding || <span className="text-muted-foreground">0</span>}</td>
          </tr>)}</tbody>
        </table>
      </div>}
    </section>}

    <p className="mt-8 text-xs leading-6 text-muted-foreground">Generated {date(report.generatedAt)}. IllumWorld supports your careers programme; it does not on its own meet every statutory or institutional work experience requirement. Simulation completions are not employment or a regulated qualification.</p>
  </main>;
}
