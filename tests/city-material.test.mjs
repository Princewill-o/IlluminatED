import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";

import * as THREE from "three";
import ts from "typescript";

const city = {};
vm.runInNewContext(
  ts.transpileModule(fs.readFileSync("src/components/game/world/city-material.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText,
  { exports: city, require: () => THREE },
);

const compiled = () => {
  const { uniforms, vertexShader, fragmentShader } = THREE.ShaderLib.lambert;
  const shader = { uniforms: { ...uniforms }, vertexShader, fragmentShader };
  city.citySurfaceShader(shader);
  return shader;
};

test("every edit to three's own shader lands, so windows, lamps and the see-through view all work", () => {
  const { vertexShader, fragmentShader } = compiled();
  assert.match(vertexShader, /vCityPoint = \( modelMatrix/);
  assert.match(vertexShader, /vCityView = -mvPosition/);
  assert.match(vertexShader, /vSurface = color\.a/);
  assert.match(fragmentShader, /uSightline\.w > 0\.001/);
  assert.match(fragmentShader, /totalEmissiveRadiance \+= warm/);
});

test("nightfall reaches every city surface through one shared value", () => {
  const a = compiled(), b = compiled();
  city.CITY_LIGHT.night.value = 0.6;
  assert.equal(a.uniforms.uCityNight.value, 0.6);
  assert.equal(b.uniforms.uCityNight, a.uniforms.uCityNight);
  city.CITY_LIGHT.night.value = 0;
});

test("the see-through window follows the player and closes when asked", () => {
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(3, 0, 10);
  camera.updateMatrixWorld();
  city.aimSightline(camera, 3, 0, 2, 1);
  assert.deepEqual(city.CITY_LIGHT.sightline.value.toArray().map(Math.round), [0, 0, 8, 1]);
  assert.deepEqual(city.CITY_LIGHT.stand.value.toArray(), [3, 2]);
  city.aimSightline(camera, 3, 0, 2, 0);
  assert.equal(city.CITY_LIGHT.sightline.value.w, 0);
});
