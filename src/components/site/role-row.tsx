import Link from "next/link";

import { RoleLogo } from "@/components/world/role-logo";
import { hasLiveScenario } from "@/lib/illum-world/live";
import type { RoleContract } from "@/lib/illum-world/role-contracts";
import { certificateMinutes } from "@/lib/illum-world/timing";

/** One role in a list: logo, job, workplace and how long the certificate takes. */
export function RoleRow({ contract, showWorkplace = true, heading: Heading = "h3" }: { contract: RoleContract; showWorkplace?: boolean; heading?: "h2" | "h3" }) {
  const live = hasLiveScenario(contract.id);
  return (
    <Link href={`/world/contracts/${contract.id}`} className="site-row -mx-3 flex min-h-20 items-center gap-4 rounded-xl px-3 py-3">
      <RoleLogo roleId={contract.id} workplace={contract.workplace} size="sm" />
      <span className="min-w-0 flex-1">
        <Heading className="text-lg leading-snug font-bold !tracking-normal [font-family:var(--font-sans)]">{contract.title}</Heading>
        <span className="site-soft block text-sm">{showWorkplace ? `${contract.workplace}, ` : ""}{live ? "a live working day" : "three short shifts"}</span>
      </span>
      <span className="shrink-0 text-right text-sm tabular-nums">
        <span className="block font-bold">{certificateMinutes(contract)} min</span>
        {live && <LiveTag />}
      </span>
    </Link>
  );
}

export function LiveTag() {
  return <span className="mt-1 inline-block rounded-md bg-[#ffd23f] px-2 py-0.5 text-sm font-bold text-[#1d1a4a]">Live</span>;
}
