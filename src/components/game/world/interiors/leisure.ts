import type { RoomDesign } from "./kit";
import { RESTAURANTS } from "./restaurants";
import { SHOPS } from "./shops";

import type { WorldMap } from "@/game/core/world";

/** Shops, restaurants, hotels, garage, party, stations and the airport. Null leaves the older drawing in place. */
const DESIGNS: Record<string, (map: WorldMap) => RoomDesign> = { ...RESTAURANTS, ...SHOPS };
export function design(map: WorldMap): RoomDesign | null {
  return DESIGNS[map.id]?.(map) ?? null;
}
