import { redirect } from "next/navigation";

import type { Metadata } from "next";

import { CareersDashboard } from "@/components/school/careers-dashboard";
import { requireTeacher } from "@/lib/school/access";
import { canSeeSchool, loadCareersReport } from "@/lib/school/careers";

export const metadata: Metadata = { title: "Careers dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function CareersPage({ searchParams }: { searchParams: Promise<{ scope?: string }> }) {
  await requireTeacher();
  const { scope } = await searchParams;
  const principal = await canSeeSchool();
  const wanted = scope === "school" && principal ? "school" : "classes";
  const report = await loadCareersReport(wanted);
  if (!report) redirect("/school");
  return <CareersDashboard report={report} canSeeSchool={principal} />;
}
