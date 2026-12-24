import * as THREE from "three";

/**
 * The people kit: every piece of every character, packed into one small file by
 * scripts/characters/build_people_kit.py. A character is assembled by merging its
 * pieces into ONE skinned mesh, coloured per vertex, drawn with ONE material that all
 * characters share. That keeps a busy street at one draw call per person.
 */
export const PEOPLE_KIT = "/world3d/people/people.bin";
export type Build = "m" | "w";

interface Clip { d: number; n: number; q: number; h: number }
interface Piece { lo: [number, number, number]; e: number; v: number; nv: number; i: number; ni: number }
interface Rig {
  rest: [[number, number, number], [number, number, number, number]][];
  bindPos: [number, number, number][];
  bindRot: [number, number, number, number][];
  face: { lo: number[]; hi: number[]; eyeY: number; eyeX: number };
  clips: Record<string, Clip>;
}
interface Header { joints: string[]; parents: number[]; slots: string[]; rigs: Record<Build, Rig>; pieces: Record<string, Piece> }

export interface PeopleKit extends Header {
  data: ArrayBuffer;
  /** Byte offset of the binary block. */
  base: number;
  clipsFor: (build: Build) => Map<string, THREE.AnimationClip>;
}

export function parsePeopleKit(data: ArrayBuffer): PeopleKit {
  const size = new DataView(data).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, size))) as Header;
  const base = 4 + size;
  const made = new Map<Build, Map<string, THREE.AnimationClip>>();
  const clipsFor = (build: Build) => {
    const hit = made.get(build);
    if (hit) return hit;
    const out = new Map<string, THREE.AnimationClip>(), n = header.joints.length;
    for (const [name, c] of Object.entries(header.rigs[build].clips)) {
      const times = Float32Array.from({ length: c.n }, (_, k) => (c.d * k) / (c.n - 1));
      const packed = new Int16Array(data.slice(base + c.q, base + c.q + c.n * n * 8));
      const tracks: THREE.KeyframeTrack[] = [];
      for (let j = 0; j < n; j++) {
        const values = new Float32Array(c.n * 4);
        let still = true;
        for (let k = 0; k < c.n; k++) for (let a = 0; a < 4; a++) {
          values[k * 4 + a] = packed[(k * n + j) * 4 + a] / 32767;
          if (Math.abs(values[k * 4 + a] - values[a]) > 0.002) still = false;
        }
        tracks.push(still
          ? new THREE.QuaternionKeyframeTrack(`${header.joints[j]}.quaternion`, [0], Array.from(values.subarray(0, 4)))
          : new THREE.QuaternionKeyframeTrack(`${header.joints[j]}.quaternion`, times as unknown as number[], values as unknown as number[]));
      }
      tracks.push(new THREE.VectorKeyframeTrack("Hips.position", times as unknown as number[], new Float32Array(data.slice(base + c.h, base + c.h + c.n * 12)) as unknown as number[]));
      out.set(name, new THREE.AnimationClip(name, c.d, tracks));
    }
    made.set(build, out);
    return out;
  };
  return { ...header, data, base, clipsFor };
}

/** A new skeleton in its rest pose. Bones are plain names (Head, LeftArm...), so poses can find them. */
export function buildSkeleton(kit: PeopleKit, build: Build) {
  const rig = kit.rigs[build];
  const bones = kit.joints.map((name, i) => {
    const bone = new THREE.Bone();
    bone.name = name;
    bone.position.fromArray(rig.rest[i][0]);
    bone.quaternion.fromArray(rig.rest[i][1]);
    return bone;
  });
  bones.forEach((bone, i) => { if (kit.parents[i] >= 0) bones[kit.parents[i]].add(bone); });
  const one = new THREE.Vector3(1, 1, 1);
  const inverses = bones.map((_, i) => new THREE.Matrix4().compose(new THREE.Vector3().fromArray(rig.bindPos[i]), new THREE.Quaternion().fromArray(rig.bindRot[i]), one).invert());
  return new THREE.Skeleton(bones, inverses);
}

/** Something rigid (a hat, glasses) baked into the same mesh, already placed in model space. */
export interface Rigid { geometry: THREE.BufferGeometry; matrix: THREE.Matrix4; colour: THREE.Color; joint: number }

/** Most pieces fit both builds and are stored once, under "m". */
export const pieceOf = (kit: PeopleKit, build: Build, name: string): Piece | undefined => kit.pieces[`${build}:${name}`] ?? kit.pieces[`m:${name}`];

const STRIDE = 20;
/** Merges the named pieces into one geometry, painting each vertex by its slot. */
export function assemble(kit: PeopleKit, build: Build, names: string[], paint: Record<string, THREE.Color>, rigid: Rigid[] = []) {
  const pieces = names.map((name) => pieceOf(kit, build, name)).filter((piece): piece is Piece => Boolean(piece));
  let nv = 0, ni = 0;
  for (const p of pieces) { nv += p.nv; ni += p.ni; }
  for (const r of rigid) { const count = r.geometry.getAttribute("position").count; nv += count; ni += r.geometry.index?.count ?? count; }
  const position = new Float32Array(nv * 3), normal = new Float32Array(nv * 3), colour = new Uint8Array(nv * 3);
  const skinIndex = new Uint8Array(nv * 4), skinWeight = new Uint8Array(nv * 4), index = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const fallback = new THREE.Color("#8d93a0"), rgb = { r: 0, g: 0, b: 0 };
  // Vertex colours are read as linear by the shader; 8 bits of linear bands in darks, so store sRGB-ish values and let the material square them back.
  const slots = kit.slots.map((slot) => { (paint[slot] ?? fallback).getRGB(rgb, THREE.SRGBColorSpace); return [rgb.r * 255, rgb.g * 255, rgb.b * 255]; });
  let v = 0, k = 0;
  for (const p of pieces) {
    const view = new DataView(kit.data, kit.base + p.v, p.nv * STRIDE), first = v, step = p.e / 65535;
    for (let a = 0; a < p.nv; a++, v++) {
      const o = a * STRIDE;
      for (let c = 0; c < 3; c++) {
        position[v * 3 + c] = p.lo[c] + view.getUint16(o + c * 2, true) * step;
        normal[v * 3 + c] = view.getInt8(o + 8 + c) / 127;
        colour[v * 3 + c] = slots[view.getUint8(o + 6)][c];
        skinIndex[v * 4 + c] = view.getUint8(o + 12 + c);
        skinWeight[v * 4 + c] = view.getUint8(o + 16 + c);
      }
    }
    const source = new DataView(kit.data, kit.base + p.i, p.ni * 2);
    for (let a = 0; a < p.ni; a++) index[k++] = first + source.getUint16(a * 2, true);
  }
  const at = new THREE.Vector3(), normalMatrix = new THREE.Matrix3();
  for (const r of rigid) {
    const pos = r.geometry.getAttribute("position"), nor = r.geometry.getAttribute("normal"), first = v, flip = r.matrix.determinant() < 0;
    normalMatrix.getNormalMatrix(r.matrix);
    r.colour.getRGB(rgb, THREE.SRGBColorSpace);
    for (let a = 0; a < pos.count; a++, v++) {
      at.fromBufferAttribute(pos, a).applyMatrix4(r.matrix).toArray(position, v * 3);
      if (nor) at.fromBufferAttribute(nor, a).applyMatrix3(normalMatrix).normalize().toArray(normal, v * 3);
      colour[v * 3] = rgb.r * 255; colour[v * 3 + 1] = rgb.g * 255; colour[v * 3 + 2] = rgb.b * 255;
      skinIndex[v * 4] = r.joint; skinWeight[v * 4] = 255;
    }
    const count = r.geometry.index?.count ?? pos.count;
    for (let a = 0; a < count; a += 3) for (const c of flip ? [0, 2, 1] : [0, 1, 2]) index[k++] = first + (r.geometry.index ? r.geometry.index.getX(a + c) : a + c);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colour, 3, true));
  geometry.setAttribute("skinIndex", new THREE.BufferAttribute(skinIndex, 4));
  geometry.setAttribute("skinWeight", new THREE.BufferAttribute(skinWeight, 4, true));
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  return geometry;
}
