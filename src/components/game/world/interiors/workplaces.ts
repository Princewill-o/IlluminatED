import type { RoomDesign } from "./kit";

import type { WorldMap } from "@/game/core/world";

/** Company offices (workplace-*), office-* and the Venture Yard. Null leaves the older drawing in place. */
export function design(map: WorldMap): RoomDesign | null {
  void map;
  return null;
}
