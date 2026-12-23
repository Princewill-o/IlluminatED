/**
 * Slims the CC0 city kits in public/world3d so the open world can draw a whole block in one call.
 *
 * Most kits paint every triangle from one square of a palette texture. This bakes that colour onto
 * the vertices, drops the texture, the normals (the city is flat shaded) and the triangles nobody
 * can see (undersides), simplifies very dense models and quantises what's left. Real textures,
 * alpha cards and glass are kept as they are.
 *
 * The vertex alpha says how a surface behaves at night (see city-material.ts):
 *   1.00 plain · 0.75 leaves (sway in the breeze) · 0.50 window (some light up) · 0.25 lamp glass
 *
 * One-off tool; its libraries are not project dependencies:
 *   npm i --prefix /tmp/gltf @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions sharp meshoptimizer
 *   GLTF_TOOLS=/tmp/gltf node scripts/world/optimise-city-models.mjs [folder ...]
 * Already-baked files (material "city-flat") are skipped, so it is safe to run again.
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const tools = createRequire(path.join(process.env.GLTF_TOOLS ?? process.cwd(), "package.json"));
const use = (name) => import(pathToFileURL(tools.resolve(name)).href);
const { NodeIO, Document } = await use("@gltf-transform/core");
const { ALL_EXTENSIONS, KHRMeshQuantization } = await use("@gltf-transform/extensions");
const { mergeDocuments, prune, dedup, unpartition } = await use("@gltf-transform/functions");
const { MeshoptSimplifier } = await use("meshoptimizer");
const sharp = tools("sharp");
await MeshoptSimplifier.ready;

const ROOT = path.resolve("public/world3d");
/** folder → most triangles a model may keep. */
const FOLDERS = {
  "lowpoly-city": 2600, "selected-city": 2600, commercial: 2200, "free-city": 700, london: 2600,
  universities: 3600, "crayon-city/models/textured": 1300, suburban: 400, roads: 400, terrain: 800,
  nature: 300, downtown: 6000,
};
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const srgb = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const hsl = (r, g, b) => {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return [0, 0, l];
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
};

async function sampler(texture, info) {
  const { data, info: size } = await sharp(Buffer.from(texture.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const move = info?.getExtension?.("KHR_texture_transform");
  const off = move?.getOffset() ?? [0, 0], scale = move?.getScale() ?? [1, 1];
  return (u, v) => {
    const wrap = (n) => ((n % 1) + 1) % 1;
    const x = Math.min(size.width - 1, Math.floor(wrap(u * scale[0] + off[0]) * size.width));
    const y = Math.min(size.height - 1, Math.floor(wrap(v * scale[1] + off[1]) * size.height));
    const i = (y * size.width + x) * 4;
    return [data[i] / 255, data[i + 1] / 255, data[i + 2] / 255, data[i + 3] / 255];
  };
}

async function optimise(file, budget) {
  const doc = await io.read(file);
  const root = doc.getRoot();
  if (root.listMaterials().some((m) => m.getName() === "city-flat") || root.listSkins().length || root.listAnimations().length) return null;
  const scene = root.getDefaultScene() ?? root.listScenes()[0];
  const flat = { pos: [], col: [] }; // triangle soup
  const kept = [];
  const nodes = [];
  scene.traverse((n) => nodes.push(n));
  const bounds = { min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] };
  const parts = [];
  for (const node of nodes) {
    let hidden = false;
    for (let n = node; n && n.getName; n = n.getParentNode?.()) if (n.getName() === "Colliders" || n.getName().startsWith("Collider_")) hidden = true;
    const mesh = node.getMesh();
    if (!mesh || hidden) continue;
    const m = node.getWorldMatrix();
    for (const prim of mesh.listPrimitives()) {
      const P = prim.getAttribute("POSITION"), index = prim.getIndices();
      const count = index ? index.getCount() : P.getCount();
      const world = new Float32Array(P.getCount() * 3), v = [];
      for (let i = 0; i < P.getCount(); i++) {
        P.getElement(i, v);
        for (let k = 0; k < 3; k++) {
          const w = m[k] * v[0] + m[4 + k] * v[1] + m[8 + k] * v[2] + m[12 + k];
          world[i * 3 + k] = w;
          bounds.min[k] = Math.min(bounds.min[k], w); bounds.max[k] = Math.max(bounds.max[k], w);
        }
      }
      const det = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]);
      parts.push({ node, prim, world, index, count, flip: det < 0 });
    }
  }
  const height = bounds.max[1] - bounds.min[1] || 1;
  const face = Math.max((bounds.max[0] - bounds.min[0]), (bounds.max[2] - bounds.min[2])) * height;
  for (const part of parts) {
    const { prim, world, index, count, flip } = part;
    const material = prim.getMaterial();
    const factor = material?.getBaseColorFactor() ?? [1, 1, 1, 1];
    const clear = material && (material.getAlphaMode() !== "OPAQUE" || factor[3] < 0.95 || material.getExtension("KHR_materials_transmission"));
    const texture = material?.getBaseColorTexture();
    if (clear || prim.getMode() !== 4) { kept.push(part); continue; }
    const uvName = `TEXCOORD_${material?.getBaseColorTextureInfo()?.getTexCoord() ?? 0}`;
    const UV = prim.getAttribute(uvName), C = prim.getAttribute("COLOR_0");
    const sample = texture && UV ? await sampler(texture, material.getBaseColorTextureInfo()) : null;
    const at = (i) => (index ? index.getScalar(i) : i);
    const uv = [[], [], []];
    if (sample) {
      // A palette gives one flat colour across a triangle; a drawn texture does not.
      let off = 0, seen = 0;
      const step = Math.max(3, Math.floor(count / 3 / 400) * 3);
      for (let i = 0; i + 2 < count; i += step) {
        for (let k = 0; k < 3; k++) UV.getElement(at(i + k), uv[k]);
        const mid = sample((uv[0][0] + uv[1][0] + uv[2][0]) / 3, (uv[0][1] + uv[1][1] + uv[2][1]) / 3);
        const wide = Math.max(...[0, 1].map((a) => Math.max(uv[0][a], uv[1][a], uv[2][a]) - Math.min(uv[0][a], uv[1][a], uv[2][a])));
        const corner = uv.map((p) => sample(p[0] * 0.9 + (uv[0][0] + uv[1][0] + uv[2][0]) / 30, p[1] * 0.9 + (uv[0][1] + uv[1][1] + uv[2][1]) / 30));
        const spread = Math.max(...corner.map((c) => Math.abs(c[0] - mid[0]) + Math.abs(c[1] - mid[1]) + Math.abs(c[2] - mid[2])));
        seen++; if (spread > 0.35 && wide > 0.05) off++;
      }
      if (off / Math.max(1, seen) > 0.1) { kept.push(part); continue; }
    }
    const glow = Math.max(...(material?.getEmissiveFactor() ?? [0, 0, 0]));
    const name = material?.getName().toLowerCase() ?? "";
    const c = [];
    for (let i = 0; i + 2 < count; i += 3) {
      const ids = flip ? [at(i), at(i + 2), at(i + 1)] : [at(i), at(i + 1), at(i + 2)];
      const p = ids.map((id) => [world[id * 3], world[id * 3 + 1], world[id * 3 + 2]]);
      const e1 = [0, 1, 2].map((k) => p[1][k] - p[0][k]), e2 = [0, 1, 2].map((k) => p[2][k] - p[0][k]);
      const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const area = Math.hypot(...n) / 2;
      if (area < 1e-9) continue;
      const up = n[1] / (2 * area);
      // Undersides on the ground are never seen.
      if (up < -0.9 && Math.max(p[0][1], p[1][1], p[2][1]) < bounds.min[1] + height * 0.03) continue;
      let rgb = factor.slice(0, 3).map(srgb);
      if (sample) {
        for (let k = 0; k < 3; k++) UV.getElement(ids[k], uv[k]);
        const s = sample((uv[0][0] + uv[1][0] + uv[2][0]) / 3, (uv[0][1] + uv[1][1] + uv[2][1]) / 3);
        rgb = [0, 1, 2].map((k) => srgb(linear(s[k]) * factor[k]));
      }
      if (C) { C.getElement(ids[0], c); rgb = rgb.map((v, k) => srgb(linear(v) * c[k])); }
      const [hue, sat, light] = hsl(...rgb);
      let flag = 1;
      if (name === "lit" || name.includes("lamp") || name.includes("bulb")) flag = 0.25;
      else if (/glass|window/.test(name) || glow > 0.05) flag = 0.5;
      else if (Math.abs(up) < 0.2 && hue > 180 && hue < 232 && sat > 0.12 && light > 0.22 && light < 0.93 && area < face * 0.02 && height > 1) flag = 0.5;
      if (/leaves|leaf|foliage|crown/.test(name)) flag = 0.75;
      for (const q of p) { flat.pos.push(...q); flat.col.push(...rgb, flag); }
    }
  }
  const before = parts.reduce((n, p) => n + p.count / 3, 0);
  if (!flat.pos.length) return null;

  // Weld corners that share a place and a colour, then simplify what is still too dense.
  const key = new Map(), positions = [], colours = [];
  let indices = [];
  const grid = Math.max(...[0, 1, 2].map((k) => bounds.max[k] - bounds.min[k])) / 60000;
  for (let i = 0; i < flat.pos.length / 3; i++) {
    const p = flat.pos.slice(i * 3, i * 3 + 3), c = flat.col.slice(i * 4, i * 4 + 4);
    const id = `${p.map((v) => Math.round(v / grid))}|${c.map((v) => Math.round(v * 255))}`;
    let at = key.get(id);
    if (at === undefined) { at = positions.length / 3; key.set(id, at); positions.push(...p); colours.push(...c); }
    indices.push(at);
  }
  let index = new Uint32Array(indices);
  if (index.length / 3 > budget) {
    const weights = [1.2, 1.2, 1.2, 1];
    [index] = MeshoptSimplifier.simplifyWithAttributes(index, new Float32Array(positions), 3, new Float32Array(colours), 4, weights, null, budget * 3, 0.03, ["Prune"]);
    if (index.length / 3 > budget * 1.35) [index] = MeshoptSimplifier.simplifySloppy(index, new Float32Array(positions), 3, null, budget * 3, 0.02);
  }
  const [remap, unique] = MeshoptSimplifier.compactMesh(index);
  const pos = new Float32Array(unique * 3), col = new Uint16Array(unique * 4);
  for (let i = 0; i < remap.length; i++) {
    const to = remap[i];
    if (to === 0xffffffff) continue;
    for (let k = 0; k < 3; k++) { pos[to * 3 + k] = positions[i * 3 + k]; col[to * 4 + k] = Math.round(linear(colours[i * 4 + k]) * 65535); }
    col[to * 4 + 3] = Math.round(colours[i * 4 + 3] * 65535);
  }

  const out = new Document();
  const buffer = out.createBuffer();
  const outScene = out.createScene("scene");
  out.createExtension(KHRMeshQuantization).setRequired(true);
  // Positions as 16-bit integers inside the model's own box.
  const span = Math.max(...[0, 1, 2].map((k) => (bounds.max[k] - bounds.min[k]) / 2)) || 1;
  const mid = [0, 1, 2].map((k) => (bounds.max[k] + bounds.min[k]) / 2);
  const q = new Int16Array(unique * 4);
  for (let i = 0; i < unique; i++) for (let k = 0; k < 3; k++) q[i * 4 + k] = Math.round(((pos[i * 3 + k] - mid[k]) / span) * 32767);
  const tight = new Int16Array(unique * 3);
  for (let i = 0; i < unique; i++) for (let k = 0; k < 3; k++) tight[i * 3 + k] = q[i * 4 + k];
  const accessor = (type, array, normalised) => out.createAccessor().setType(type).setArray(array).setNormalized(normalised).setBuffer(buffer);
  const flatMaterial = out.createMaterial("city-flat").setRoughnessFactor(0.9).setMetallicFactor(0);
  const prim = out.createPrimitive().setMaterial(flatMaterial)
    .setAttribute("POSITION", accessor("VEC3", tight, true))
    .setAttribute("COLOR_0", accessor("VEC4", col, true))
    .setIndices(accessor("SCALAR", unique < 65535 ? new Uint16Array(index) : new Uint32Array(index), false));
  outScene.addChild(out.createNode("city-flat").setMesh(out.createMesh("city-flat").addPrimitive(prim)).setTranslation(mid).setScale([span, span, span]));

  // Glass, alpha cards and drawn textures travel over untouched.
  if (kept.length) {
    const keepPrims = new Set(kept.map((k) => k.prim));
    for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) if (!keepPrims.has(p)) p.dispose();
    for (const node of nodes) if (node.getMesh() && !node.getMesh().listPrimitives().length) node.setMesh(null);
    const map = mergeDocuments(out, doc);
    const moved = map.get(scene);
    const holder = out.createNode("kept");
    for (const child of moved.listChildren()) holder.addChild(child);
    outScene.addChild(holder);
    moved.dispose();
    out.getRoot().setDefaultScene(outScene);
    for (const s of out.getRoot().listScenes()) if (s !== outScene) s.dispose();
  }
  await out.transform(dedup(), prune(), unpartition());
  const bytes = await io.writeBinary(out);
  return { bytes, before: Math.round(before), after: Math.round(index.length / 3 + kept.reduce((n, p) => n + p.count / 3, 0)), kept: kept.length };
}

const wanted = process.argv.slice(2);
let was = 0, now = 0;
for (const [folder, budget] of Object.entries(FOLDERS)) {
  if (wanted.length && !wanted.includes(folder)) continue;
  const dir = path.join(ROOT, folder);
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith(".glb"))) {
    const file = path.join(dir, name), size = fs.statSync(file).size;
    const done = await optimise(file, name.startsWith("lamp") ? 500 : budget);
    if (!done) continue;
    if (done.bytes.length < size || done.after < done.before) fs.writeFileSync(file, done.bytes);
    was += size; now += done.bytes.length;
    console.log(`${folder}/${name}: ${done.before} → ${done.after} triangles, ${size >> 10} → ${done.bytes.length >> 10} KB${done.kept ? `, ${done.kept} textured or glass parts kept` : ""}`);
  }
}
console.log(`Total ${(was / 1e6).toFixed(1)} → ${(now / 1e6).toFixed(1)} MB`);
