import { redirect } from "next/navigation";

import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";

import { parseAnyCertificate } from "@/lib/illum-world/certificates";

export const metadata: Metadata = {
  title: "Verify a certificate",
  description: "Check that an IllumWorld certificate was issued by IlluminatED.",
  alternates: { canonical: "/verify" },
};

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id: input } = await searchParams;
  const cert = parseAnyCertificate(input);
  if (cert) redirect(`/verify/${cert.kind}-${cert.id}`);
  return <main className="container max-w-2xl py-16">
    <ShieldCheck className="size-10 text-primary" aria-hidden />
    <h1 className="mt-4 text-4xl font-black tracking-tight">Verify a certificate</h1>
    <p className="mt-4 text-lg leading-8 text-muted-foreground">Enter the record number printed at the bottom of an IllumWorld certificate. It starts with <span className="font-mono">IW-</span> (simulation) or <span className="font-mono">IP-</span> (career pathway).</p>
    <form className="mt-8 flex flex-col gap-3 sm:flex-row" action="/verify">
      <label className="sr-only" htmlFor="cert-id">Certificate record number</label>
      <input id="cert-id" name="id" required defaultValue={input ?? ""} placeholder="IW-…" autoComplete="off" spellCheck={false} className="min-h-12 flex-1 rounded-xl border bg-background px-4 font-mono text-sm" aria-describedby={input ? "cert-error" : undefined} />
      <button className="min-h-12 rounded-xl bg-primary px-6 font-bold text-primary-foreground">Check certificate</button>
    </form>
    {input && <p id="cert-error" role="alert" className="mt-3 text-sm font-semibold text-destructive">That doesn’t look like a certificate record number. Check it and try again.</p>}
  </main>;
}
