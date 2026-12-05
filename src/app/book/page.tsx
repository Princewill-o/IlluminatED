import Link from "next/link";

import { Check } from "lucide-react";
import type { Metadata } from "next";

import { BookForm, type DemoOrg } from "@/components/book/book-form";

export const metadata: Metadata = {
  title: "Request a demo",
  description: "See IllumWorld, IlluminatED's career exploration and virtual work experience platform, and set up a pilot for your school, college, university or organisation.",
  alternates: { canonical: "/book" },
};

const ORGS = new Set<DemoOrg>(["school", "college", "university", "trust", "employer"]);
/** Older links used these values. */
const LEGACY: Record<string, DemoOrg> = { "sixth-form": "college", individual: "school" };

export default async function BookPage({ searchParams }: { searchParams: Promise<{ for?: string }> }) {
  const sp = await searchParams;
  const initial = sp.for ? (ORGS.has(sp.for as DemoOrg) ? (sp.for as DemoOrg) : LEGACY[sp.for]) : undefined;
  return (
    <div className="container max-w-6xl pt-10 pb-20 lg:pt-16">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div>
          <p className="text-sm font-bold tracking-widest text-primary uppercase">For organisations</p>
          <h1 className="mt-3 text-4xl leading-[1.05] tracking-tight text-balance md:text-5xl">See IllumWorld with your team.</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Book a demo for your school, college, university or company. Students don’t need this: anyone aged 13+ can{" "}
            <Link href="/sign-in?mode=sign-up" className="font-semibold text-primary underline">sign up free</Link>.
          </p>
          <ul className="mt-8 space-y-4">
            {[
              ["A 20-minute video call", "We walk you through the districts, a workplace simulation and the dashboard you would use."],
              ["A pilot that fits", "Schools and colleges can start with a pilot before committing to an annual licence."],
              ["Pricing agreed in writing", "See starting prices on our pricing page. No payment is collected by this form."],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-4" aria-hidden />
                </span>
                <span>
                  <span className="block font-bold">{t}</span>
                  <span className="text-muted-foreground">{d}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-muted-foreground">
            <Link href="/pricing" className="font-semibold text-primary underline">View pricing</Link> ·{" "}
            <Link href="/sign-in" className="font-semibold text-primary underline">Log in</Link> if your organisation already has an account.
          </p>
        </div>
        <BookForm initialOrg={initial} />
      </div>
    </div>
  );
}
