import Link from "next/link";

import { BadgeCheck, CircleX } from "lucide-react";
import type { Metadata } from "next";

import { certificateCode, parseAnyCertificate, parseCertificateId, toVerified } from "@/lib/illum-world/certificates";
import { DISTRICTS, districtContracts } from "@/lib/illum-world/districts";
import { pathwayCode } from "@/lib/illum-world/pathway-certificate";
import { pathwayById } from "@/lib/illum-world/pathways";
import { contractMinutes } from "@/lib/illum-world/role-contracts";
import { getSupabase } from "@/lib/social/server";

export const metadata: Metadata = { title: "Certificate verification", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function lookup(id: string) {
  const sb = await getSupabase();
  if (!sb) return { ok: false as const };
  const { data, error } = await sb.rpc("verify_world_certificate", { p_id: id });
  if (error) return { ok: false as const };
  const row = (data as { role_id: string; learner: string; completed_at: string }[] | null)?.[0];
  return { ok: true as const, certificate: toVerified(id, row) };
}

async function lookupPathway(id: string) {
  const sb = await getSupabase();
  if (!sb) return { ok: false as const };
  const { data, error } = await sb.rpc("verify_pathway_certificate", { p_id: id });
  if (error) return { ok: false as const };
  const row = (data as { pathway_id: string; learner: string; started_at: string; completed_at: string; hours: number }[] | null)?.[0];
  const pathway = row ? pathwayById(row.pathway_id) : null;
  return { ok: true as const, row: row && pathway ? { ...row, pathway } : null };
}

const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

async function PathwayResult({ id }: { id: string }) {
  const result = await lookupPathway(id);
  if (!result.ok) return <main className="container max-w-2xl py-16"><h1 className="text-3xl font-black">Verification is temporarily unavailable</h1><p className="mt-4 text-muted-foreground">Please try again in a few minutes.</p></main>;
  const r = result.row;
  if (!r) return <main className="container max-w-2xl py-16"><CircleX className="size-12 text-destructive" aria-hidden /><h1 className="mt-4 text-4xl font-black tracking-tight">Certificate not found</h1><p className="mt-4 text-lg leading-8 text-muted-foreground">We have no career pathway certificate with the record number <span className="break-all font-mono text-sm">{pathwayCode(id)}</span>. It may have been typed incorrectly, or the holder may have turned off public verification.</p><Link href="/verify" className="mt-6 inline-flex min-h-11 items-center font-bold underline">Check another certificate</Link></main>;
  const weeks = Math.max(1, Math.round((Date.parse(r.completed_at) - Date.parse(r.started_at)) / (7 * 86_400_000)));
  const rows: [string, React.ReactNode][] = [
    ["Awarded to", <span key="n" className="font-bold">{r.learner}</span>],
    ["Programme", `${r.pathway.title} Career Pathway`],
    ["Certificate type", "Career pathway certificate"],
    ["Study period", `${longDate(r.started_at)} to ${longDate(r.completed_at)} (about ${weeks} weeks)`],
    ["Assessed work", `${r.pathway.modules.length} modules with marked practice and projects, plus a live workplace simulation`],
    ["Guided study", `About ${r.hours} hours`],
    ["Modules", r.pathway.modules.map(m => m.title).join(" · ")],
    ["Issued by", "IlluminatED"],
    ["Record number", <span key="c" className="break-all font-mono text-sm">{pathwayCode(id)}</span>],
  ];
  return <main className="container max-w-3xl py-16">
    <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-400"><BadgeCheck className="size-10" aria-hidden /><p className="text-sm font-black uppercase tracking-widest">Verified certificate</p></div>
    <h1 className="mt-4 text-4xl font-black tracking-tight text-balance">This career pathway certificate was issued by IlluminatED.</h1>
    <dl className="mt-8 divide-y rounded-3xl border bg-card">{rows.map(([label, value]) => <div key={label} className="grid gap-1 p-4 sm:grid-cols-[12rem_1fr] sm:gap-4"><dt className="text-sm text-muted-foreground">{label}</dt><dd>{value}</dd></div>)}</dl>
    <p className="mt-6 text-sm leading-6 text-muted-foreground">The server checked every module, the projects’ required content, the live simulation and a minimum study period before issuing this certificate. It records assessed educational study. It is not employment or a regulated qualification. The name is the account’s display name; identity is not independently verified.</p>
    <Link href="/verify" className="mt-6 inline-flex min-h-11 items-center font-bold underline">Check another certificate</Link>
  </main>;
}

export default async function CertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const raw = decodeURIComponent((await params).id);
  const any = parseAnyCertificate(raw);
  if (any?.kind === "IP") return <PathwayResult id={any.id} />;
  const id = parseCertificateId(raw);
  const result = id ? await lookup(id) : { ok: true as const, certificate: null };
  const cert = result.ok ? result.certificate : null;
  const district = cert ? DISTRICTS.find(d => districtContracts(d).some(c => c.id === cert.course.id)) : null;

  if (!result.ok)
    return <main className="container max-w-2xl py-16"><h1 className="text-3xl font-black">Verification is temporarily unavailable</h1><p className="mt-4 text-muted-foreground">We couldn’t check this certificate just now. Please try again in a few minutes.</p></main>;

  if (!cert)
    return <main className="container max-w-2xl py-16">
      <CircleX className="size-12 text-destructive" aria-hidden />
      <h1 className="mt-4 text-4xl font-black tracking-tight">Certificate not found</h1>
      <p className="mt-4 text-lg leading-8 text-muted-foreground">We have no certificate with the record number <span className="break-all font-mono text-sm">{id ? certificateCode(id) : raw.slice(0, 60)}</span>. It may have been typed incorrectly, or the holder may have turned off public verification.</p>
      <Link href="/verify" className="mt-6 inline-flex min-h-11 items-center font-bold underline">Check another certificate</Link>
    </main>;

  const issued = new Date(cert.completedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
  const rows: [string, React.ReactNode][] = [
    ["Awarded to", <span key="n" className="font-bold">{cert.learner}</span>],
    ["Simulation", `${cert.course.title} · ${cert.course.workplace}`],
    ...(district ? [["District", district.name] as [string, string]] : []),
    ["Certificate type", "Certificate of completion"],
    ["Completed", issued],
    ["Format", `Three self-paced shifts, about ${contractMinutes(cert.course)} minutes`],
    ["Skills practised", cert.course.skills.join(", ")],
    ["Issued by", "IlluminatED"],
    ["Record number", <span key="r" className="break-all font-mono text-sm">{certificateCode(cert.id)}</span>],
  ];
  return <main className="container max-w-3xl py-16">
    <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-400"><BadgeCheck className="size-10" aria-hidden /><p className="text-sm font-black uppercase tracking-widest">Verified certificate</p></div>
    <h1 className="mt-4 text-4xl font-black tracking-tight text-balance">This certificate was issued by IlluminatED.</h1>
    <dl className="mt-8 divide-y rounded-3xl border bg-card">
      {rows.map(([label, value]) => <div key={label} className="grid gap-1 p-4 sm:grid-cols-[12rem_1fr] sm:gap-4"><dt className="text-sm text-muted-foreground">{label}</dt><dd>{value}</dd></div>)}
    </dl>
    <p className="mt-6 text-sm leading-6 text-muted-foreground">This confirms that the named account completed an IllumWorld workplace simulation and passed its checks. It is a record of an educational activity. It is not employment or work experience with the organisation named, and it is not a regulated qualification. The name is the account’s display name and identity is not independently verified.</p>
    <Link href="/verify" className="mt-6 inline-flex min-h-11 items-center font-bold underline">Check another certificate</Link>
  </main>;
}
