import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";

import type { CareersReport } from "./careers";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" });

/** Spreadsheet-safe cell: quoted, and formula-looking values neutralised. */
function cell(value: string | number | null) {
  let s = value === null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replaceAll('"', '""')}"`;
}
const row = (values: (string | number | null)[]) => values.map(cell).join(",");

/** One table per scope: pupils for your classes, classes for the whole school. */
export function careersCsv(report: CareersReport) {
  const lines = report.pupils
    ? [row(["Pupil", "Class", "Simulations completed", "Districts explored", "Most recent simulation", "Most recent date", "Assigned completed", "Assigned to finish"]),
      ...report.pupils.map(p => row([p.username, p.className, p.completed, p.districts.join("; "), p.latest, p.latestAt ? day(p.latestAt) : null, p.assignedCompleted, p.assignedOutstanding]))]
    : [row(["Class", "Subject", "Pupils", "Pupils who completed a simulation", "Simulations assigned", "Assigned work completed"]),
      ...report.classes.map(c => row([c.name, c.subject, c.learners, c.active, c.assigned, c.assignedCompleted]))];
  return "﻿" + lines.join("\r\n") + "\r\n";
}

// Standard PDF fonts only cover Windows-1252; replace anything else.
const safe = (s: string) => s.replace(/[^\x20-\x7E -ÿ–—‘’“”•…]/g, "?");

const NAVY = rgb(0.11, 0.1, 0.29);
const MUTED = rgb(0.4, 0.4, 0.47);
const LINE = rgb(0.87, 0.87, 0.92);
const ACCENT = rgb(0.36, 0.34, 0.78);
const A4: [number, number] = [595.28, 841.89];
const M = 48;

export async function careersPdf(report: CareersReport) {
  const doc = await PDFDocument.create();
  doc.setTitle(`IllumWorld careers report: ${report.title}`);
  doc.setAuthor("IlluminatED");
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let page: PDFPage = doc.addPage(A4);
  let y = A4[1] - M;
  const width = A4[0] - M * 2;

  const fit = (text: string, f: PDFFont, size: number, max: number) => {
    let s = safe(text);
    while (s.length > 1 && f.widthOfTextAtSize(s, size) > max) s = s.slice(0, -2) + "…";
    return safe(s);
  };
  const ensure = (needed: number) => {
    if (y - needed < M) { page = doc.addPage(A4); y = A4[1] - M; return true; }
    return false;
  };
  const text = (s: string, opts: { f?: PDFFont; size?: number; colour?: ReturnType<typeof rgb>; x?: number; max?: number } = {}) => {
    const size = opts.size ?? 10;
    const f = opts.f ?? font;
    page.drawText(fit(s, f, size, opts.max ?? width), { x: opts.x ?? M, y, size, font: f, color: opts.colour ?? NAVY });
  };
  const wrap = (s: string, size = 10, f = font) => {
    const words = safe(s).split(" ");
    let line = "";
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (f.widthOfTextAtSize(next, size) > width) { ensure(size + 4); text(line, { size, f }); y -= size + 4; line = w; }
      else line = next;
    }
    if (line) { ensure(size + 4); text(line, { size, f }); y -= size + 4; }
  };
  const heading = (s: string) => { ensure(40); y -= 14; text(s, { f: bold, size: 13 }); y -= 18; };
  const table = (cols: { label: string; w: number }[], rows: string[][]) => {
    const draw = (values: string[], f: PDFFont, colour = NAVY) => {
      let x = M;
      values.forEach((v, i) => { text(v, { f, size: 9, x, max: cols[i].w * width - 6, colour }); x += cols[i].w * width; });
    };
    const header = () => { draw(cols.map(c => c.label), bold, MUTED); y -= 6; page.drawLine({ start: { x: M, y }, end: { x: M + width, y }, color: LINE, thickness: 1 }); y -= 12; };
    ensure(30); header();
    for (const r of rows) { if (ensure(14)) header(); draw(r, font); y -= 14; }
  };
  const bars = (rows: { name: string; value: number }[]) => {
    const max = Math.max(1, ...rows.map(r => r.value));
    for (const r of rows) {
      ensure(14);
      text(r.name, { size: 9, max: 150 });
      page.drawRectangle({ x: M + 160, y: y - 1, width: width - 200, height: 7, color: LINE });
      page.drawRectangle({ x: M + 160, y: y - 1, width: Math.max(r.value ? 2 : 0, ((width - 200) * r.value) / max), height: 7, color: ACCENT });
      text(String(r.value), { size: 9, f: bold, x: M + width - 30 });
      y -= 14;
    }
  };

  // Title
  text("IllumWorld careers report", { f: bold, size: 20 }); y -= 22;
  text(`${report.scope === "school" ? `${report.title} · Whole school (totals only)` : "Your classes"} · Generated ${day(report.generatedAt)}`, { size: 10, colour: MUTED }); y -= 24;

  // Summary
  const t = report.totals;
  const pct = (n: number, d: number) => (d ? ` (${Math.round((n / d) * 100)}%)` : "");
  const tiles: [string, string][] = [["Pupils", String(t.pupils)], ["Completed a simulation", `${t.activePupils}${pct(t.activePupils, t.pupils)}`], ["Simulations completed", String(t.completions)], ["Last 30 days", String(t.completionsLast30)], ["Assignments set", String(t.assignmentsSet)]];
  const tileW = width / tiles.length;
  tiles.forEach(([label, value], i) => {
    const x = M + i * tileW;
    page.drawRectangle({ x, y: y - 34, width: tileW - 6, height: 46, borderColor: LINE, borderWidth: 1 });
    page.drawText(fit(value, bold, 14, tileW - 16), { x: x + 6, y: y - 6, size: 14, font: bold, color: NAVY });
    page.drawText(fit(label, font, 8, tileW - 16), { x: x + 6, y: y - 24, size: 8, font, color: MUTED });
  });
  y -= 54;

  if (report.gaps.length) { heading("Engagement gaps"); for (const g of report.gaps) wrap(`•  ${g}`, 10); }
  heading("Industries explored");
  bars(report.districts.map(d => ({ name: d.name.replace(" District", ""), value: d.completions })));
  if (report.skills.length) { heading("Skills practised"); bars(report.skills.map(s => ({ name: s.skill, value: s.completions }))); }
  if (report.classes.length) {
    heading("Classes");
    table([{ label: "Class", w: 0.34 }, { label: "Pupils", w: 0.12 }, { label: "Completed a simulation", w: 0.22 }, { label: "Assigned", w: 0.14 }, { label: "Assigned done", w: 0.18 }],
      report.classes.map(c => [c.name, String(c.learners), `${c.active}${pct(c.active, c.learners)}`, String(c.assigned), `${c.assignedCompleted} of ${c.assigned * c.learners}`]));
  }
  if (report.pupils?.length) {
    heading("Pupils");
    table([{ label: "Pupil", w: 0.18 }, { label: "Class", w: 0.16 }, { label: "Done", w: 0.08 }, { label: "Districts", w: 0.26 }, { label: "Most recent", w: 0.22 }, { label: "To finish", w: 0.1 }],
      report.pupils.map(p => [`@${p.username}`, p.className, String(p.completed), p.districts.join(", ") || "None yet", p.latest ?? "-", String(p.assignedOutstanding)]));
  }
  ensure(40); y -= 16;
  wrap("Skills are based on simulation checks, not an independent assessment. IllumWorld supports your careers programme; it does not on its own meet every statutory or institutional work experience requirement. Simulation completions are not employment or a regulated qualification.", 8);

  doc.getPages().forEach((p, i, all) => p.drawText(`IlluminatED · page ${i + 1} of ${all.length}`, { x: M, y: 24, size: 8, font, color: MUTED }));
  return doc.save();
}
