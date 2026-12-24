import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";

import * as THREE from "three";
import ts from "typescript";

import { projectData } from "../scripts/lib/project-data.mjs";

const { COSMETICS } = projectData("src/game/core/cosmetics.ts");
const exports = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync("src/components/game/accessories3d.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { exports, require: () => THREE });

test("everything you can carry and every pet has a model of a sensible size", () => {
  for (const [slot, build] of [["held", exports.held3d], ["pet", exports.pet3d]]) for (const item of COSMETICS.filter((c) => c.slot === slot)) {
    const model = build(item.id);
    if (item.id.endsWith("-none")) { assert.equal(model, null); continue; }
    assert.ok(model, item.id);
    const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    assert.ok(size.length() > 0.1 && size.length() < 3, `${item.id}: ${size.length().toFixed(2)}`);
  }
});
