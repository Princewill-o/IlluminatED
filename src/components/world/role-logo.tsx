import {
  BriefcaseBusiness,
  Building2,
  Cog,
  FlaskConical,
  HardHat,
  Landmark,
  Laptop,
  type LucideIcon,
  Palette,
  Scale,
  ShoppingBag,
  Stethoscope,
  TrainFront,
  UtensilsCrossed,
} from "lucide-react";

import { companyLogo, roleDistrict, roleWorkplace } from "@/lib/illum-world/logos";
import { cn } from "@/lib/utils";

const DISTRICT_ICONS: Record<string, LucideIcon> = {
  technology: Laptop,
  finance: Landmark,
  healthcare: Stethoscope,
  legal: Scale,
  engineering: Cog,
  creative: Palette,
  "public-services": Building2,
  retail: ShoppingBag,
  construction: HardHat,
  science: FlaskConical,
  hospitality: UtensilsCrossed,
  transport: TrainFront,
};

const SIZES = { sm: "size-10 rounded-xl p-1.5", md: "size-14 rounded-2xl p-2", lg: "size-20 rounded-3xl p-3" };
const ICONS = { sm: "size-5", md: "size-7", lg: "size-10" };

/** The employer's logo for a role, or an icon for the kind of job when there's no logo. */
export function RoleLogo({ roleId, workplace, size = "md", className }: { roleId: string; workplace?: string; size?: keyof typeof SIZES; className?: string }) {
  const name = workplace ?? roleWorkplace(roleId) ?? "";
  const logo = companyLogo(name);
  const box = cn("grid shrink-0 place-items-center border-2 border-[#1d1a4a]/15 bg-white", SIZES[size], className);
  if (logo) {
    return (
      <span className={box}>
        {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
        <img src={logo} alt={`${name} logo`} className="max-h-full max-w-full object-contain" loading="lazy" />
      </span>
    );
  }
  const district = roleDistrict(roleId);
  const Icon = (district && DISTRICT_ICONS[district.id]) || BriefcaseBusiness;
  return (
    <span className={cn(box, "border-transparent")} style={{ backgroundColor: `color-mix(in srgb, ${district?.colour ?? "#5141b5"} 14%, white)`, color: district?.colour ?? "#5141b5" }} aria-hidden>
      <Icon className={ICONS[size]} />
    </span>
  );
}

/** The icon for a kind of job, drawn in the surrounding text colour. */
export function DistrictIcon({ districtId, className = "size-5" }: { districtId: string; className?: string }) {
  const Icon = DISTRICT_ICONS[districtId] ?? BriefcaseBusiness;
  return <Icon className={className} aria-hidden />;
}
