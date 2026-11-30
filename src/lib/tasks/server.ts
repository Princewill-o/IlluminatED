import "server-only";

import { unstable_cache } from "next/cache";

import { createClient } from "@supabase/supabase-js";

import type { RecallItem, TaskYear } from "./types";

import type { SubjectProduct } from "@/lib/learning/packs";
import { getSchoolAccess } from "@/lib/school/access";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/social/config";
import { getSupabase, getViewer } from "@/lib/social/server";

export type ProductAccess =
  | { state: "signed-out" }
  | { state: "no-licence"; schoolName: string | null; status: string | null }
  | { state: "allowed"; userId: string; role: "teacher" | "student" | "admin"; schoolName: string | null };

/**
 * IllumMaths, IllumScience and IllumEnglish are licensed to schools. A learner can
 * open them when they belong to a school with an active, paid licence. Platform
 * admins can always open them.
 */
export async function getProductAccess(): Promise<ProductAccess> {
  const viewer = await getViewer();
  if (!viewer) return { state: "signed-out" };
  const sb = await getSupabase();
  const [{ data: admin }, school] = await Promise.all([
    sb ? sb.rpc("platform_admin_status") : Promise.resolve({ data: false }),
    getSchoolAccess().catch(() => null),
  ]);
  if (admin === true) return { state: "allowed", userId: viewer.id, role: "admin", schoolName: school?.name ?? null };
  if (school?.active) return { state: "allowed", userId: viewer.id, role: school.role, schoolName: school.name };
  return { state: "no-licence", schoolName: school?.name ?? null, status: school?.status ?? null };
}

const SUBJECTS: Record<SubjectProduct, (year: TaskYear) => string[]> = {
  maths: () => ["maths"],
  science: (y) => (y <= 9 ? ["science"] : ["combined-science", "biology", "chemistry", "physics"]),
  english: () => ["english"],
};

function anon() {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  return createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function fetchRecall(product: SubjectProduct, year: TaskYear): Promise<RecallItem[]> {
  const sb = anon();
  if (!sb) return [];
  const { data: lessons, error } = await sb
    .from("oak_lessons")
    .select("slug,title,unit_title")
    .in("subject", SUBJECTS[product](year))
    .contains("years", [year])
    .eq("restricted", false)
    .limit(400);
  if (error || !lessons?.length) return [];
  // Spread the pool across the year's units rather than taking the first lessons alphabetically.
  const picked = lessons.filter((_, i) => i % Math.max(1, Math.floor(lessons.length / 60)) === 0).slice(0, 60);
  const meta = new Map(picked.map((l) => [l.slug as string, l]));
  const { data: qs } = await sb
    .from("illumed_lesson_questions")
    .select("id,lesson_slug,kind,question,answer,explanation")
    .in("lesson_slug", [...meta.keys()])
    .in("kind", ["cloze", "keyword"])
    .limit(600);
  return (qs ?? [])
    .filter((q) => typeof q.answer === "string" && q.answer.length > 0 && q.answer.length < 220 && !q.question.includes("$$"))
    .map((q) => {
      const l = meta.get(q.lesson_slug as string)!;
      return { id: q.id as string, kind: q.kind as RecallItem["kind"], question: q.question as string, answer: q.answer as string, explanation: q.explanation as string, lesson: l.title as string, unit: (l.unit_title as string) ?? "" , slug: q.lesson_slug as string };
    });
}

/** Oak-derived recall questions for a subject and year, cached for a day. */
export const recallPool = unstable_cache(fetchRecall, ["illum-task-recall-v1"], { revalidate: 86400 });
