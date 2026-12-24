import Link from "next/link";
import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { LiveSimulation } from "@/components/world/live-simulation";
import { RoleLogo } from "@/components/world/role-logo";
import { LIVE_SCENARIOS, liveHref, liveScenario } from "@/lib/illum-world/live";
import { roleContract } from "@/lib/illum-world/role-contracts";
import { startWorldAssignment } from "@/lib/learning-school/start-assignment";

export function generateStaticParams() {
  return LIVE_SCENARIOS.map(s => ({ role: s.role }));
}

export async function generateMetadata({ params }: { params: Promise<{ role: string }> }): Promise<Metadata> {
  const course = roleContract((await params).role);
  return course ? { title: `${course.title} live simulation | IllumWorld`, description: liveScenario(course.id)?.premise } : {};
}

export default async function LivePage({ params, searchParams }: { params: Promise<{ role: string }>; searchParams: Promise<{ assignment?: string }> }) {
  const { role } = await params;
  const course = roleContract(role);
  const scenario = liveScenario(role);
  if (!course || !scenario) notFound();
  const { assignment: assignmentId } = await searchParams;
  const assignment = await startWorldAssignment(assignmentId, role);
  const back = `${liveHref(role)}${assignmentId ? `?assignment=${encodeURIComponent(assignmentId)}` : ""}`;
  return <div className="site-page site-wrap min-h-screen pt-6">
      <Link href={`/world/contracts/${role}`} className="site-link">{course.title} overview</Link>
      {assignment && <p role="status" className="mt-3 rounded-xl border-2 border-[#1d1a4a] bg-[#fff3c4] p-3 text-[#1d1a4a]"><strong>Class assignment: {assignment.title}</strong>{assignment.due_at && <>, due {new Date(assignment.due_at).toLocaleDateString("en-GB", { timeZone: "Europe/London" })}</>}. Save your certificate at the end while signed in and your teacher will see it as completed.</p>}
      <div className="mt-4"><LiveSimulation scenario={scenario} workplace={course.workplace} title={course.title} signInHref={`/sign-in?next=${encodeURIComponent(back)}`} logo={<RoleLogo roleId={course.id} workplace={course.workplace} size="sm" />} /></div>
      <p className="site-soft mt-10 max-w-3xl text-sm leading-6">{scenario.setting}. All people, organisations’ internal systems and data in this simulation are fictional. Your progress is saved on this device as you go.</p>
  </div>;
}
