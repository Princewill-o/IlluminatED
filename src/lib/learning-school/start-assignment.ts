import "server-only";

import { getSupabase } from "@/lib/social/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Records that a pupil opened their simulation assignment. Returns it, or null if it isn't theirs. */
export async function startWorldAssignment(id: string | undefined, role: string) {
  if (!id || !UUID.test(id)) return null;
  const sb = await getSupabase();
  if (!sb) return null;
  const { data: assignment } = await sb.from("learning_assignments").select("id,title,due_at,product,resource_slug").eq("id", id).maybeSingle();
  if (!assignment || assignment.product !== "world" || assignment.resource_slug !== role) return null;
  await sb.rpc("learning_assignment_start", { p_assignment: id });
  return assignment as { id: string; title: string; due_at: string | null };
}
