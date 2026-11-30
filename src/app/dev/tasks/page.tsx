import { notFound } from "next/navigation";

import { EnglishReaderHome } from "@/components/reader/reader-home";
import { TaskApp } from "@/components/tasks/task-app";
import type { SubjectProduct } from "@/lib/learning/packs";
import { buildWeeklyTask, generatorPool } from "@/lib/tasks/build";
import { isoWeek } from "@/lib/tasks/rng";
import { recallPool } from "@/lib/tasks/server";
import type { TaskYear } from "@/lib/tasks/types";

export const dynamic = "force-dynamic";

/** Development only: the weekly task app and IllumReader without a school licence, for design checks and screen recordings. */
export default async function TasksDevPage({ searchParams }: { searchParams: Promise<{ product?: string; year?: string; reader?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const sp = await searchParams;
  const product = (["maths", "science", "english"].includes(sp.product ?? "") ? sp.product : "maths") as SubjectProduct;
  const year = (Number(sp.year) || 9) as TaskYear;
  if (sp.reader) return <div className="mx-auto max-w-6xl px-5 py-8"><EnglishReaderHome learner="demo-learner" /></div>;
  const recall = await recallPool(product, year).catch(() => []);
  const learner = "demo-learner";
  const task = buildWeeklyTask({ product, year, week: isoWeek(), learner, recall });
  const skills = generatorPool(product, year).map((g) => ({ key: g.key, topic: g.topic, skill: g.skill }));
  return <div className="mx-auto max-w-6xl px-5 py-8"><TaskApp product={product} fixedYear={year} source={{ kind: "static", data: { task, skills, learner } }} /></div>;
}
