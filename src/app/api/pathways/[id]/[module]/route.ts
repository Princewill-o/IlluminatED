import { NextResponse } from "next/server";

import { pathwayById } from "@/lib/illum-world/pathways";
import { markModule, normaliseModuleAnswers } from "@/lib/illum-world/pathways/marking";
import { getSupabase } from "@/lib/social/server";

const MESSAGES: Record<string, [number, string]> = {
  "Start the pathway first": [409, "Start the pathway before submitting modules."],
  "Finish the previous module first": [409, "Finish the previous module first."],
  "Next module opens later": [409, "This module opens 20 hours after you finished the last one. Spacing your study helps it stick."],
  "Evidence must be an https link": [400, "The evidence link must start with https://"],
};

/** Submits a finished module. The database re-checks everything before saving. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string; module: string }> }) {
  const { id, module: moduleId } = await params;
  const pathway = pathwayById(id);
  const mod = pathway?.modules.find(m => m.id === moduleId);
  if (!pathway || !mod) return NextResponse.json({ error: "Module not found." }, { status: 404 });
  const text = await request.text();
  if (text.length > 30000) return NextResponse.json({ error: "Submission is too large." }, { status: 413 });
  let body: { answers?: unknown; project?: unknown; evidence?: unknown };
  try { body = JSON.parse(text); } catch { return NextResponse.json({ error: "Invalid submission." }, { status: 400 }); }
  const answers = normaliseModuleAnswers(mod, body.answers);
  const project = typeof body.project === "string" ? body.project.trim().slice(0, 12000) : "";
  const evidence = typeof body.evidence === "string" && body.evidence.trim() ? body.evidence.trim() : null;
  if (!markModule(mod, answers, project).complete) return NextResponse.json({ error: "Pass every practice question and complete the project checklist first." }, { status: 422 });
  const sb = await getSupabase();
  const user = sb ? (await sb.auth.getUser()).data.user : null;
  if (!sb || !user) return NextResponse.json({ error: "Sign in to submit. Your work is saved on this device." }, { status: 401 });
  const { error } = await sb.rpc("submit_pathway_module", { p_pathway: pathway.id, p_module: mod.id, p_answers: answers, p_project: project, p_evidence: evidence });
  if (error) {
    const known = Object.entries(MESSAGES).find(([k]) => error.message.includes(k));
    return NextResponse.json({ error: known ? known[1][1] : "Saving is unavailable right now. Your work is saved on this device." }, { status: known ? known[1][0] : 503 });
  }
  return NextResponse.json({ ok: true });
}
