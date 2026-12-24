import { design as civic } from "./civic";
import { drawShell, type MakeSign, type RoomDesign, RoomKit } from "./kit";
import { design as leisure } from "./leisure";
import { design as roles } from "./roles";
import { design as workplaces } from "./workplaces";

import type { WorldMap } from "@/game/core/world";

/** The design for a room, by what the place is. */
export function roomDesign(map: WorldMap): RoomDesign | null {
  return (map.id.startsWith("role-") ? roles(map) : map.id.startsWith("workplace-") || map.id.startsWith("office-") || map.id === "venture-hub" ? workplaces(map) : null) ?? civic(map) ?? leisure(map);
}

/** Draws a designed room, or returns null when the place has no design yet. */
export function buildRoom(map: WorldMap, sign?: MakeSign) {
  const design = roomDesign(map);
  if (!design) return null;
  const kit = new RoomKit(map, sign);
  drawShell(kit, design);
  design.furnish(kit, map);
  return { ...kit.finish(), kit };
}
