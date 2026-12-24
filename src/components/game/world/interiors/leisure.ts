import type { RoomDesign } from "./kit";

import type { WorldMap } from "@/game/core/world";

/** Shops, restaurants, hotels, home, garage, party, stations and the airport. Null leaves the older drawing in place. */
export function design(map: WorldMap): RoomDesign | null {
  void map;
  return null;
}
