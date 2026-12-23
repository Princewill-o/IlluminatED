import type { MetadataRoute } from "next";

import { employers } from "@/lib/illum-world/employers";
import { PATHWAYS } from "@/lib/illum-world/pathways";
import { ROLE_CONTRACTS } from "@/lib/illum-world/role-contracts";
import { PUBLIC_WEB_URL as SITE } from "@/lib/site";

/** Only the pages anyone can open. Everything else needs an account. */
const PUBLIC_PAGES = [
  "/",
  "/world",
  "/world/pilot",
  "/world/contracts",
  "/world/employers",
  ...employers().map(({ slug }) => `/world/employers/${slug}`),
  "/pathways",
  ...PATHWAYS.map(({ id }) => `/pathways/${id}`),
  "/verify",
  "/careers",
  "/next-steps",
  ...ROLE_CONTRACTS.map(({ id }) => `/world/contracts/${id}`),
  "/maths",
  "/maths/percentages",
  "/maths/ratio-proportion",
  "/maths/profit-financial-maths",
  "/science",
  "/science/cells-microscopy",
  "/science/particles-materials",
  "/science/electricity-circuits",
  "/science/inspection-evidence",
  "/english",
  "/english/reading-evidence",
  "/english/language-analysis",
  "/english/writing-audience",
  "/english/condition-report",
  "/curriculum",
  "/about",
  "/book",
  "/schools",
  "/employers",
  "/creators",
  "/pricing",
  "/investors",
  "/faq",
  "/accessibility",
  "/your-data",
  "/privacy",
  "/terms",
  "/cookies",
  "/contact",
  "/safeguarding",
  "/social/guidelines",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map((path) => ({
    url: `${SITE}${path === "/" ? "" : path}`,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.5,
  }));
}
