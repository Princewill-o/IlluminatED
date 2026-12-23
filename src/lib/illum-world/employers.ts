import { roleDistrict } from "./logos";
import { PATHWAYS } from "./pathways";
import { ROLE_CONTRACTS, type RoleContract } from "./role-contracts";
import { certificateMinutes } from "./timing";

import { hasLiveScenario } from "@/lib/illum-world/live";

/** Short, factual descriptions and official websites for organisations named in IllumWorld simulations. */
const INFO: Record<string, { about: string; website: string; sector: string }> = {
  Accenture: { about: "Global professional services company working in consulting, technology and operations.", website: "https://www.accenture.com", sector: "Consulting and technology" },
  Adobe: { about: "Software company behind creative and document tools such as Photoshop, Illustrator and Acrobat.", website: "https://www.adobe.com", sector: "Creative software" },
  "Amazon Web Services": { about: "Amazon’s cloud computing business, providing computing, storage and data services to organisations worldwide.", website: "https://aws.amazon.com", sector: "Cloud computing" },
  AstraZeneca: { about: "Global biopharmaceutical company, headquartered in Cambridge, that researches and makes medicines.", website: "https://www.astrazeneca.com", sector: "Life sciences" },
  Arup: { about: "Engineering and design firm working on buildings, infrastructure and sustainability projects around the world.", website: "https://www.arup.com", sector: "Engineering and environment" },
  "Balfour Beatty": { about: "UK infrastructure group that builds and maintains roads, railways, buildings and energy projects.", website: "https://www.balfourbeatty.com", sector: "Construction" },
  BBC: { about: "The UK’s public service broadcaster, making television, radio, news and online content.", website: "https://www.bbc.co.uk", sector: "Media" },
  "British Airways": { about: "The UK’s flag-carrier airline, based at London Heathrow.", website: "https://www.britishairways.com", sector: "Aviation" },
  "BT Group": { about: "UK telecoms company providing broadband, mobile (EE) and network services.", website: "https://www.bt.com", sector: "IT and telecoms" },
  Bupa: { about: "International healthcare company providing health insurance, care homes, dental and clinical services.", website: "https://www.bupa.co.uk", sector: "Health and social care" },
  "Clifford Chance": { about: "International law firm headquartered in London.", website: "https://www.cliffordchance.com", sector: "Law" },
  Cognizant: { about: "Global IT services and consulting company.", website: "https://www.cognizant.com", sector: "IT services" },
  Decathlon: { about: "Sports retailer that designs and sells equipment and clothing for many sports.", website: "https://www.decathlon.co.uk", sector: "Sport and retail" },
  Deloitte: { about: "Professional services network working in audit, consulting, tax and advisory.", website: "https://www.deloitte.com", sector: "Professional services" },
  DHL: { about: "International logistics company moving parcels, freight and supply chains.", website: "https://www.dhl.com", sector: "Logistics" },
  GitHub: { about: "Platform where developers store, review and collaborate on code, owned by Microsoft.", website: "https://github.com", sector: "Software" },
  "Goldman Sachs": { about: "Global investment bank and financial services company.", website: "https://www.goldmansachs.com", sector: "Finance" },
  Hilton: { about: "Global hospitality company running hotels and resorts.", website: "https://www.hilton.com", sector: "Hospitality" },
  HSBC: { about: "One of the world’s largest banking and financial services organisations, headquartered in London.", website: "https://www.hsbc.com", sector: "Banking" },
  IBM: { about: "Technology company working in hybrid cloud, AI, consulting and cybersecurity.", website: "https://www.ibm.com", sector: "Technology" },
  "John Deere": { about: "Manufacturer of agricultural, construction and forestry machinery.", website: "https://www.deere.com", sector: "Agriculture" },
  "JPMorgan Chase": { about: "Global bank working in investment banking, commercial banking and asset management.", website: "https://www.jpmorganchase.com", sector: "Finance" },
  "London Fire Brigade": { about: "London’s fire and rescue service, responding to fires, floods and other emergencies.", website: "https://www.london-fire.gov.uk", sector: "Emergency services" },
  Maersk: { about: "Shipping and logistics company moving goods by sea, land and air.", website: "https://www.maersk.com", sector: "Maritime" },
  Microsoft: { about: "Technology company behind Windows, Microsoft 365, Azure and Xbox.", website: "https://www.microsoft.com", sector: "Technology" },
  "National Grid": { about: "Energy company that runs electricity and gas networks in the UK and the US.", website: "https://www.nationalgrid.com", sector: "Energy" },
  "Network Rail": { about: "Owns and runs Britain’s railway infrastructure: track, signals, bridges and major stations.", website: "https://www.networkrail.co.uk", sector: "Rail" },
  NHS: { about: "The UK’s publicly funded health service and one of the largest employers in the country.", website: "https://www.healthcareers.nhs.uk", sector: "Healthcare" },
  Pearson: { about: "Education company providing qualifications, assessments and learning resources, including BTECs.", website: "https://www.pearson.com", sector: "Education" },
  "Rolls-Royce": { about: "Engineering company making power systems for aircraft, ships and energy.", website: "https://www.rolls-royce.com", sector: "Engineering" },
  Siemens: { about: "Technology company working in industry automation, infrastructure, transport and healthcare.", website: "https://www.siemens.com", sector: "Manufacturing" },
  "Tata Group": { about: "Indian multinational group whose companies include Tata Consultancy Services, Tata Steel and Jaguar Land Rover.", website: "https://www.tata.com", sector: "Technology and industry" },
  Tesco: { about: "The UK’s largest supermarket retailer.", website: "https://www.tescoplc.com", sector: "Retail" },
  "Transport for London": { about: "Runs London’s transport network, including the Tube, buses and roads.", website: "https://tfl.gov.uk", sector: "Transport" },
  "UK Civil Service": { about: "Works for the government to deliver public services and support ministers across departments.", website: "https://www.civil-service-careers.gov.uk", sector: "Public services" },
  Unilever: { about: "Consumer goods company making food, home and personal-care brands.", website: "https://www.unilever.com", sector: "Food and consumer goods" },
  Walmart: { about: "US retailer running stores and e-commerce, with large technology teams.", website: "https://corporate.walmart.com", sector: "Retail and technology" },
};

export const employerSlug = (name: string) => name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export type Employer = {
  slug: string;
  name: string;
  about: string | null;
  website: string | null;
  sector: string | null;
  roles: RoleContract[];
  liveRoles: RoleContract[];
  districts: string[];
  skills: string[];
  pathways: typeof PATHWAYS;
  minutes: number;
};

let cache: Employer[] | null = null;

/** Every organisation named in IllumWorld simulations, with its roles, ordered by how many roles it has. */
export function employers(): Employer[] {
  if (cache) return cache;
  const groups = new Map<string, RoleContract[]>();
  for (const c of ROLE_CONTRACTS) groups.set(c.workplace, [...(groups.get(c.workplace) ?? []), c]);
  cache = [...groups].map(([name, roles]) => {
    const info = INFO[name] ?? null;
    const counts = new Map<string, number>();
    for (const r of roles) for (const s of r.skills) counts.set(s, (counts.get(s) ?? 0) + 1);
    const ids = new Set(roles.map(r => r.id));
    return {
      slug: employerSlug(name),
      name,
      about: info?.about ?? null,
      website: info?.website ?? null,
      sector: info?.sector ?? null,
      roles,
      liveRoles: roles.filter(r => hasLiveScenario(r.id)),
      districts: [...new Set(roles.map(r => roleDistrict(r.id)?.name.replace(" District", "")).filter((d): d is string => Boolean(d)))],
      skills: [...counts].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([s]) => s),
      pathways: PATHWAYS.filter(p => ids.has(p.role)),
      minutes: roles.reduce((n, r) => n + certificateMinutes(r), 0),
    };
  }).sort((a, b) => b.liveRoles.length - a.liveRoles.length || b.roles.length - a.roles.length || a.name.localeCompare(b.name));
  return cache;
}

export const employerBySlug = (slug: string) => employers().find(e => e.slug === slug) ?? null;
export const EMPLOYERS_WITHOUT_INFO = () => employers().filter(e => !e.about).map(e => e.name);
