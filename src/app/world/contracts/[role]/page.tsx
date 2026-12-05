import Link from "next/link";
import { notFound } from "next/navigation";

import { TrainingContext } from "@/components/game/world/training-context";
import { RoleLogo } from "@/components/world/role-logo";
import { liveHref, liveScenario, scenarioMinutes } from "@/lib/illum-world/live";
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
  return (
    <main className="mx-auto max-w-3xl px-5 py-14 text-[#1d1a4a] dark:text-white">
      <Link
        href="/world/contracts"
        className="font-bold underline underline-offset-4"
      >
        ← Virtual work experience
      </Link>
      {assignmentId && (assignment ? (
        <p role="status" className="mt-6 rounded-2xl border-2 border-[#1d1a4a] bg-[#fff3c4] p-4 text-sm text-[#1d1a4a]">
          <strong>Class assignment: {assignment.title}</strong>
          {assignment.due_at && <> · due {new Date(assignment.due_at).toLocaleDateString("en-GB", { timeZone: "Europe/London" })}</>}
          <br />Finish the simulation and save your certificate while signed in. Your teacher will see it as completed.
        </p>
      ) : (
        <p role="status" className="mt-6 rounded-2xl border p-4 text-sm">
          To count this towards a class assignment, <Link href={`/sign-in?next=${encodeURIComponent(`/world/contracts/${course.id}?assignment=${assignmentId}`)}`} className="font-bold underline">sign in</Link> with the account you used to join your class.
        </p>
      ))}
      <div className="mt-7 flex items-center gap-3">
        <RoleLogo roleId={course.id} workplace={course.workplace} />
        <p className="text-sm font-bold">
          {course.workplace} · {live ? "Live workplace simulation" : "In-game workplace simulation"}
        </p>
      </div>
      <h1 className="mt-2 text-5xl font-black tracking-tight">
        {course.title}
      </h1>
      <p className="mt-4 text-lg">{live ? live.premise : course.summary}</p>
      {live ? (
        <>
          <p className="mt-5 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-sm font-black text-emerald-900">Live workplace simulation</p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border-2 border-[#1d1a4a] bg-white p-4 dark:bg-[#201b49]"><dt className="text-sm">Time to certificate</dt><dd className="text-2xl font-black">about {scenarioMinutes(live)} min</dd></div>
            <div className="rounded-2xl border-2 border-[#1d1a4a] bg-white p-4 dark:bg-[#201b49]"><dt className="text-sm">Your shift starts</dt><dd className="text-2xl font-black">{live.stages[0].clock}</dd></div>
            <div className="rounded-2xl border-2 border-[#1d1a4a] bg-white p-4 dark:bg-[#201b49]"><dt className="text-sm">Stages · saved as you go</dt><dd className="text-2xl font-black">{live.stages.length} stages</dd></div>
          </dl>
          <Link href={`${liveHref(course.id)}${assignmentId ? `?assignment=${encodeURIComponent(assignmentId)}` : ""}`} className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-[#5141b5] px-5 font-bold text-white">Start the live simulation →</Link>
          <h2 className="mt-10 text-2xl font-black">Your day, stage by stage</h2>
          <ol className="my-6 space-y-3">
            {live.stages.map((stage, i) => (
              <li key={stage.id} className="rounded-2xl border-2 border-[#1d1a4a] bg-white p-5 dark:border-violet-300 dark:bg-[#201b49]">
                <p className="text-sm font-bold">{stage.clock} · Stage {i + 1} · about {stage.minutes} min</p>
                <h3 className="mt-1 text-xl font-bold">{stage.title}</h3>
                <p className="mt-2 text-sm"><span className="font-bold">In the real job: </span>{stage.realWorld}</p>
              </li>
            ))}
          </ol>
          <h2 className="text-xl font-bold">The real job</h2>
          <p className="mt-2 mb-8">{live.realJob}</p>
        </>
      ) : (
        <>
          <p className="mt-5 font-bold">Time to certificate: about {certificateMinutes(course)} minutes. That’s three shifts of about {contractMinutes(course)} minutes, then a practical task. Work at your own pace.</p>
          <Link href={roleContractHref(course)} className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-[#5141b5] px-5 font-bold text-white">Open contract in IllumWorld →</Link>
          <ol className="my-8 space-y-3">
            {course.shifts.map((shift) => (
              <li key={shift.id} className="rounded-2xl border-2 border-[#1d1a4a] bg-white p-5 dark:border-violet-300 dark:bg-[#201b49]">
                <h2 className="text-xl font-bold">{shift.title}</h2>
                <p className="mt-1 text-sm">{shift.minutes} minutes suggested</p>
                <p className="mt-3">{shift.brief}</p>
              </li>
            ))}
          </ol>
        </>
      )}
      <TrainingContext key={course.id} roleId={course.id} />
      <h2 className="text-xl font-bold">Further study and role references</h2>
      <p className="mt-2">
        These public references informed the skills covered. IlluminatED
        authors the scenarios and issues the in-game certificate.
      </p>
      <ul className="mt-3 space-y-2">
        {course.sources.map((item) => (
          <li key={item.url}>
            <a
              href={item.url}
              className="underline underline-offset-4"
              target="_blank"
              rel="noreferrer"
            >
              {item.title} · {item.provider} ↗
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
