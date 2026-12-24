import { hospital } from "./civic-health";
import type { RoomDesign } from "./kit";

import type { WorldMap } from "@/game/core/world";

const DESIGNS: Record<string, (map: WorldMap) => RoomDesign> = { hospital };

/** Hospital, court, police station, prison, universities and the study lobby. Null leaves the older drawing in place. */
export function design(map: WorldMap): RoomDesign | null {
  return DESIGNS[map.id]?.(map) ?? null;
}
