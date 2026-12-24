import type { RoomDesign } from "./kit";

import type { WorldMap } from "@/game/core/world";

/** Hospital, court, police station, prison, universities and the study lobby. Null leaves the older drawing in place. */
export function design(map: WorldMap): RoomDesign | null {
  void map;
  return null;
}
