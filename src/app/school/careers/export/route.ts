import { NextResponse, type NextRequest } from "next/server";

import { requireTeacher } from "@/lib/school/access";
import { loadCareersReport } from "@/lib/school/careers";
import { careersCsv, careersPdf } from "@/lib/school/careers-export";

export const dynamic = "force-dynamic";

/** Downloads the careers report the viewer may see, as CSV or PDF. */
export async function GET(request: NextRequest) {
  await requireTeacher();
  const scope = request.nextUrl.searchParams.get("scope") === "school" ? "school" : "classes";
  const format = request.nextUrl.searchParams.get("format") === "pdf" ? "pdf" : "csv";
  const report = await loadCareersReport(scope);
  if (!report) return NextResponse.json({ error: "You don’t have access to this report." }, { status: 403 });
  const stamp = new Date().toISOString().slice(0, 10);
  const name = `illumworld-careers-${scope === "school" ? "school" : "classes"}-${stamp}`;
  const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
  if (format === "csv")
    return new NextResponse(careersCsv(report), { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.csv"` } });
  const bytes = await careersPdf(report);
  return new NextResponse(Buffer.from(bytes), { headers: { ...headers, "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${name}.pdf"` } });
}
