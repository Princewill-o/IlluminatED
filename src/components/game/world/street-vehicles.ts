import * as THREE from "three";

import { SURFACE_CODE } from "./city-material";

/**
 * Traffic you watch rather than ride. A kit car is a dozen meshes with real glass, a driver and
 * separate wheels; multiplied by a street's worth of traffic that was over 200 draw calls. Here the
 * finished car is folded into a single coloured mesh in the shared city material, and cars of the
 * same model and paint share one geometry. Anything you get into keeps its full detail.
 */
const baked = new Map<string, THREE.BufferGeometry>();
const GLASS = new THREE.Color("#4d7595");

export function foldVehicle(root: THREE.Object3D) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert(), matrix = new THREE.Matrix4(), p = new THREE.Vector3(), tint = new THREE.Color();
  const position: number[] = [], colour: number[] = [], index: number[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || (o as THREE.SkinnedMesh).isSkinnedMesh || o.userData.sign) return;
    const P = mesh.geometry.getAttribute("position"), own = mesh.geometry.getAttribute("color"), I = mesh.geometry.index;
    if (!P) return;
    matrix.multiplyMatrices(inverse, mesh.matrixWorld);
    const flip = matrix.determinant() < 0, count = I ? I.count : P.count;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const groups = Array.isArray(mesh.material) && mesh.geometry.groups.length ? mesh.geometry.groups : [{ start: 0, count, materialIndex: 0 }];
    for (const group of groups) {
      const m = materials[group.materialIndex ?? 0] as THREE.MeshStandardMaterial, name = `${m.name} ${mesh.name}`.toLowerCase();
      const glass = m.transparent || /glass|window|windscreen/.test(name) && !/frame|trim|pillar|seal/.test(name);
      const lamp = /lamp|headlight/.test(name) && !/tail|brake/.test(name);
      tint.copy(glass ? GLASS : m.color ?? GLASS);
      const seen = new Map<number, number>();
      const corner = (i: number) => {
        const id = I ? I.getX(i) : i;
        let at = seen.get(id);
        if (at === undefined) {
          seen.set(id, (at = position.length / 3));
          p.fromBufferAttribute(P, id).applyMatrix4(matrix);
          position.push(p.x, p.y, p.z);
          const k = own && m.vertexColors ? [own.getX(id), own.getY(id), own.getZ(id)] : [1, 1, 1];
          colour.push(tint.r * k[0], tint.g * k[1], tint.b * k[2], lamp ? SURFACE_CODE.lamp : SURFACE_CODE.plain);
        }
        return at;
      };
      for (let i = group.start; i + 2 < Math.min(count, group.start + group.count); i += 3) {
        const a = corner(i), b = corner(i + 1), c = corner(i + 2);
        index.push(a, flip ? c : b, flip ? b : c);
      }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(new Uint16Array(colour.map((v) => Math.max(0, Math.min(65535, Math.round(v * 65535))))), 4, true));
  geometry.setIndex(index);
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  return geometry;
}

/** `build` makes the full model once; later cars of the same kind reuse the folded result. */
export async function streetVehicle(kind: string, material: THREE.Material, depth: THREE.Material, build: () => Promise<{ root: THREE.Object3D; done?: () => void }>) {
  let geometry = baked.get(kind);
  if (!geometry) {
    const { root, done } = await build();
    geometry = baked.get(kind) ?? foldVehicle(root);
    // Shared between visits, so leaving a map must not free it.
    geometry.userData.shared = true;
    baked.set(kind, geometry);
    done?.();
  }
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = "Street vehicle";
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.customDepthMaterial = depth;
  return mesh;
}
