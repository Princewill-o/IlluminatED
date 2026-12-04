import "server-only";

import { DISTRICTS, districtContracts } from "@/lib/illum-world/districts";
import { roleContract } from "@/lib/illum-world/role-contracts";

export type SimulationOption = { slug: string; title: string; workplace: string };
export type SimulationGroup = { district: string; options: SimulationOption[] };

/** Simulations teachers can assign, grouped by district. Built on the server so the class form stays small. */
export function simulationGroups(): SimulationGroup[] {
  return DISTRICTS.map(d => ({
    district: d.name,
    options: districtContracts(d)
      .map(c => ({ slug: c.id, title: c.title, workplace: c.workplace }))
      // In-depth company simulations first, then introductory role scenarios.
      .sort((a, b) => Number(a.slug.startsWith("career-")) - Number(b.slug.startsWith("career-")) || a.title.localeCompare(b.title)),
  })).filter(g => g.options.length);
}

export function simulationTitle(slug: string) {
  const c = roleContract(slug);
  return c ? `${c.title} · ${c.workplace}` : null;
}
