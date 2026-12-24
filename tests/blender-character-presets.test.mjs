import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {projectData} from '../scripts/lib/project-data.mjs';
const manifest=JSON.parse(fs.readFileSync('src/game/core/character-presets.json','utf8'));
test('presets are selectable and save through the normal free-character ownership path',()=>{
  const {ADVENTURERS}=projectData('src/game/core/adventurers.ts');
  const {sanitiseAvatar}=projectData('src/game/core/cosmetics.ts');
  assert.equal(ADVENTURERS.length,116);
  for(const preset of manifest.presets){const avatar=sanitiseAvatar({head:preset.id,top:preset.outfit,hat:'hat-crown'},new Set());assert.equal(avatar.head,preset.id);assert.equal(avatar.top,preset.outfit);assert.equal(avatar.hat,'hat-none');}
});
