import Link from "next/link";

import { ArrowRight, BookOpenCheck, ClipboardCheck, GraduationCap, PlayCircle, School, ShieldCheck } from "lucide-react";

import { JoinSchool } from "./join-school";
import { ShowcaseVideo } from "./showcase-video";

import { ProductBrand } from "@/components/products/product-brand";
import type { SubjectProduct } from "@/lib/learning/packs";
import { PRODUCTS } from "@/lib/learning/products";
import type { ProductAccess } from "@/lib/tasks/server";

const COPY: Record<SubjectProduct, { headline: string; promise: string; features: { title: string; body: string; video: string }[] }> = {
  maths: {
    headline: "Maths homework that every student can finish.",
    promise: "Personalised weekly homework for Years 7 to 11, with a worked video on every question, bookwork checks that keep working in books, and live results for teachers.",
    features: [
      { title: "Weekly homework, set for them", body: "Compulsory, XP Boost and Target tasks built from the skills for their year, with spaced practice of earlier topics.", video: "maths-homework" },
      { title: "A worked video on every question", body: "Stuck learners watch the method step by step with narration, then get a fresh question to try.", video: "maths-watch-how" },
      { title: "Bookwork checks", body: "Every question has a bookwork code. Learners are asked for earlier answers, so working stays in their books.", video: "maths-bookwork" },
    ],
  },
  science: {
    headline: "Science homework built on real understanding.",
    promise: "Weekly retrieval and equation practice for Years 7 to 11, drawn from the national curriculum, with worked videos and teacher reports.",
    features: [
      { title: "Equations and recall, every week", body: "Calculation practice for every required equation, mixed with keyword and key-idea recall from the curriculum.", video: "science-homework" },
      { title: "Worked videos and lesson links", body: "Each question explains the method step by step, and recall questions link to the full source lesson video.", video: "science-watch-how" },
      { title: "Bookwork checks that keep it honest", body: "Every question has a bookwork code, and learners are asked for earlier answers, so the working really happens in their books.", video: "science-bookwork" },
    ],
  },
  english: {
    headline: "Reading and English that students take seriously.",
    promise: "IllumReader for the GCSE set texts with comprehension checks on every section, plus weekly English recall homework for Years 7 to 11.",
    features: [
      { title: "IllumReader", body: "Read A Christmas Carol, Jekyll and Hyde and more, section by section, with checks that make sure the reading really happened.", video: "english-reader" },
      { title: "The 3D library", body: "Learners pick their book from an interactive library shelf. Reading points build as they go.", video: "english-library" },
      { title: "Weekly English homework", body: "Vocabulary and key-idea recall from the English curriculum, with worked help on every question.", video: "english-homework" },
    ],
  },
};

/** What everyone without a school licence sees: real footage of the product and how schools get it. */
export function ProductShowcase({ product, access }: { product: SubjectProduct; access: ProductAccess }) {
  const meta = PRODUCTS.find((p) => p.id === product)!;
  const copy = COPY[product];
  return (
    <div className="pb-20" style={{ ["--accent" as string]: meta.colour }}>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10" style={{ background: `radial-gradient(60% 60% at 15% 0%, color-mix(in srgb, ${meta.colour} 22%, transparent), transparent 70%), radial-gradient(50% 50% at 100% 30%, color-mix(in srgb, ${meta.colour} 12%, transparent), transparent 70%)` }} />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-14 pb-10 lg:grid-cols-[1fr_1.15fr] lg:pt-20">
          <div>
            <ProductBrand product={product} className="text-xl [&_svg]:size-14" />
            <h1 className="mt-6 text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl">{copy.headline}</h1>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{copy.promise}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/book?for=school" className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3.5 font-semibold text-white shadow-lg shadow-[color-mix(in_srgb,var(--accent)_30%,transparent)]">Get a quote for your school <ArrowRight className="size-4" /></Link>
              {access.state === "signed-out" && <Link href={`/sign-in?next=/${product}`} className="inline-flex items-center gap-2 rounded-xl border border-black/15 px-6 py-3.5 font-semibold dark:border-white/20">Student or teacher? Sign in</Link>}
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="size-4" /> Licensed to schools and colleges. Pricing is agreed per school.</p>
          </div>
          <div className="relative">
            <ShowcaseVideo name={`${product}-overview`} label={`${meta.name} in use`} priority />
          </div>
        </div>
      </section>

      {access.state === "no-licence" && (
        <section className="mx-auto max-w-6xl px-5">
          <div className="flex flex-wrap items-center gap-5 rounded-3xl border-2 border-dashed border-[var(--accent)] p-6">
            <School className="size-8 text-[var(--accent)]" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-lg font-bold">{access.schoolName ? `${access.schoolName}'s licence isn't active yet.` : "Your account isn't linked to a school yet."}</p>
              <p className="text-sm text-muted-foreground">Enter the school code from your teacher to unlock {meta.name}.</p>
            </div>
            <JoinSchool />
          </div>
        </section>
      )}

      <section className="mx-auto mt-16 max-w-6xl space-y-20 px-5">
        {copy.features.map((f, i) => (
          <div key={f.title} className={`grid items-center gap-10 lg:grid-cols-2 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
            <div>
              <p className="text-sm font-semibold tracking-widest text-[var(--accent)] uppercase">0{i + 1}</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">{f.title}</h2>
              <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
            <ShowcaseVideo name={f.video} label={f.title} />
          </div>
        ))}
      </section>

      <section className="mx-auto mt-24 max-w-6xl px-5">
        <h2 className="text-3xl font-bold tracking-tight">Built for whole schools</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-4">
          {[
            [GraduationCap, "Student logins", "Teachers create logins for a class in one go, or students join with a school code. Google sign-in works too."],
            [ClipboardCheck, "Teacher dashboard", "Weekly completion, XP and who needs help, for every class."],
            [PlayCircle, "Help on every question", "Narrated worked videos for every generated question, plus source lesson videos."],
            [BookOpenCheck, "Curriculum-aligned", "Years 7 to 11, KS3 and GCSE, using national curriculum lesson content under the Open Government Licence."],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof School;
            return (
              <div key={t as string} className="rounded-3xl border border-black/10 p-6 dark:border-white/10">
                <I className="size-6 text-[var(--accent)]" aria-hidden />
                <p className="mt-4 font-bold">{t as string}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{d as string}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-5 rounded-[28px] p-8 text-white sm:p-10" style={{ background: `linear-gradient(120deg, ${meta.colour}, #1b1446)` }}>
          <div>
            <p className="text-2xl font-bold">Bring {meta.name} to your school</p>
            <p className="mt-1 text-white/80">A 20-minute call, a quote for your number of students, and setup for your classes.</p>
          </div>
          <Link href="/book?for=school" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-[#1b1446]">Get a quote <ArrowRight className="size-4" /></Link>
        </div>
      </section>
    </div>
  );
}
