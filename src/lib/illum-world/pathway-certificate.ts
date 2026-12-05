import { PDFDocument, rgb, StandardFonts } from "pdf-lib";


import { pathwayHours } from "./pathways/marking";
import type { Pathway } from "./pathways/types";

import { PUBLIC_WEB_URL } from "@/lib/site";

const safe = (s: string) => s.replace(/[^\x20-\x7E -ÿ]/g, "").trim();
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
export const pathwayCode = (id: string) => `IP-${id.toLowerCase()}`;

/** Career Pathway certificate: records sustained, assessed study, never employment or a regulated qualification. */
export async function makePathwayCertificate(p: Pathway, record: { id: string; learner: string; started_at: string; completed_at: string; hours: number }, logo: Uint8Array) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`IllumWorld ${p.title} Career Pathway certificate`);
  pdf.setAuthor("IlluminatED");
  const page = pdf.addPage([841.89, 595.28]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const display = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const ink = rgb(0.115, 0.1, 0.29), gold = rgb(0.73, 0.53, 0.14), muted = rgb(0.38, 0.38, 0.47);
  page.drawRectangle({ x: 24, y: 24, width: 793.89, height: 547.28, borderColor: gold, borderWidth: 2 });
  page.drawRectangle({ x: 34, y: 34, width: 773.89, height: 527.28, borderColor: ink, borderWidth: 0.8 });
  page.drawRectangle({ x: 34, y: 511, width: 773.89, height: 50, color: ink });
  page.drawText("ILLUMWORLD  /  CAREER PATHWAY", { x: 60, y: 531, size: 11, font: bold, color: rgb(1, 1, 1) });
  page.drawText(`${p.weeks}-WEEK PROGRAMME`, { x: 690, y: 531, size: 9, font: bold, color: rgb(1, 1, 1) });
  const img = await pdf.embedPng(logo);
  const w = 170, h = (img.height / img.width) * w;
  page.drawImage(img, { x: (841.89 - w) / 2, y: 452, width: w, height: h });
  const center = (text: string, y: number, size: number, font = regular, color = ink) => {
    const t = safe(text);
    let s = size;
    while (font.widthOfTextAtSize(t, s) > 700 && s > 6) s -= 0.5;
    page.drawText(t, { x: (841.89 - font.widthOfTextAtSize(t, s)) / 2, y, size: s, font, color });
  };
  center("CAREER PATHWAY CERTIFICATE", 410, 28, display);
  center("This certifies that", 377, 11, regular, muted);
  center(record.learner.slice(0, 60), 336, 34, display, gold);
  center(`completed the ${p.title} Career Pathway`, 305, 15, bold);
  center(`${p.modules.length} assessed modules and projects · about ${record.hours || pathwayHours(p)} hours of guided study · live workplace simulation`, 279, 11);
  center(`Studied from ${day(record.started_at)} to ${day(record.completed_at)}`, 260, 11, regular, muted);
  const titles = p.modules.map(m => m.title);
  const half = Math.ceil(titles.length / 2);
  center(titles.slice(0, half).join("  /  "), 222, 9, regular, ink);
  center(titles.slice(half).join("  /  "), 207, 9, regular, ink);
  page.drawLine({ start: { x: 66, y: 120 }, end: { x: 776, y: 120 }, thickness: 0.8, color: gold });
  page.drawText(safe(`Issued by IlluminatED | ${day(record.completed_at)}`), { x: 66, y: 99, size: 9, font: regular, color: ink });
  const verify = safe(`Verify: ${PUBLIC_WEB_URL.replace(/^https?:\/\//, "")}/verify/${pathwayCode(record.id)}`);
  page.drawText(verify, { x: 776 - regular.widthOfTextAtSize(verify, 8), y: 99, size: 8, font: regular, color: ink });
  center("Records completion of assessed IlluminatED study, projects and a workplace simulation. Not employment and not a regulated qualification.", 70, 8, regular, muted);
  center("Name shown is the account name; identity is not independently verified.", 55, 7.5, regular, muted);
  return pdf.save();
}
