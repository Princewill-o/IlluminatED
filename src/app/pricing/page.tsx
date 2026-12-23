import Link from "next/link";

import { ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";

import { SubscriptionPlans } from "@/components/pricing/subscription-plans";
import { getAccount } from "@/lib/account/server";
import { getBilling } from "@/lib/billing";
import { subscriptionCheckoutReady } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Plans and pricing",
  description: "IllumWorld is free for students. Schools from £500 a year, colleges and universities by licence, and employer packages from a free verified listing.",
  alternates: { canonical: "/pricing" },
};
export const dynamic = "force-dynamic";

const INSTITUTIONS = [
  { name: "School Pilot", price: "£500", detail: "Try IllumWorld with a group before committing" },
  { name: "Small School", price: "£1,500", detail: "Annual licence for a smaller secondary school" },
  { name: "Full School", price: "£3,000", detail: "Annual licence for a whole secondary school" },
  { name: "Large School", price: "£5,000", detail: "Annual licence for a large secondary school" },
  { name: "College", price: "£5,000–£10,000", detail: "FE and sixth-form colleges, priced by size" },
  { name: "University", price: "£7,500–£15,000", detail: "Careers and employability teams, priced by size" },
  { name: "Multi-Academy Trust", price: "Custom", detail: "Licences across every school in your trust" },
];

const EMPLOYERS = [
  { name: "Employer Listing", price: "Free", features: ["Basic verified company profile"] },
  { name: "Employer Partner", price: "£3,000", features: ["Enhanced company profile", "Opportunity listings", "Engagement analytics"] },
  { name: "Virtual Experience", price: "£7,500", features: ["Everything in Partner", "A branded workplace simulation", "Engagement tools"] },
  { name: "Virtual Headquarters", price: "£15,000", features: ["Everything in Virtual Experience", "A branded workplace in IllumWorld", "Multiple simulations"] },
  { name: "Enterprise", price: "Custom", features: ["Bespoke programmes", "Integrations", "Dedicated support"] },
];

const card = "rounded-3xl border bg-card p-6 sm:p-8";

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ error?: string; cancelled?: string }> }) {
  const [account, params] = await Promise.all([getAccount(), searchParams]);
  // Prices still show if billing can't be read; checkout checks again before anyone pays.
  const billing = account ? await getBilling(account.id).catch(() => null) : null;
  const trialAvailable = Boolean(account && !billing?.trial_used && !billing?.subscription_id);
  const [plusMonth, plusYear, experienceMonth, experienceYear] = await Promise.all([
    subscriptionCheckoutReady("plus", "month"), subscriptionCheckoutReady("plus", "year"),
    subscriptionCheckoutReady("plus_experience", "month"), subscriptionCheckoutReady("plus_experience", "year"),
  ]);
  const hasPlan = Boolean(billing && ["active", "trialing", "past_due", "unpaid", "paused"].includes(billing.status));
  return <main className="container max-w-7xl py-12 sm:py-16">
    <div className="mx-auto max-w-3xl text-center">
      <p className="text-xs font-black uppercase tracking-[.22em] text-primary">Plans and pricing</p>
      <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">Free for students. Simple for organisations.</h1>
      <p className="mt-5 text-lg leading-8 text-muted-foreground">Every student can explore IllumWorld’s districts and complete workplace simulations for free. Schools, colleges, universities and employers pay for licences and partnerships.</p>
      <nav aria-label="Pricing sections" className="mt-6 flex flex-wrap justify-center gap-3 text-sm font-bold">
        {[["#students", "Students"], ["#institutions", "Schools, colleges & universities"], ["#employers", "Employers"]].map(([href, label]) => <a key={href} href={href} className="inline-flex min-h-11 items-center rounded-full border px-4 hover:bg-muted">{label}</a>)}
      </nav>
    </div>

    <section id="institutions" className="mt-14 scroll-mt-28" aria-labelledby="inst-title">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-widest text-primary">Education</p><h2 id="inst-title" className="mt-2 text-3xl font-black">Schools, colleges & universities</h2><p className="mt-2 max-w-2xl text-muted-foreground">Annual licences. Start with a pilot, then choose the licence that fits.</p></div><Link href="/book" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 font-bold text-primary-foreground">Request a demo <ArrowRight className="size-4" aria-hidden /></Link></div>
      <div className="mt-6 overflow-hidden rounded-3xl border">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Annual prices for education licences</caption>
          <thead className="bg-muted"><tr><th scope="col" className="p-4 font-black">Package</th><th scope="col" className="p-4 font-black">Annual price</th><th scope="col" className="hidden p-4 font-black sm:table-cell">Best for</th></tr></thead>
          <tbody>{INSTITUTIONS.map(i => <tr key={i.name} className="border-t"><th scope="row" className="p-4 font-bold">{i.name}</th><td className="p-4 text-base font-black">{i.price}</td><td className="hidden p-4 text-muted-foreground sm:table-cell">{i.detail}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-6 text-muted-foreground">Starting prices. Seats, scope, safeguarding and term are agreed in writing before you pay.</p>
    </section>

    <section id="employers" className="mt-16 scroll-mt-28" aria-labelledby="emp-title">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-widest text-violet-700 dark:text-violet-300">Employers</p><h2 id="emp-title" className="mt-2 text-3xl font-black">Meet future talent in IllumWorld</h2><p className="mt-2 max-w-2xl text-muted-foreground">Annual packages, from a free verified listing to your own headquarters in the world.</p></div><Link href="/book?for=employer" className="inline-flex min-h-11 items-center gap-2 rounded-full border px-5 font-bold">Talk to us <ArrowRight className="size-4" aria-hidden /></Link></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {EMPLOYERS.map(e => <article key={e.name} className="flex flex-col rounded-3xl border bg-card p-5">
          <h3 className="font-black">{e.name}</h3>
          <p className="mt-3 text-3xl font-black">{e.price}{/^£/.test(e.price) && <span className="text-sm font-semibold text-muted-foreground"> / year</span>}</p>
          <ul className="mt-4 flex-1 space-y-2 text-sm">{e.features.map(f => <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />{f}</li>)}</ul>
        </article>)}
      </div>
      <p className="mt-3 text-xs leading-6 text-muted-foreground">Bespoke simulation development is priced separately. Packages are confirmed in writing after a demo. Employers only see identifiable candidate details when a student has opted in.</p>
    </section>

    <section id="students" className="mt-16 scroll-mt-28 border-t pt-12" aria-labelledby="stu-title">
      <p className="text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-300">Students</p>
      <h2 id="stu-title" className="mt-2 text-3xl font-black">Free to explore. Optional extras if you want them.</h2>
      <p className="mt-2 max-w-2xl text-muted-foreground">Paid through Stripe. Cancel any time from Billing. Under-18s need a parent or guardian’s permission.</p>
      {hasPlan && <p className="mt-6 flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm font-semibold text-blue-950">You’re on IlluminatED {billing?.tier === "plus_experience" ? "Plus+ Experience" : "Plus"} ({billing?.status.replaceAll("_", " ")}).<Link href="/billing" className="underline">Manage billing and invoices</Link></p>}
      <div id="plans" className="mt-8 scroll-mt-28"><SubscriptionPlans prices={{ plusMonth, plusYear, experienceMonth, experienceYear }} trialAvailable={trialAvailable} needsGuardian={account?.details?.ageBand !== "18+"} error={params.error} cancelled={Boolean(params.cancelled)} /></div>
    </section>

    <div className={`${card} mx-auto mt-12 max-w-4xl text-center text-sm leading-7 text-muted-foreground`}>Essential career opportunities are never behind a paid plan, and students are never charged to apply. A subscription does not guarantee a job, placement or real work experience. Read the <Link href="/terms#premium" className="underline">subscription terms</Link> or <Link href="/contact?topic=billing" className="underline">contact billing support</Link>.</div>
  </main>;
}
