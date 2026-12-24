import { court } from "./civic-court";
import { hospital } from "./civic-health";
import { lobby } from "./civic-lobby";
import { police } from "./civic-police";
import { prison } from "./civic-prison";
import { university } from "./civic-university";
import type { RoomDesign } from "./kit";

import type { WorldMap } from "@/game/core/world";

const DESIGNS: Record<string, (map: WorldMap) => RoomDesign> = { hospital, court, "police-station": police, prison, "study-lobby": lobby };

/** Hospital, court, police station, prison, universities and the study lobby. Null leaves the older drawing in place. */
export function design(map: WorldMap): RoomDesign | null {
  return map.id.startsWith("university-") ? university(map) : DESIGNS[map.id]?.(map) ?? null;
}
