import * as THREE from "three";

import { SURFACE_CODE, cutawayShader } from "./city-material";

/**
 * Turns the assembled city (thousands of small meshes from a dozen kits) into a few hundred
 * meshes, one per block and material. Flat-coloured parts have their colour baked onto the
 * vertices and share one material; palette textures are baked the same way; drawn signs move into
 * a shared atlas. Anything animated, skinned, instanced or see-through is left alone.
 */
export const CELL = 20;

const GLASS = new Set(["95cddd", "465967", "c4b284", "b5dce2", "9ec6c9", "bbd9d6", "628f9a", "aacbd0", "a9cfce", "243b49", "152d3b", "344653", "9fd3ff"]);
const LAMP = new Set(["f3d99d", "fff0be"]);
/** Dark glass reads as a hole by day, so windows get a clear sky blue. */
const DAY_GLASS = new THREE.Color("#8fbcd6");

type Bucket = { material: THREE.Material; position: number[][]; colour: number[][]; uv: number[][]; index: number[][]; vertices: number; indices: number; cast: boolean; renderOrder: number };
type Plain = THREE.MeshStandardMaterial | THREE.MeshLambertMaterial | THREE.MeshBasicMaterial;

const plainKeys = new Set([new THREE.MeshStandardMaterial(), new THREE.MeshLambertMaterial(), new THREE.MeshPhysicalMaterial(), new THREE.MeshBasicMaterial()].map((m) => m.customProgramCacheKey()));
/** No shader of its own beyond the shared world curve. */
const isPlain = (m: THREE.Material) => plainKeys.has(String(m.userData.ownProgram ?? m.customProgramCacheKey()));
const solid = (m: THREE.Material): m is Plain =>
  (m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshLambertMaterial || (m instanceof THREE.MeshBasicMaterial && m.toneMapped)) &&
  !m.transparent && m.opacity === 1 && m.alphaTest === 0 && !m.alphaMap && !m.wireframe && !m.clippingPlanes?.length;

/** Reads a palette texture back so each triangle can carry its own swatch. */
function pixels(texture: THREE.Texture, cache: Map<THREE.Texture, ImageData | null>) {
  let data = cache.get(texture);
  if (data !== undefined) return data;
  data = null;
  try {
    const image = texture.image as { width: number; height: number };
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(1024, image.width); canvas.height = Math.min(1024, image.height);
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(image as CanvasImageSource, 0, 0, canvas.width, canvas.height);
    data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  } catch { /* Not readable: the mesh keeps its texture. */ }
  cache.set(texture, data);
  return data;
}

export interface CityBatchOptions {
  /** Roots to fold in. Their world transforms are final. */
  roots: THREE.Object3D[];
  /** Where the finished meshes go. */
  into: THREE.Object3D;
  material: THREE.Material;
  doubleMaterial: THREE.Material;
  style: (material: THREE.Material) => void;
  depth: THREE.Material;
  skip: (mesh: THREE.Mesh) => boolean;
  /** Called between slices of work; return true to stop (the player left). */
  pause: () => Promise<boolean>;
}

export async function batchCity(o: CityBatchOptions) {
  const buckets = new Map<string, Bucket>();
  const signs: THREE.Mesh[] = [];
  const spent: THREE.Mesh[] = [];
  const palettes = new Map<THREE.Texture, ImageData | null>();
  const owned: { dispose: () => void }[] = [];
  const tint = new THREE.Color(), point = new THREE.Vector3(), swatch = new THREE.Color(), hsl = { h: 0, s: 0, l: 0 };
  let sliceAt = performance.now();

  const bucketFor = (key: string, material: THREE.Material, cast: boolean, renderOrder = 0) => {
    let b = buckets.get(key);
    // 16-bit indices: start another mesh before a cell outgrows them.
    if (b && b.vertices > 60_000) { buckets.set(`${key}#${buckets.size}`, b); b = undefined; }
    if (!b) buckets.set(key, (b = { material, position: [], colour: [], uv: [], index: [], vertices: 0, indices: 0, cast, renderOrder }));
    return b;
  };

  const addFlat = (mesh: THREE.Mesh, material: Plain, cellKey: string) => {
    const g = mesh.geometry, P = g.attributes.position as THREE.BufferAttribute, index = g.index;
    const uv = g.attributes.uv as THREE.BufferAttribute | undefined, own = g.attributes.color as THREE.BufferAttribute | undefined;
    const image = material.map && uv ? pixels(material.map, palettes) : null;
    if (material.map && !image) return false;
    const count = index ? index.count : P.count;
    if (count < 3 || count % 3) return false;
    const m = mesh.matrixWorld, flip = m.determinant() < 0;
    const hex = material.color.getHexString();
    const emissive = "emissive" in material ? Math.max(material.emissive.r, material.emissive.g, material.emissive.b) * material.emissiveIntensity : 0;
    const baked = !!own && own.itemSize === 4 && material.vertexColors && material.name.startsWith("city-flat");
    let code: number = SURFACE_CODE.plain;
    if (LAMP.has(hex) || material.name === "lit" || emissive > 0.4) code = SURFACE_CODE.lamp;
    else if (GLASS.has(hex)) code = SURFACE_CODE.window;
    if (code === SURFACE_CODE.window && hex !== "c4b284") tint.copy(DAY_GLASS); else tint.copy(material.color);
    const double = material.side === THREE.DoubleSide;
    const b = bucketFor(`${cellKey}:${double ? "double" : "flat"}:${mesh.castShadow ? 1 : 0}`, double ? o.doubleMaterial : o.material, mesh.castShadow);
    if (image) {
      // One corner per triangle corner: neighbouring swatches must not blend.
      const matrix = material.map!.matrix; material.map!.updateMatrix();
      const at = new THREE.Vector2(), positions: number[] = [], colours: number[] = [], indices: number[] = [];
      for (let i = 0; i < count; i += 3) {
        const ids = [0, 1, 2].map((k) => (index ? index.getX(i + k) : i + k));
        if (flip) [ids[1], ids[2]] = [ids[2], ids[1]];
        at.set((uv!.getX(ids[0]) + uv!.getX(ids[1]) + uv!.getX(ids[2])) / 3, (uv!.getY(ids[0]) + uv!.getY(ids[1]) + uv!.getY(ids[2])) / 3).applyMatrix3(matrix);
        const x = Math.min(image.width - 1, Math.floor((((at.x % 1) + 1) % 1) * image.width)), y = Math.min(image.height - 1, Math.floor((((at.y % 1) + 1) % 1) * image.height));
        const row = (material.map!.flipY ? image.height - 1 - y : y) * image.width + x;
        swatch.setRGB(image.data[row * 4] / 255, image.data[row * 4 + 1] / 255, image.data[row * 4 + 2] / 255, THREE.SRGBColorSpace);
        swatch.getHSL(hsl, THREE.SRGBColorSpace);
        const pane = hsl.h > 0.5 && hsl.h < 0.64 && hsl.s > 0.14 && hsl.l > 0.22 && hsl.l < 0.9 ? SURFACE_CODE.window : code;
        swatch.multiply(tint);
        for (const id of ids) {
          point.fromBufferAttribute(P, id).applyMatrix4(m);
          indices.push(positions.length / 3 + b.vertices);
          positions.push(point.x, point.y, point.z);
          colours.push(swatch.r, swatch.g, swatch.b, pane);
        }
      }
      b.position.push(positions); b.colour.push(colours); b.index.push(indices);
      b.vertices += positions.length / 3; b.indices += indices.length;
      return true;
    }
    const positions = new Array<number>(P.count * 3), colours = new Array<number>(P.count * 4);
    for (let i = 0; i < P.count; i++) {
      point.fromBufferAttribute(P, i).applyMatrix4(m);
      positions[i * 3] = point.x; positions[i * 3 + 1] = point.y; positions[i * 3 + 2] = point.z;
      colours[i * 4] = tint.r * (own && material.vertexColors ? own.getX(i) : 1);
      colours[i * 4 + 1] = tint.g * (own && material.vertexColors ? own.getY(i) : 1);
      colours[i * 4 + 2] = tint.b * (own && material.vertexColors ? own.getZ(i) : 1);
      colours[i * 4 + 3] = baked ? own.getW(i) : code;
    }
    const indices = new Array<number>(count);
    for (let i = 0; i < count; i += 3) {
      const a = index ? index.getX(i) : i, c = index ? index.getX(i + 1) : i + 1, d = index ? index.getX(i + 2) : i + 2;
      indices[i] = a + b.vertices; indices[i + 1] = (flip ? d : c) + b.vertices; indices[i + 2] = (flip ? c : d) + b.vertices;
    }
    b.position.push(positions); b.colour.push(colours); b.index.push(indices);
    b.vertices += P.count; b.indices += count;
    return true;
  };

  const addTextured = (mesh: THREE.Mesh, material: THREE.Material, cellKey: string, box?: [number, number, number, number]) => {
    const g = mesh.geometry, P = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute | undefined, index = g.index;
    if (!uv) return false;
    const count = index ? index.count : P.count, m = mesh.matrixWorld, flip = m.determinant() < 0;
    const b = bucketFor(`${cellKey}:${material.uuid}:${mesh.castShadow ? 1 : 0}`, material, mesh.castShadow, mesh.renderOrder);
    const positions = new Array<number>(P.count * 3), uvs = new Array<number>(P.count * 2);
    for (let i = 0; i < P.count; i++) {
      point.fromBufferAttribute(P, i).applyMatrix4(m);
      positions[i * 3] = point.x; positions[i * 3 + 1] = point.y; positions[i * 3 + 2] = point.z;
      const u = uv.getX(i), v = uv.getY(i);
      uvs[i * 2] = box ? box[0] + u * (box[2] - box[0]) : u;
      uvs[i * 2 + 1] = box ? box[1] + v * (box[3] - box[1]) : v;
    }
    const indices = new Array<number>(count);
    for (let i = 0; i < count; i += 3) {
      const a = index ? index.getX(i) : i, c = index ? index.getX(i + 1) : i + 1, d = index ? index.getX(i + 2) : i + 2;
      indices[i] = a + b.vertices; indices[i + 1] = (flip ? d : c) + b.vertices; indices[i + 2] = (flip ? c : d) + b.vertices;
    }
    b.position.push(positions); b.uv.push(uvs); b.index.push(indices);
    b.vertices += P.count; b.indices += count;
    return true;
  };

  const cellOf = (mesh: THREE.Mesh) => {
    if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
    point.copy(mesh.geometry.boundingSphere!.center).applyMatrix4(mesh.matrixWorld);
    return `${Math.floor(point.x / CELL)},${Math.floor(point.z / CELL)}`;
  };

  const found: THREE.Mesh[] = [];
  for (const root of o.roots) {
    root.updateMatrixWorld(true);
    const visit = (node: THREE.Object3D) => {
      if (node.userData.spin || node.userData.train || node.userData.vehicleRig || node.userData.keep) return;
      if ((node as THREE.Mesh).isMesh) found.push(node as THREE.Mesh);
      for (const child of node.children) visit(child);
    };
    visit(root);
  }
  for (const mesh of found) {
    if (performance.now() - sliceAt > 6) { if (await o.pause()) return null; sliceAt = performance.now(); }
    const g = mesh.geometry;
    if (!mesh.visible || (mesh as THREE.InstancedMesh).isInstancedMesh || (mesh as unknown as THREE.SkinnedMesh).isSkinnedMesh || Array.isArray(mesh.material) || mesh.userData.homeScreen || o.skip(mesh) ||
        !g.attributes.position || g.drawRange.start !== 0 || g.drawRange.count !== Infinity || Object.keys(g.morphAttributes).length) continue;
    const material = mesh.material;
    if (mesh.userData.sign) { signs.push(mesh); continue; }
    if (!solid(material)) continue;
    const cityFlat = material === o.material || material === o.doubleMaterial;
    if (!cityFlat && !isPlain(material)) continue;
    if (addFlat(mesh, material, cellOf(mesh)) || (material.map && addTextured(mesh, material, cellOf(mesh)))) spent.push(mesh);
  }

  // Signs: pack every board into shared 2048px sheets, tallest first.
  const sheets: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; material: THREE.MeshBasicMaterial; texture: THREE.CanvasTexture; x: number; y: number; row: number }[] = [];
  const SHEET = 2048, GAP = 4;
  const imageOf = (mesh: THREE.Mesh) => (mesh.material as THREE.MeshBasicMaterial).map!.image as HTMLCanvasElement;
  const placed = new Map<string, { sheet: number; box: [number, number, number, number] }>();
  for (const mesh of signs.sort((a, b) => imageOf(b).height - imageOf(a).height || imageOf(b).width - imageOf(a).width)) {
    if (performance.now() - sliceAt > 6) { if (await o.pause()) return null; sliceAt = performance.now(); }
    const image = imageOf(mesh), key = String(mesh.userData.sign);
    let spot = placed.get(key);
    if (!spot) {
      const w = Math.min(SHEET, image.width), h = image.height;
      let sheet = sheets[sheets.length - 1];
      if (sheet && sheet.x + w > SHEET) { sheet.x = 0; sheet.y += sheet.row + GAP; sheet.row = 0; }
      if (!sheet || sheet.y + h > SHEET) {
        const canvas = document.createElement("canvas"); canvas.width = canvas.height = SHEET;
        const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4;
        const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }); material.name = "City signs"; material.onBeforeCompile = cutawayShader; material.customProgramCacheKey = () => "city-signs-v1"; o.style(material);
        sheets.push((sheet = { canvas, ctx: canvas.getContext("2d")!, material, texture, x: 0, y: 0, row: 0 }));
        owned.push(texture, material);
      }
      sheet.ctx.drawImage(image, sheet.x, sheet.y, w, h);
      spot = { sheet: sheets.length - 1, box: [(sheet.x + 1) / SHEET, 1 - (sheet.y + h - 1) / SHEET, (sheet.x + w - 1) / SHEET, 1 - (sheet.y + 1) / SHEET] };
      placed.set(key, spot);
      sheet.x += w + GAP; sheet.row = Math.max(sheet.row, h);
    }
    mesh.castShadow = false;
    if (addTextured(mesh, sheets[spot.sheet].material, cellOf(mesh), spot.box)) spent.push(mesh);
  }

  const meshes: THREE.Mesh[] = [];
  for (const b of buckets.values()) {
    if (performance.now() - sliceAt > 6) { if (await o.pause()) return null; sliceAt = performance.now(); }
    const geometry = new THREE.BufferGeometry();
    const position = new Float32Array(b.vertices * 3);
    let at = 0;
    for (const part of b.position) { position.set(part, at); at += part.length; }
    geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
    if (b.colour.length) {
      const colour = new Uint16Array(b.vertices * 4);
      at = 0;
      for (const part of b.colour) for (let i = 0; i < part.length; i++) colour[at++] = Math.max(0, Math.min(65535, Math.round(part[i] * 65535)));
      geometry.setAttribute("color", new THREE.BufferAttribute(colour, 4, true));
    }
    if (b.uv.length) {
      const uv = new Float32Array(b.vertices * 2);
      at = 0;
      for (const part of b.uv) { uv.set(part, at); at += part.length; }
      geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    }
    const index = b.vertices > 65_535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);
    at = 0;
    for (const part of b.index) { index.set(part, at); at += part.length; }
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    geometry.computeBoundingBox(); geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, b.material);
    mesh.name = "City scenery batch";
    mesh.castShadow = b.cast; mesh.receiveShadow = true; mesh.renderOrder = b.renderOrder;
    mesh.customDepthMaterial = o.depth;
    mesh.matrixAutoUpdate = false; mesh.matrixWorldAutoUpdate = false;
    // The curved-world culler decides what is drawn; three's flat test would clip the bend.
    mesh.frustumCulled = false;
    meshes.push(mesh); owned.push(geometry);
  }
  // Swap in one go: the street is never half missing.
  for (const mesh of spent) {
    if (mesh.userData.sign) { const m = mesh.material as THREE.MeshBasicMaterial; m.map?.dispose(); m.dispose(); mesh.geometry.dispose(); }
    mesh.removeFromParent();
  }
  for (const mesh of meshes) o.into.add(mesh);
  // Empty groups still cost a matrix walk on every frame.
  const tidy = (node: THREE.Object3D): boolean => {
    for (const child of [...node.children]) if (tidy(child)) child.removeFromParent();
    return node.type === "Group" && !node.children.length && !node.userData.keep;
  };
  for (const root of o.roots) for (const child of [...root.children]) if (tidy(child)) child.removeFromParent();
  return { meshes, folded: spent.length, dispose: () => { for (const item of owned) item.dispose(); } };
}
