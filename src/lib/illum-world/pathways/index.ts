import { cybersecurityPathway } from "./content/cybersecurity-analyst";
import { dataAnalystPathway } from "./content/data-analyst";
import { nursingFoundationsPathway } from "./content/nursing-foundations";
import { softwareEngineerPathway } from "./content/software-engineer";
import { pathwayHours } from "./marking";
import type { Pathway } from "./types";

/** Career pathways ("big course jobs"), in display order. */
export const PATHWAYS: Pathway[] = [dataAnalystPathway, cybersecurityPathway, softwareEngineerPathway, nursingFoundationsPathway];

const byId = new Map(PATHWAYS.map(p => [p.id, p]));
export const pathwayById = (id: string) => byId.get(id) ?? null;
export const pathwayForRole = (role: string) => PATHWAYS.find(p => p.role === role) ?? null;
export const pathwayHref = (id: string) => `/pathways/${id}`;
export { pathwayHours };
