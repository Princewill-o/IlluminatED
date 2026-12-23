import { redirect } from "next/navigation";

import type { Metadata } from "next";

import { CertificateSpecimen } from "@/components/site/certificate-specimen";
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
  return <div className="site-page site-wrap grid items-center gap-12 pt-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-20 lg:pt-20">
    <div>
      <h1 className="site-h1-sm">Verify a certificate</h1>
      <p className="site-lead mt-5">Enter the record number from the bottom of an IllumWorld certificate. We’ll show you who it was awarded to, what they completed and when.</p>
      <form className="mt-8 max-w-xl" action="/verify">
        <label className="font-bold" htmlFor="cert-id">Record number</label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <input id="cert-id" name="id" required defaultValue={input ?? ""} placeholder="IW-…" autoComplete="off" spellCheck={false} aria-invalid={input ? true : undefined} className="site-field min-w-0 flex-1 font-mono" aria-describedby={input ? "cert-error cert-help" : "cert-help"} />
          <button className="site-btn site-btn-primary">Check certificate</button>
        </div>
        {input && <p id="cert-error" role="alert" className="mt-3 font-bold text-red-700 dark:text-red-300">That isn’t a full record number. Copy all of it from the certificate, including IW- or IP-.</p>}
        <p id="cert-help" className="site-soft mt-3 text-[0.9375rem] leading-relaxed">Simulation certificates start with IW-. Career pathway certificates start with IP-. You can also paste the whole verification link.</p>
      </form>
    </div>
    <CertificateSpecimen title="Nurse" workplace="NHS" detail="The record number is printed at the bottom of the real certificate." className="mx-auto w-full max-w-md shadow-[0_6px_0_var(--site-shadow)] lg:rotate-2" />
  </div>;
}
