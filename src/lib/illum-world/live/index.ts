import { scenarioMinutes } from "./marking";
import { cybersecurityAnalyst } from "./scenarios/cybersecurity-analyst";
import { dataAnalyst } from "./scenarios/data-analyst";
import { nurse } from "./scenarios/nurse";
import { softwareEngineer } from "./scenarios/software-engineer";
import type { LiveScenario } from "./types";

/** Roles with a live workplace simulation. Others still use the shift-and-check course. */
export const LIVE_SCENARIOS: LiveScenario[] = [softwareEngineer, dataAnalyst, cybersecurityAnalyst, nurse];

const byRole = new Map(LIVE_SCENARIOS.map(s => [s.role, s]));
export const liveScenario = (role: string) => byRole.get(role) ?? null;
export const hasLiveScenario = (role: string) => byRole.has(role);
export const liveHref = (role: string) => `/world/contracts/${role}/live`;
export { scenarioMinutes };
