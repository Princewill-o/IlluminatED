import Link from "next/link";
import { notFound } from "next/navigation";

import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";

import { TrainingContext } from "@/components/game/world/training-context";
import { RoleLogo } from "@/components/world/role-logo";
import { employers } from "@/lib/illum-world/employers";
import { liveHref, liveScenario, scenarioMinutes } from "@/lib/illum-world/live";
import { PATHWAYS } from "@/lib/illum-world/pathways";
import {
  contractMinutes,
  ROLE_CONTRACTS,
  roleContract,
  roleContractHref,
} from "@/lib/illum-world/role-contracts";
import { certificateMinutes } from "@/lib/illum-world/timing";
import { startWorldAssignment as startAssignment } from "@/lib/learning-school/start-assignment";

export function generateStaticParams() {
  return ROLE_CONTRACTS.map((course) => ({ role: course.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ role: string }> }): Promise<Metadata> {
  const course = roleContract((await params).role);
  return course ? { title: `${course.title}, ${course.workplace} simulation`, description: liveScenario(course.id)?.premise ?? `Try the work of a ${course.title.toLowerCase()} in three short shifts and earn a completion certificate.`, alternates: { canonical: `/world/contracts/${course.id}` } } : {};
}

export default async function ContractOverview({
  params,
  searchParams,
}: {
  params: Promise<{ role: string }>;
  searchParams: Promise<{ assignment?: string }>;
}) {
  const course = roleContract((await params).role);
  if (!course) notFound();
  const { assignment: assignmentId } = await searchParams;
  const assignment = await startAssignment(assignmentId, course.id);
  const live = liveScenario(course.id);
  const href = live ? `${liveHref(course.id)}${assignmentId ? `?assignment=${encodeURIComponent(assignmentId)}` : ""}` : roleContractHref(course);
  const employer = employers().find((e) => e.name === course.workplace);
  const pathway = PATHWAYS.find((p) => p.role === course.id);
  return <div className="site-page site-wrap pt-10 lg:pt-14">
    <Link href="/world/contracts" className="site-link">All virtual work experience</Link>
    {assignmentId && (assignment ? (
      <p role="status" className="mt-5 max-w-3xl rounded-xl border-2 border-[#1d1a4a] bg-[#fff3c4] p-4 text-[#1d1a4a]">
        <strong>Class assignment: {assignment.title}</strong>
        {assignment.due_at && <>, due {new Date(assignment.due_at).toLocaleDateString("en-GB", { timeZone: "Europe/London" })}</>}
        <br />Finish the simulation and save your certificate while signed in. Your teacher will see it as completed.
      </p>
    ) : (
      <p role="status" className="mt-5 max-w-3xl rounded-xl border-2 border-[var(--site-rule)] p-4">
        To count this towards a class assignment, <Link href={`/sign-in?next=${encodeURIComponent(`/world/contracts/${course.id}?assignment=${assignmentId}`)}`} className="font-bold underline">sign in</Link> with the account you used to join your class.
      </p>
    ))}

    <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-16">
      <header>
        <div className="flex items-center gap-4">
          <RoleLogo roleId={course.id} workplace={course.workplace} />
          <p className="text-lg">{employer ? <Link href={`/world/employers/${employer.slug}`} className="site-link">{course.workplace}</Link> : course.workplace}</p>
        </div>
        <h1 className="site-h1-sm mt-5">{course.title}</h1>
        <p className="site-lead mt-5">{live ? live.premise : course.summary}</p>
      </header>
      <aside className="site-object self-start p-5 sm:p-6 lg:row-span-2" aria-label="About this simulation">
        <p className="site-display text-4xl tabular-nums">{live ? live.stages[0].clock : `${certificateMinutes(course)} min`}</p>
        <p className="site-soft">{live ? "Your day starts" : "Time to certificate"}</p>
        <dl className="mt-5 divide-y-2 divide-[var(--site-rule)] border-y-2 border-[var(--site-rule)]">{(live
          ? [["Time to certificate", `about ${scenarioMinutes(live)} min`], ["Format", `${live.stages.length} stages of a day`], ["Your progress", "saved as you go"]]
          : [["Format", "three shifts and a task"], ["Each set of shifts", `about ${contractMinutes(course)} min`], ["Pace", "take breaks when you like"]]
        ).map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="site-soft">{k}</dt><dd className="text-right font-bold">{v}</dd></div>)}</dl>
        <Link href={href} className="site-btn site-btn-primary mt-6 w-full">{live ? "Start the live simulation" : "Open contract in IllumWorld"} <ArrowRight className="size-4 shrink-0" aria-hidden /></Link>
        <p className="site-soft mt-5 text-sm leading-6">Educational and fictional. Completing it is not employment or work experience with {course.workplace}.</p>
      </aside>

      <section aria-labelledby="day-title">
        <h2 id="day-title" className="text-3xl">{live ? "Your day" : "Your three shifts"}</h2>
        <ol className="mt-6">{(live
          ? live.stages.map((stage) => ({ id: stage.id, mark: stage.clock, title: stage.title, time: `About ${stage.minutes} minutes`, text: stage.realWorld, lead: "In the real job: " }))
          : course.shifts.map((shift, i) => ({ id: shift.id, mark: `Shift ${i + 1}`, title: shift.title.replace(/^Shift \d+ · /, ""), time: `About ${shift.minutes} minutes`, text: shift.brief, lead: "" }))
        ).map((step) => <li key={step.id} className="group grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[6rem_minmax(0,1fr)]">
          <p className="site-display pt-0.5 text-right text-lg tabular-nums">{step.mark}</p>
          <div className="relative border-l-4 border-[var(--site-rule)] pb-9 pl-6 group-last:border-transparent group-last:pb-0 sm:pl-8">
            <span aria-hidden className="absolute top-1.5 -left-[12px] size-5 rounded-full border-[3px] border-[#1d1a4a] bg-[#ffd23f]" />
            <h3 className="site-h3">{step.title}</h3>
            <p className="site-soft text-sm">{step.time}</p>
            <p className="mt-2 max-w-2xl leading-relaxed">{step.lead && <span className="font-bold">{step.lead}</span>}{step.text}</p>
          </div>
        </li>)}</ol>
        {live && <div className="mt-12 border-t-2 border-[var(--site-rule)] pt-8"><h2 className="text-2xl">The real job</h2><p className="mt-3 max-w-2xl leading-relaxed">{live.realJob}</p></div>}
        {pathway && <div className="mt-8 rounded-[1.125rem] bg-[var(--site-tint)] p-6"><h2 className="text-2xl">Want to learn it properly?</h2><p className="mt-2 max-w-xl leading-relaxed">The {pathway.title} pathway teaches the skills over {pathway.weeks} weeks, with this simulation as the final test.</p><Link href={`/pathways/${pathway.id}`} className="site-link mt-1">See the pathway</Link></div>}
        <div className="mt-10"><TrainingContext key={course.id} roleId={course.id} /></div>
        <h2 className="mt-10 text-2xl">Further study and role references</h2>
        <p className="mt-2 max-w-2xl leading-relaxed">These public references informed the skills covered. IlluminatED writes the scenarios and issues the in-game certificate.</p>
        <ul className="mt-2">{course.sources.map((item) => <li key={item.url}><a href={item.url} className="site-link !inline py-2 leading-relaxed" target="_blank" rel="noreferrer">{item.title}{item.title.includes(item.provider) ? "" : `, ${item.provider}`}<span className="sr-only"> (opens in a new tab)</span></a></li>)}</ul>
      </section>
    </div>
  </div>;
}
