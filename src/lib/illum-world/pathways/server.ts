import "server-only";

import { MODULE_GAP_HOURS, type Pathway } from "./types";

import { getSupabase } from "@/lib/social/server";


export type ModuleState = { id: string; status: "done" | "open" | "waiting" | "locked"; completedAt: string | null; opensAt: string | null };
export type PathwayProgress = {
  signedIn: boolean;
  startedAt: string | null;
  modules: ModuleState[];
  liveDone: boolean;
  certificateFrom: string | null;
  completion: { id: string; completed_at: string; started_at: string; hours: number; verification_hidden_at: string | null } | null;
};

/** The signed-in learner's progress through a pathway (all reads go through RLS). */
export async function loadPathwayProgress(p: Pathway): Promise<PathwayProgress> {
  const sb = await getSupabase();
  const user = sb ? (await sb.auth.getUser()).data.user : null;
  const locked = (id: string): ModuleState => ({ id, status: "locked", completedAt: null, opensAt: null });
  if (!sb || !user) return { signedIn: false, startedAt: null, modules: p.modules.map(m => locked(m.id)), liveDone: false, certificateFrom: null, completion: null };
  const [enrolment, done, live, completion] = await Promise.all([
    sb.from("world_pathway_enrolments").select("started_at").eq("user_id", user.id).eq("pathway_id", p.id).maybeSingle(),
    sb.from("world_pathway_modules").select("module_id,completed_at").eq("user_id", user.id).eq("pathway_id", p.id),
    sb.from("world_course_completions").select("work").eq("user_id", user.id).eq("role_id", p.role).maybeSingle(),
    sb.from("world_pathway_completions").select("id,completed_at,started_at,hours,verification_hidden_at").eq("user_id", user.id).eq("pathway_id", p.id).maybeSingle(),
  ]);
  const startedAt = (enrolment.data?.started_at as string | undefined) ?? null;
  const finished = new Map((done.data ?? []).map(r => [r.module_id as string, r.completed_at as string]));
  let previous: string | null = null;
  let blocked = !startedAt;
  const modules = p.modules.map((m, i) => {
    const completedAt = finished.get(m.id) ?? null;
    let state: ModuleState;
    if (completedAt) state = { id: m.id, status: "done", completedAt, opensAt: null };
    else if (blocked) state = locked(m.id);
    else if (i > 0 && previous) {
      const opens = new Date(Date.parse(previous) + MODULE_GAP_HOURS * 3_600_000);
      state = opens.getTime() > Date.now() ? { id: m.id, status: "waiting", completedAt: null, opensAt: opens.toISOString() } : { id: m.id, status: "open", completedAt: null, opensAt: null };
    } else state = { id: m.id, status: "open", completedAt: null, opensAt: null };
    if (!completedAt) blocked = true;
    previous = completedAt;
    return state;
  });
  return {
    signedIn: true,
    startedAt,
    modules,
    liveDone: (live.data?.work as { mode?: string } | null)?.mode === "live",
    certificateFrom: startedAt ? new Date(Date.parse(startedAt) + p.minDays * 86_400_000).toISOString() : null,
    completion: (completion.data as PathwayProgress["completion"]) ?? null,
  };
}

export const ukDate = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
export const ukDateTime = (iso: string) => new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });
