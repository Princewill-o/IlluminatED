import { Check } from "lucide-react";
import type { Metadata } from "next";


import { BookForm } from "@/components/book/book-form";

export const metadata: Metadata = {
  title: "Book a school demo",
  description: "Request a demo of IlluminatED Learning, including subject practice, school homework and IllumWorld workplace simulations.",
};

const ORGS = new Set(["individual", "school", "college", "sixth-form"]);

export default async function BookPage({ searchParams }: { searchParams: Promise<{ for?: string }> }) {
  const sp = await searchParams;
  const initial = sp.for && ORGS.has(sp.for) ? (sp.for as "individual" | "school" | "college" | "sixth-form") : undefined;
  return (
    <div className="container max-w-6xl pt-10 pb-20 lg:pt-16">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div>
          <p className="text-sm font-bold tracking-widest text-primary uppercase">For schools and colleges</p>
          <h1 className="mt-3 text-4xl leading-[1.05] tracking-tight text-balance md:text-5xl">Request an IlluminatED demo</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Arrange a demo or pilot for your school or college. Individual learners don't need this: anyone aged 13+ can sign up for free.
          </p>
          <ul className="mt-8 space-y-4">
            {[
              ["A 20-minute video call", "See the subject practice, teacher view and an IllumWorld workplace simulation."],
              ["Plan a first session", "Tell us which year groups, subjects or careers activities you want to try."],
              ["Pricing that fits", "School pricing, seats and pilot scope are agreed in writing. No payment is collected by this form."],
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
          <div className="mt-8 rounded-3xl bg-secondary p-5">
            <p className="font-bold">Already have an account?</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Your school or college has set you up, or we have.{" "}
              <a href="/sign-in" className="font-semibold text-primary underline">
                Log in here
              </a>
              .
            </p>
          </div>
        </div>
        <BookForm initialOrg={initial} />
      </div>
    </div>
  );
}
