import { DISTRICTS, districtContracts, type District } from "./districts";
import { ROLE_CONTRACTS } from "./role-contracts";

/**
 * Logos for the organisations named in IllumWorld simulations. Files live in
 * public/brand-marks/companies (sources in public/brand-marks/SOURCES.json).
 * Organisations without a file show their district's role icon instead.
 */
const LOGO_FILES: Record<string, string> = {
  Accenture: "accenture",
  Adobe: "adobe",
  "Amazon Web Services": "aws",
  Barclays: "barclays",
  "British Airways": "britishairways",
  "BT Group": "bt",
  DHL: "dhl",
  GitHub: "github",
  "Goldman Sachs": "goldmansachs",
  Google: "google",
  HSBC: "hsbc",
  Hilton: "hilton",
  IBM: "ibm",
  "John Deere": "johndeere",
  Microsoft: "microsoft",
  "National Grid": "nationalgrid",
  Netflix: "netflix",
  NHS: "nhs",
  Nike: "nike",
  Pearson: "pearson",
  "Rolls-Royce": "rollsroyce",
  Siemens: "siemens",
  "Tata Group": "tata",
  Tesco: "tesco",
  Tesla: "tesla",
  "Transport for London": "transportforlondon",
  Unilever: "unilever",
};

export const companyLogo = (name: string) => (LOGO_FILES[name] ? `/brand-marks/companies/${LOGO_FILES[name]}.svg` : null);

export const LOGO_COMPANIES = Object.keys(LOGO_FILES);

let roleDistricts: Map<string, District> | null = null;

/** The district a role belongs to, used for its fallback icon and colour. */
export function roleDistrict(roleId: string): District | null {
  if (!roleDistricts) {
    roleDistricts = new Map();
    for (const d of DISTRICTS) for (const c of districtContracts(d)) if (!roleDistricts.has(c.id)) roleDistricts.set(c.id, d);
  }
  return roleDistricts.get(roleId) ?? null;
}

export function roleWorkplace(roleId: string) {
  return ROLE_CONTRACTS.find(c => c.id === roleId)?.workplace ?? null;
}
