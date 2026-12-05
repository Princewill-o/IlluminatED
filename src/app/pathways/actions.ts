"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { pathwayById } from "@/lib/illum-world/pathways";
import { getSupabase } from "@/lib/social/server";

export async function startPathway(form: FormData) {
  const pathway = pathwayById(String(form.get("pathway") ?? ""));
  if (!pathway) return;
  const sb = await getSupabase();
  const user = sb ? (await sb.auth.getUser()).data.user : null;
  if (!sb || !user) redirect(`/sign-in?next=${encodeURIComponent(`/pathways/${pathway.id}`)}`);
  await sb.rpc("start_pathway", { p_pathway: pathway.id });
  revalidatePath(`/pathways/${pathway.id}`);
}

export async function setPathwayVerification(form: FormData) {
  const pathway = pathwayById(String(form.get("pathway") ?? ""));
  if (!pathway) return;
  const sb = await getSupabase();
  if (!sb) return;
  await sb.rpc("set_pathway_certificate_verification", { p_pathway: pathway.id, p_public: form.get("public") === "1" });
  revalidatePath(`/pathways/${pathway.id}`);
}
