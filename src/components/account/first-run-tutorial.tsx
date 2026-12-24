"use client";

import { useState } from "react";

import { ArrowLeft, ArrowRight, Award, BriefcaseBusiness, Check, ClipboardList, GraduationCap, House, Map, type LucideIcon } from "lucide-react";
import { useFormStatus } from "react-dom";

import { Tiggy, type TiggyAction } from "@/components/tiggy";
import { completeFirstRunTutorial } from "@/lib/account/actions";
import { cn } from "@/lib/utils";

interface Slide {
  title: string;
  body: string;
  mascot: TiggyAction;
  points: { icon: LucideIcon; title: string; text: string }[];
}

const SLIDES: Slide[] = [
  {
    title: "Try a job before you choose it",
    body: "Live simulations put you in a working day. You’ll get real material, make decisions and see how you did.",
    mascot: "wave",
    points: [
      { icon: BriefcaseBusiness, title: "Live simulations", text: "About 30 minutes each" },
      { icon: GraduationCap, title: "Career pathways", text: "Learn the skills over several weeks" },
      { icon: Award, title: "Certificates", text: "Yours to keep when you finish" },
    ],
  },
  {
    title: "Explore IllumWorld",
    body: "Walk around a 3D city full of workplaces. Go inside, meet the team and try the work.",
    mascot: "search",
    points: [
      { icon: Map, title: "On a computer", text: "Move with WASD or the arrow keys. Press E to go in." },
      { icon: Map, title: "On a phone", text: "Use the joystick, then tap the button that appears." },
      { icon: Check, title: "Stay safe", text: "Never share your real name, address or phone number." },
    ],
  },
  {
    title: "Your dashboard keeps track",
    body: "Come back to Home any time to carry on where you stopped.",
    mascot: "graduate",
    points: [
      { icon: House, title: "Home", text: "What you’ve done and what to try next" },
      { icon: ClipboardList, title: "Homework", text: "Work your teacher sets, if your school uses IlluminatED" },
      { icon: GraduationCap, title: "Next steps", text: "University, apprenticeships and work experience" },
    ],
  },
];

const primary = "inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-[#1d1a4a] bg-[#5141b5] px-6 font-bold text-white hover:bg-[#43359a] disabled:opacity-60 dark:border-violet-300";

function FinishButton({ skip }: { skip?: boolean }) {
  const { pending } = useFormStatus();
  if (skip)
    return <button disabled={pending} className="min-h-11 px-2 text-sm font-semibold underline underline-offset-4 disabled:opacity-60">{pending ? "One moment…" : "Skip the tour"}</button>;
  return <button disabled={pending} className={primary}>{pending ? "One moment…" : "Let’s go"} <ArrowRight className="size-4" aria-hidden /></button>;
}

/** Three short screens after sign-up. Skippable, and never shown twice. */
export function FirstRunTutorial({ name, next, saveError }: { name: string; next: string; saveError: boolean }) {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;
  const finish = (skip?: boolean) => <form action={completeFirstRunTutorial}><input type="hidden" name="next" value={next} /><FinishButton skip={skip} /></form>;

  return <div className="mx-auto max-w-5xl px-5 py-10 text-[#1d1a4a] sm:py-14 dark:text-white">
    <div className="flex items-center justify-between gap-4">
      <p className="font-bold">You’re all set, {name}.</p>
      {!last && finish(true)}
    </div>
    <ol className="mt-4 flex gap-2" aria-label={`Screen ${index + 1} of ${SLIDES.length}`}>
      {SLIDES.map((s, i) => <li key={s.title} className={cn("h-2 flex-1 rounded-full", i <= index ? "bg-[#5141b5] dark:bg-violet-300" : "bg-[#1d1a4a]/15 dark:bg-white/20")} />)}
    </ol>
    <section aria-live="polite" className="mt-8 grid items-center gap-10 rounded-3xl border-2 border-[#1d1a4a] bg-white p-7 shadow-[5px_5px_0_#1d1a4a] sm:p-10 md:grid-cols-2 dark:border-violet-300 dark:bg-[#201b49] dark:shadow-[5px_5px_0_rgba(179,175,255,0.4)]">
      <div>
        <div className="w-24"><Tiggy action={slide.mascot} /></div>
        <h1 className="mt-5 text-4xl font-black tracking-tight text-balance sm:text-5xl">{slide.title}</h1>
        <p className="mt-4 text-lg leading-8">{slide.body}</p>
      </div>
      <ul className="space-y-6">
        {slide.points.map(({ icon: Icon, title, text }) => <li key={title} className="flex gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#f2d9a6] text-[#1d1a4a]"><Icon className="size-6" aria-hidden /></span>
          <span><span className="block text-lg font-black">{title}</span><span className="block leading-7 opacity-80">{text}</span></span>
        </li>)}
      </ul>
    </section>
    <div className="mt-8 flex flex-wrap items-center gap-3">
      {index > 0 && <button type="button" onClick={() => setIndex(index - 1)} className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-current px-5 font-bold"><ArrowLeft className="size-4" aria-hidden /> Back</button>}
      {last ? finish() : <button type="button" onClick={() => setIndex(index + 1)} className={primary}>Next <ArrowRight className="size-4" aria-hidden /></button>}
    </div>
    {saveError && <p role="alert" className="mt-4 font-semibold text-red-700 dark:text-red-300">That didn’t save. Please try again.</p>}
  </div>;
}
