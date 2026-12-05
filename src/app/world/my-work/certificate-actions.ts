"use server";

import { revalidatePath } from "next/cache";

import { roleContract } from "@/lib/illum-world/role-contracts";
import { getSupabase } from "@/lib/social/server";

/** Turns public verification of the signed-in learner's own certificate on or off. */
export async function setCertificateVerification(form: FormData) {
  const role = String(form.get("role") ?? "");
  const makePublic = form.get("public") === "1";
  if (!roleContract(role)) return;
  const sb = await getSupabase();
  if (!sb) return;
  await sb.rpc("set_world_certificate_verification", { p_role: role, p_public: makePublic });
  revalidatePath("/world/my-work");
}
