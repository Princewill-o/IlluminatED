import { NextResponse } from "next/server";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { emailCertificate } from "@/lib/illum-world/certificate-email";
import { makePathwayCertificate } from "@/lib/illum-world/pathway-certificate";
import { pathwayById } from "@/lib/illum-world/pathways";
import { getSupabase } from "@/lib/social/server";

export const runtime = "nodejs";

const MESSAGES: Record<string, string> = {
  "Finish every module first": "Finish every module first.",
  "Complete the live simulation first": "Complete the live simulation first.",
  "Minimum study period not reached": "You can claim the certificate once the minimum study period has passed.",
  "Start the pathway first": "Start the pathway first.",
};

/** Claims (or re-downloads) the pathway certificate. The database decides eligibility. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const pathway = pathwayById((await params).id);
  if (!pathway) return NextResponse.json({ error: "Pathway not found." }, { status: 404 });
  const sb = await getSupabase();
  const user = sb ? (await sb.auth.getUser()).data.user : null;
  if (!sb || !user) return NextResponse.json({ error: "Sign in to claim your certificate." }, { status: 401 });
  const { data: record, error } = await sb.rpc("complete_pathway", { p_pathway: pathway.id });
  if (error || !record) {
    const known = error && Object.entries(MESSAGES).find(([k]) => error.message.includes(k));
    return NextResponse.json({ error: known ? known[1] : "The certificate is unavailable right now. Try again shortly." }, { status: known ? 409 : 503 });
  }
  emailCertificate(user.email, record, { kind: "pathway", title: pathway.title, path: `/pathways/${pathway.id}` });
  const logo = await readFile(join(process.cwd(), "public/brand/wordmark-navy-pdf.png"));
  const bytes = await makePathwayCertificate(pathway, record, logo);
  return new Response(Buffer.from(bytes), { headers: { "Content-Type": "application/pdf", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Disposition": `attachment; filename="IllumWorld-${pathway.id}-career-pathway.pdf"` } });
}
