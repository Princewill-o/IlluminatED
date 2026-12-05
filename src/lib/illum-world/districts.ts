import { ROLE_CONTRACTS, type RoleContract } from "./role-contracts";
import { TRAINING_SECTORS } from "./sector-contracts";

/**
 * IllumWorld industry districts. Each district groups existing sector studios
 * (see sector-profiles.json) so career discovery, the homepage and the
 * simulation list share one map of the world.
 */
export type District = {
  id: string;
  name: string;
  blurb: string;
  sectors: string[];
  /** Hand-written role contracts (not sector studios) that belong here. */
  contracts?: string[];
  colour: string;
};

export const DISTRICTS: District[] = [
  { id: "technology", name: "Technology District", blurb: "Software, data, cybersecurity and IT support", sectors: ["software", "it-telecoms", "data-cyber"], contracts: ["data-analyst", "business-analyst", "cybersecurity-analyst", "aws-solutions-architect", "ai-engineer", "software-engineer", "ibm-cybersecurity-analyst", "walmart-software-engineer", "accenture-data-analyst", "deloitte-data-analyst", "tata-data-analyst"], colour: "#6d5ce7" },
  { id: "finance", name: "Finance District", blurb: "Banking, accounting and financial analysis", sectors: ["finance"], contracts: ["quantitative-researcher", "risk-analyst"], colour: "#0f7b5f" },
  { id: "healthcare", name: "Healthcare District", blurb: "Medicine, nursing, pharmacy and care", sectors: ["healthcare", "social-care"], colour: "#c2416b" },
  { id: "legal", name: "Legal District", blurb: "Law, legal research and case preparation", sectors: ["legal"], colour: "#7a4a1f" },
  { id: "engineering", name: "Engineering District", blurb: "Engineering, manufacturing and energy", sectors: ["engineering", "manufacturing", "energy"], colour: "#2864c4" },
  { id: "creative", name: "Creative District", blurb: "Media, design, film and the arts", sectors: ["media", "creative-arts"], colour: "#d2671d" },
  { id: "public-services", name: "Public Services District", blurb: "Government, education and emergency services", sectors: ["public-services", "emergency", "education"], colour: "#365f8c" },
  { id: "retail", name: "Retail District", blurb: "Customer service, stores and e-commerce", sectors: ["retail"], colour: "#b3367f" },
  { id: "construction", name: "Construction District", blurb: "Building, site management and surveying", sectors: ["construction"], colour: "#a0611a" },
  { id: "science", name: "Science District", blurb: "Laboratories, environment and agriculture", sectors: ["life-sciences", "environment", "agriculture"], colour: "#087f72" },
  { id: "hospitality", name: "Hospitality District", blurb: "Hotels, food, events and sport", sectors: ["hospitality", "food", "sport"], colour: "#c0392b" },
  { id: "transport", name: "Transport District", blurb: "Logistics, rail, road, sea and air", sectors: ["logistics", "road-transport", "rail", "maritime", "aviation"], colour: "#4a5568" },
];

const SECTOR_IDS = new Set(TRAINING_SECTORS.map(s => s.id));

export const districtById = (id: string) => DISTRICTS.find(d => d.id === id) ?? null;

export function districtContracts(district: District): RoleContract[] {
  const studios = new Set(district.sectors.filter(s => SECTOR_IDS.has(s)).map(s => `training-${s}`));
  const extra = new Set(district.contracts ?? []);
  return ROLE_CONTRACTS.filter(c => studios.has(c.workplaceId) || extra.has(c.id));
}

export function districtRoles(district: District): string[] {
  return TRAINING_SECTORS.filter(s => district.sectors.includes(s.id)).flatMap(s => s.titles);
}
