import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import * as THREE from "three";
import { projectData } from "../scripts/lib/project-data.mjs";
const visual = projectData("src/game/core/visual-quality.ts");

test("sustained thirty-five FPS can lower pixel work beyond native size on slower devices", () => {
  const adapt = visual.adaptivePixelRatio(1.5);
  let ratio = adapt(0);
  for (let time = 1000 / 35; time < 5000; time += 1000 / 35) ratio = adapt(time);
  assert.ok(ratio < 1.5, "35 FPS must reduce supersampling");
  for (let time = 5000; time < 30000; time += 1000 / 35) ratio = adapt(time);
  assert.equal(ratio, 0.85, "slow devices must have a bounded fallback instead of getting stuck at native resolution");
  const steady = visual.adaptivePixelRatio(1);
  for (let frame = 0; frame < 600; frame++) assert.equal(steady(frame * 1000 / 60), 1);
});

test("sustained slow rendering lowers resolution, stable frames recover it, suspension cannot distort it", () => {
  const adapt = visual.adaptivePixelRatio(1.5);
  let ratio = adapt(0);
  for (let time = 50; time <= 6000; time += 50) ratio = adapt(time);
  assert.ok(ratio < 1.5, "slow frames must reduce pixel work");
  assert.ok(ratio >= 0.85);
  const before = ratio;
  adapt(60000, false);
  assert.equal(adapt(60016), before, "suspension is not a slow frame");
  for (let time = 60032; time < 90000; time += 16) ratio = adapt(time);
  assert.ok(ratio > before, "sustained headroom can recover detail");
  assert.ok(ratio <= 1.5);
  assert.ok(Number.isFinite(adapt(NaN)));
});

test("a slow device can recover native detail after sustained headroom without rapid quality cycling", () => {
  const adapt = visual.adaptivePixelRatio(1);
  for (let now = 0; now <= 10000; now += 50) adapt(now);
  assert.equal(adapt(10000), .85);
  for (let now = 10000 + 1000 / 60; now < 20000; now += 1000 / 60) {
    assert.equal(adapt(now), .85, "brief headroom must not immediately undo the fallback");
  }
  let ratio;
  for (let now = 20000; now < 100000; now += 1000 / 60) ratio = adapt(now);
  assert.equal(ratio, 1, "the fallback must not leave recovered hardware permanently soft");
});

test("loading and shader warmup cannot permanently reduce a sharp scene", () => {
  const adapt=visual.adaptivePixelRatio(1.5);
  for(let now=0;now<=10000;now+=50)assert.equal(adapt(now,true,false),1.5);
  for(let now=10050;now<10950;now+=50)assert.equal(adapt(now,true,true),1.5);
  for(let now=10960;now<20000;now+=1000/60)assert.equal(adapt(now,true,true),1.5);
});

test("default and touch profiles avoid redundant MSAA and unbounded high-DPI work while retaining lighting", () => {
  for (const touch of [false, true]) {
    const profile = visual.visualProfile(4, touch);
    assert.ok(profile.pixelRatio <= 2);
    assert.ok(profile.shadowSize <= 2048);
    assert.ok(profile.samples <= 4);
    assert.equal(profile.adaptiveResolution, true);
    assert.equal(profile.environment, true);
    assert.equal(profile.bloom, true);
  }
});

test("curved-world scenery culling removes distant groups without dropping large near-edge buildings", () => {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(
      fs.readFileSync("src/components/game/world/scenery-culling.ts", "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
        },
      },
    ).outputText,
    { exports, require: () => THREE },
  );
  const cull = exports.sceneryCulling();
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.5, 80);
  camera.position.set(30, 10, 42);
  camera.lookAt(30, 0.6, 30);
  camera.updateMatrixWorld(true);
  const near = new THREE.Group(),
    far = new THREE.Group(),
    wide = new THREE.Group();
  near.add(new THREE.Mesh(new THREE.BoxGeometry(3, 8, 3)));
  near.position.set(30, 4, 29);
  far.add(new THREE.Mesh(new THREE.BoxGeometry(3, 8, 3)));
  far.position.set(200, 4, 180);
  wide.add(new THREE.Mesh(new THREE.BoxGeometry(80, 8, 6)));
  wide.position.set(60, 4, 28);
  for (const group of [near, far, wide]) cull.register(group);
  cull.update(camera, { x: 30, z: 30 }, false);
  assert.equal(near.visible, true);
  assert.equal(far.visible, false);
  assert.equal(wide.visible, true);
  cull.update(camera, { x: 30, z: 30 }, true);
  assert.equal(far.visible, true);
  cull.dispose();
});

test("scenery below the brow of the curved world is not drawn", () => {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(
    fs.readFileSync("src/components/game/world/scenery-culling.ts", "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
  ).outputText, { exports, require: () => THREE });
  const camera = new THREE.PerspectiveCamera(35, 1.6, 0.5, 80);
  camera.position.set(0, 6.5, 11.8); camera.lookAt(0, 1.3, -4.2); camera.updateMatrixWorld(true);
  const cull = exports.sceneryCulling();
  const block = (z, h) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(8, h, 4)); m.position.set(0, h / 2, z); g.add(m); cull.register(g); return g; };
  const street = block(-12, 6), kerb = block(-48, 1), tower = block(-34, 14);
  cull.update(camera, { x: 0, z: 0 });
  assert.equal(street.visible, true);
  assert.equal(kerb.visible, false, "a low wall 48 tiles off is over the brow");
  assert.equal(tower.visible, true, "a tower still rises above it");
  // The sun looks from elsewhere: its shadow pass sees everything, and leaves no trace.
  const restore = cull.reveal();
  assert.equal(kerb.visible, true); restore(); assert.equal(kerb.visible, false);
  cull.dispose();
});

test("a reusable curved view follows moving bounds and accounts for shader-bent height", () => {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(
    fs.readFileSync("src/components/game/world/scenery-culling.ts", "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
  ).outputText, { exports, require: () => THREE });
  const view = exports.curvedView();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 1000);
  camera.position.set(0,0,20);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
  view.update(camera);
  const bounds = new THREE.Box3(new THREE.Vector3(-.5,-.5,-.5),new THREE.Vector3(.5,.5,.5));
  const focus = {x:0,z:0};
  assert.equal(view.intersects(bounds,focus),true);
  bounds.translate(new THREE.Vector3(80,0,0));
  assert.equal(view.intersects(bounds,focus),false,'moving out of view uses the current bounds');
  bounds.translate(new THREE.Vector3(-80,0,0));
  assert.equal(view.intersects(bounds,focus),true,'moving back in does not retain stale culling');
  bounds.set(new THREE.Vector3(-.5,24,-50.5),new THREE.Vector3(.5,26,-49.5));
  const original = bounds.clone();
  const plainView = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  assert.equal(plainView.intersectsBox(bounds),false,'unbent geometry would miss the camera');
  assert.equal(view.intersects(bounds,focus),true,'the shader bends this box down into view');
  assert.ok(bounds.equals(original),'culling never mutates shared caller bounds');
});
