import { NextResponse } from "next/server";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { emailCertificate } from "@/lib/illum-world/certificate-email";
import { liveScenario } from "@/lib/illum-world/live";
import { markScenario, normaliseAnswers } from "@/lib/illum-world/live/marking";
import { makeRoleCertificate } from "@/lib/illum-world/role-certificate";
import { roleContract } from "@/lib/illum-world/role-contracts";
import { getSupabase } from "@/lib/social/server";

export const runtime = "nodejs";

/** Saves a finished live simulation to the learner's account and returns the certificate PDF. */
export async function POST(request: Request, { params }: { params: Promise<{ role: string }> }) {
  const role = (await params).role;
  const course = roleContract(role);
  const scenario = liveScenario(role);
  if (!course || !scenario) return NextResponse.json({ error: "This role has no live simulation." }, { status: 404 });
  const text = await request.text();
  if (text.length > 40000) return NextResponse.json({ error: "Submission is too large." }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(text); } catch { return NextResponse.json({ error: "Invalid submission." }, { status: 400 }); }
  const answers = normaliseAnswers(scenario, (body as { answers?: unknown } | null)?.answers);
  if (!markScenario(scenario, answers).complete)
    return NextResponse.json({ error: "Finish every task in the simulation before saving your certificate." }, { status: 422 });

  const sb = await getSupabase();
  const user = sb ? (await sb.auth.getUser()).data.user : null;
  if (!sb || !user) return NextResponse.json({ error: "Sign in to save your completion and download your certificate. Your progress stays on this device." }, { status: 401 });
  const { data: record, error } = await sb.rpc("complete_world_scenario", { p_role: role, p_answers: answers });
  if (error || !record) return NextResponse.json({ error: "Saving is unavailable right now. Your progress stays on this device; try again shortly." }, { status: 503 });

  emailCertificate(user.email, record, { kind: "simulation", title: `${course.title} · ${course.workplace}`, path: "/world/my-work" });
  const logo = await readFile(join(process.cwd(), "public/brand/wordmark-navy-pdf.png"));
  const bytes = await makeRoleCertificate(course, answers, record.learner, logo, { id: `IW-${record.id}`, date: record.completed_at, live: true });
  return new Response(Buffer.from(bytes), {
    headers: { "Content-Type": "application/pdf", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Disposition": `attachment; filename="IllumWorld-${role}-live-completion.pdf"` },
  });
}
