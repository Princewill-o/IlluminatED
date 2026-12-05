import { liveScenario, scenarioMinutes } from "./live";
import { contractMinutes, type RoleContract } from "./role-contracts";

/** Estimated time for the shift-based course's practical task (work queue and handover). */
const PRACTICAL_MINUTES = 10;

/** Honest estimate of the time from starting to earning the certificate. */
export function certificateMinutes(course: RoleContract) {
  const live = liveScenario(course.id);
  return live ? scenarioMinutes(live) : contractMinutes(course) + PRACTICAL_MINUTES;
}

/** Short description of how the simulation runs. */
export function simulationFormat(course: RoleContract) {
  const live = liveScenario(course.id);
  return live ? `Live simulation · ${live.stages.length} stages of a working day` : "Three shifts + practical task";
}
