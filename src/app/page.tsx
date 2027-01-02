import Link from "next/link";

import {
  ArrowRight,
  BookOpen,
  Brain,
  Calculator,
  FileText,
  GraduationCap,
  NotebookPen,
  Smartphone,
  Presentation,
  Timer,
  Upload,
} from "lucide-react";
import type { Metadata } from "next";

import { SiteStructuredData } from "@/components/seo/structured-data";
import { DayHero, type DayMoment } from "@/components/site/day-hero";
import { DistrictBoard } from "@/components/site/district-board";
import { GradeTarget } from "@/components/site/grade-target";
import { StudyFilm } from "@/components/site/study-film";
import { StudyFlight } from "@/components/site/study-flight";
import { TiggyIntro } from "@/components/site/tiggy-intro";
import { Tiggy } from "@/components/tiggy";

export const metadata: Metadata = {
  title: { absolute: "Tiggy | Your AI study tutor | IlluminatED" },
  description:
    "Turn your own lecture slides into revision sessions with Tiggy. Find weak topics and calculate the marks you need for a First.",
  alternates: { canonical: "/" },
};

const workspace = "/tiggy-study/index.html";
const steps = [
  {
    name: "Understand",
    clock: "09:00",
    icon: BookOpen,
    colour: "#5141b5",
    blurb: "Start with your lecture notes.",
    detail:
      "Upload your lecture and Tiggy builds practice questions automatically. Check the explanation against the original slide.",
    message:
      "Imagine you invest £100 at 10% a year. What happens to the interest if you leave it in the account?",
    source: "Week 2 · Compound interest",
    line: "Each year, interest is added to the balance.",
    prompt: "What earns interest in year two?",
    answers: ["The full £110 balance", "Only the original £100"],
    correct: 0,
    explanation:
      "The first £10 stays in the account, so it earns interest too.",
  },
  {
    name: "Recall",
    clock: "11:00",
    icon: Brain,
    colour: "#087f72",
    blurb: "Check what you remember.",
    detail:
      "Read the question before revealing the answer. Mark anything you missed so Tiggy can bring it back for another attempt.",
    message:
      "Let’s check the growth factor. You keep all your money and earn another 10%.",
    source: "Recall card · Growth factors",
    line: "The balance starts at £100 and ends at £110.",
    prompt: "Which multiplier takes £100 to £110?",
    answers: ["0.10", "1.10"],
    correct: 1,
    explanation:
      "1.10 includes the original balance. Multiplying by 0.10 only gives you the interest.",
  },
  {
    name: "Apply",
    clock: "13:00",
    icon: NotebookPen,
    colour: "#b34461",
    blurb: "Try a different example.",
    detail:
      "Use the idea in a new problem. Compare your working with Tiggy’s solution before you move on.",
    message: "You now have £200. The annual rate drops to 5%.",
    source: "Practice · One year",
    line: "Opening balance × growth factor = closing balance",
    prompt: "How much will you have after one year?",
    answers: ["£205", "£210"],
    correct: 1,
    explanation: "£200 × 1.05 = £210. The interest alone is £10.",
  },
  {
    name: "Examine",
    clock: "15:00",
    icon: Timer,
    colour: "#2864c4",
    blurb: "Answer a timed exam question.",
    detail:
      "Use a past paper to guide the style of a new question. Give yourself two minutes, then self-mark against Tiggy’s suggested answer.",
    message:
      "Back to the original question. Work out the balance after two years.",
    source: "Exam practice · 2 marks",
    line: "Deposit £100 at 10% per year, compounded annually. No withdrawals.",
    prompt: "What is the final balance?",
    answers: ["£121", "£120"],
    correct: 0,
    explanation:
      "£100 × 1.10 × 1.10 = £121. The extra £1 comes from interest on the first year’s £10.",
  },
];
const tiggy = { name: "Tiggy", role: "your AI study tutor", colour: "#5141b5" };
const moments: DayMoment[] = steps.map((s) => ({
  clock: s.clock,
  job: s.name,
  place: "Finance · Sample lesson",
  logo: <s.icon aria-hidden className="size-7" />,
  from: tiggy,
  message: s.message,
  material: { title: s.source, lines: [s.line], mono: false },
  prompt: s.prompt,
  options: s.answers.map((label, i) => ({
    id: String(i),
    label,
    right: i === s.correct,
    by: tiggy,
    reply:
      (i === s.correct ? "Correct. " : "Take another look. ") + s.explanation,
  })),
}));
const rows = steps.map((s, i) => ({
  id: s.name,
  name: s.name,
  blurb: s.blurb,
  step: "0" + (i + 1),
  colour: s.colour,
  icon: <s.icon className="size-5" />,
  panel: (
    <div>
      <h3 className="site-h3">{s.name}</h3>
      <p className="site-lead mt-4">{s.detail}</p>
      <p className="site-soft mt-5">{s.source}</p>
      <p className="mt-2 font-bold">{s.prompt}</p>
    </div>
  ),
}));

export default function Home() {
  return (
    <div className="site-page">
      <SiteStructuredData />
      <TiggyIntro />
      <DayHero
        moments={moments}
        summary={
          <div className="text-center">
            <Tiggy paper action="graduate" alt="" className="mx-auto w-32" />
            <h2 className="site-h3">Your practice review</h2>
          </div>
        }
      >
        <h1 id="hero-title" className="site-h1">
          What should you revise next?
        </h1>
        <p className="site-lead mt-6">
          Tiggy is your AI study tutor. Ask a question by voice or type it in.
          Share your slides and past papers for practice questions tailored to
          the topics you find hardest.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={workspace} className="site-btn site-btn-primary">
            Study with Tiggy <ArrowRight className="size-4" aria-hidden />
          </a>
          <Link href="#grades" className="site-btn">
            Calculate my target
          </Link>
          <StudyFilm />
        </div>
        <p className="mt-6 text-[0.9375rem]">
          Try the sample lesson here. No account needed.
        </p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-current/20 px-3 py-2 text-sm font-semibold">
          <Smartphone aria-hidden className="size-4" />
          Coming soon to the App Store
        </p>
      </DayHero>
      <StudyFlight />
      <section
        id="sources"
        className="site-wrap scroll-mt-28 pt-6 pb-16"
        aria-labelledby="sources-title"
      >
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <h2 id="sources-title" className="site-h3">
            What can you feed Tiggy?
          </h2>
          <a href={workspace} className="site-link">
            Add my first module
          </a>
        </div>
        <ul className="mt-5 flex flex-wrap gap-2.5">
          {[
            "PowerPoint slides",
            "PDFs",
            "Word documents",
            "Text notes",
            "Course ZIPs",
          ].map((t) => (
            <li
              key={t}
              className="site-object flex items-center gap-2 rounded-2xl px-4 py-3 font-bold"
            >
              <FileText className="size-5" aria-hidden />
              {t}
            </li>
          ))}
        </ul>
        <p className="site-soft mt-4 max-w-2xl text-sm leading-6">
          Use course materials you have permission to share. Remove personal
          details before sending text to AI.
        </p>
      </section>
      <section
        id="study"
        className="site-wrap scroll-mt-28 py-16 lg:py-24"
        aria-labelledby="study-title"
      >
        <div className="mb-10 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
          <h2 id="study-title" className="site-h2">
            One topic, four ways to study
          </h2>
          <p className="site-lead self-end">
            Follow a topic from the first explanation to an exam question.
            Select a step to see how it works.
          </p>
        </div>
        <DistrictBoard rows={rows} />
      </section>
      <section
        id="grades"
        className="scroll-mt-28 bg-[#1d1a4a] text-white dark:bg-[#121036]"
        aria-labelledby="grades-title"
      >
        <div className="site-wrap grid gap-12 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-20 lg:py-24">
          <div>
            <h2 id="grades-title" className="site-h2">
              What do you need for a First?
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-white/85">
              Try a module target of 70%. Enter your average on marked work and
              how much of the module it covers. Check your university’s
              classification rules for your degree.
            </p>
            <a
              href={workspace}
              className="site-btn mt-8 !border-white !bg-white !text-[#1d1a4a] ![--site-shadow:#8b83f0]"
            >
              Track all my modules
            </a>
          </div>
          <GradeTarget />
        </div>
      </section>
      <section
        id="portal"
        className="site-wrap grid scroll-mt-28 items-center gap-12 py-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16 lg:py-24"
        aria-labelledby="portal-title"
      >
        <figure className="site-settle">
          <Tiggy
            paper
            action="feeding"
            className="site-object overflow-hidden rounded-2xl"
          />
        </figure>
        <div>
          <h2 id="portal-title" className="site-h2">
            Bring your course into Tiggy
          </h2>
          <p className="site-lead mt-5">
            Find your UK university and sign in on its website. Import course
            files directly where your university has enabled access, or select
            downloaded documents and course ZIPs.
          </p>
          <a href={workspace + "?portal=open"} className="site-link mt-6 inline-flex">
            Find my university
          </a>
        </div>
      </section>
      <section
        id="progress"
        className="site-wrap grid scroll-mt-28 items-center gap-12 pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20 lg:pb-24"
        aria-labelledby="progress-title"
      >
        <div>
          <h2 id="progress-title" className="site-h2">
            See where you’re getting stuck
          </h2>
          <p className="site-lead mt-5">
            Tiggy puts missed questions back into practice. Your readiness
            percentage shows how many cards you last marked correct across the
            whole deck.
          </p>
          <p className="site-soft mt-5 max-w-lg text-sm leading-6">
            Practice results are separate from your university marks.
          </p>
        </div>
        <div className="site-object site-settle p-8">
          <p className="site-soft">Example module · Finance</p>
          <h3 className="site-h3 mt-3">75% practice readiness</h3>
          <progress
            className="my-5 w-full accent-[#5141b5]"
            value={6}
            max={8}
            aria-label="Six of eight cards correct"
          />
          <p>
            6 of 8 cards correct. Revisit compound interest before your next
            attempt.
          </p>
        </div>
      </section>
      <section
        className="border-y-2 border-[var(--site-rule)]"
        aria-label="Study options"
      >
        <div className="site-wrap grid md:grid-cols-2 md:divide-x-2 md:divide-[var(--site-rule)]">
          {["Lecture notes", "Past papers"].map((title, i) => (
            <div
              key={title}
              className={
                i
                  ? "border-t-2 border-[var(--site-rule)] py-14 md:border-t-0 md:pl-12 lg:py-20 lg:pl-20"
                  : "py-14 md:pr-12 lg:py-20 lg:pr-20"
              }
            >
              <h2 className="site-h2 !text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)]">
                {title}
              </h2>
              <p className="site-lead mt-4">
                {i
                  ? "Add lecture notes first. Tiggy matches past paper questions to related points in those notes."
                  : "Upload or paste notes to get four-stage practice automatically. Your materials stay in this browser unless you choose to send an excerpt to AI."}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section
        className="site-wrap pt-20 lg:pt-28"
        aria-labelledby="start-title"
      >
        <h2 id="start-title" className="site-h1 max-w-4xl">
          Where do you want to start?
        </h2>
        <ul className="mt-10 grid gap-x-10 sm:grid-cols-2">
          {[
            {
              title: "Open my dashboard",
              href: workspace,
              icon: GraduationCap,
            },
            { title: "Check my target", href: "#grades", icon: Calculator },
            {
              title: "Explore the study steps",
              href: "#study",
              icon: Presentation,
            },
            { title: "Check supported files", href: "#sources", icon: Upload },
          ].map((item) => (
            <li
              key={item.title}
              className="border-t-2 border-[var(--site-rule)]"
            >
              <a
                href={item.href}
                className="site-row flex items-center gap-4 py-6"
              >
                <item.icon aria-hidden />
                <span className="site-display min-w-0 flex-1 text-xl">
                  {item.title}
                </span>
                <ArrowRight className="site-go size-5" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
