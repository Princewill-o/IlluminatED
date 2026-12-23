import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { projectData } from "../scripts/lib/project-data.mjs";

const { CHARACTER_STYLES, stylesForCharacter, applyCharacterStyle } = projectData("src/game/core/character-styles.ts");
const { ADVENTURERS } = projectData("src/game/core/adventurers.ts");
const { DEFAULT_AVATAR, cosmeticById, isFree, sanitiseAvatar } = projectData("src/game/core/cosmetics.ts");
const { BLOCKY_OUTFITS } = projectData("src/game/core/blocky-outfits.ts");

test("outfit presets use actual free garments and accessories without unlock bypasses", () => {
  assert.ok(CHARACTER_STYLES.length >= 20);
  assert.equal(new Set(CHARACTER_STYLES.map(style => style.id)).size, CHARACTER_STYLES.length);
  assert.deepEqual([...new Set(CHARACTER_STYLES.map(style => style.collection))].sort(), ["Everyday", "School & college", "Weather & sport", "Weekend", "Work"]);
  for (const style of CHARACTER_STYLES) {
    assert.ok(style.name && style.description, style.id);
    for (const [slot, id] of Object.entries(style.wear)) {
      const item = cosmeticById(id);
      assert.equal(item?.slot, slot, `${style.id}: ${slot}`);
      assert.ok(isFree(item), `${style.id}: ${id} is free without an unlock`);
    }
  }
});

test("every character can try every outfit preset", () => {
  for (const character of ADVENTURERS) assert.equal(stylesForCharacter(character.id).length, CHARACTER_STYLES.length);
});

test("trying a look preserves character, face, skin, hair and companion, keeps the saved object unchanged, and is valid for saving", () => {
  const identity = ["head", "body", "skin", "eyes", "brows", "mouth", "extras", "hair", "hairColor", "pet"];
  for (const character of ADVENTURERS) {
    const avatar = { ...DEFAULT_AVATAR, head: character.id, skin: "skin-8", hairColor: "haircol-ginger" };
    const before = JSON.stringify(avatar);
    for (const style of CHARACTER_STYLES) {
      const result = applyCharacterStyle(avatar, style.id);
      for (const key of identity) assert.equal(result[key], avatar[key], `${character.id}: ${style.id}: ${key}`);
      assert.equal(JSON.stringify(sanitiseAvatar(result, new Set())), JSON.stringify(result));
      assert.equal(JSON.stringify(avatar), before);
    }
  }
  assert.equal(JSON.stringify(applyCharacterStyle(DEFAULT_AVATAR, "missing-style")), JSON.stringify(DEFAULT_AVATAR));
});
