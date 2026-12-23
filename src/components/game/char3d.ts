"use client";

import { buildPerson, type Character3D } from "./person";

import { look, type Avatar } from "@/game/core/cosmetics";
import { outfitColours } from "@/game/core/outfits";
import { residentLook } from "@/game/core/people-looks";

export type { Character3D } from "./person";
export const avatarColours = outfitColours;

/**
 * Players, portraits, residents and passengers are all built from the people kit: one rigged
 * body dressed in the avatar's clothes, hair and skin tone, merged into a single mesh.
 * `outfit: false` (distant residents) skips hats, held items and pets.
 * `scene: "world"` uses the city's copy of the shared material, which bends with the ground.
 */
export async function buildCharacter(
  avatar: Avatar, height = 1.15, workplaceLogo: string | null = null, options: { outfit?: boolean; scene?: "world" | "studio" } = {},
): Promise<Character3D> {
  return buildPerson(look(avatar), height, workplaceLogo, { accessories: options.outfit !== false, scene: options.scene });
}

/** Everyday residents: varied skin tones, hair and city clothes. No costumes, no uniforms unless on duty. */
export const npcLook = (i: number) => look(residentLook(i));
