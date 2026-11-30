import { type NextRequest, NextResponse } from "next/server";

import { buildWeeklyTask, generatorPool } from "@/lib/tasks/build";
import { isoWeek } from "@/lib/tasks/rng";
import { getProductAccess, recallPool } from "@/lib/tasks/server";
import type { TaskYear } from "@/lib/tasks/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PRODUCTS = ["maths", "science", "english"] as const;

/**
 * GET /api/tasks?product=maths&year=9
 * The signed-in learner's task for this week. Only learners at a licensed school
 * (and platform admins) can load it.
 */
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const product = PRODUCTS.find((x) => x === p.get("product"));
  const year = Number(p.get("year"));
  if (!product || ![7, 8, 9, 10, 11].includes(year)) return NextResponse.json({ error: "Choose a subject and a year from 7 to 11." }, { status: 400 });
  const access = await getProductAccess();
  if (access.state === "signed-out") return NextResponse.json({ error: "Sign in to open your tasks." }, { status: 401 });
  if (access.state !== "allowed") return NextResponse.json({ error: "Your school needs an active IlluminatED licence." }, { status: 403 });
  const week = isoWeek(new Date());
  const recall = await recallPool(product, year as TaskYear).catch(() => []);
  const task = buildWeeklyTask({ product, year: year as TaskYear, week, learner: access.userId, recall });
  const skills = generatorPool(product, year as TaskYear).map((g) => ({ key: g.key, topic: g.topic, skill: g.skill }));
  return NextResponse.json({ task, skills, learner: access.userId }, { headers: { "Cache-Control": "private, no-store" } });
}
