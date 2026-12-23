import * as THREE from "three";

import { CITY_CENTRE, FOUNTAIN } from "@/game/core/city-centre";
import type { WorldMap } from "@/game/core/world";

/**
 * London's streets, lawns and squares. Tiles of the same kind are laid as large slabs instead of one
 * quad each, and the paving joints, grass and tarmac are drawn by the shader from world position,
 * so the ground needs no texture and about a fiftieth of the triangles. Shade gathers softly around
 * the foot of every building and tree from one small baked map.
 */
const KIND = { road: 0, paving: 0.2, path: 0.4, grass: 0.6, plain: 0.8, square: 1 } as const;
type Kind = keyof typeof KIND;
type Surface = { kind: Kind; colour: string; y: number };

const SURFACE: Record<string, Surface> = {
  g: { kind: "grass", colour: "#8ccb5e", y: 0.05 }, f: { kind: "grass", colour: "#93d165", y: 0.05 },
  T: { kind: "grass", colour: "#8ccb5e", y: 0.05 }, k: { kind: "grass", colour: "#8ccb5e", y: 0.05 },
  "-": { kind: "paving", colour: "#ecdfc8", y: 0.12 }, X: { kind: "paving", colour: "#ecdfc8", y: 0.12 }, L: { kind: "paving", colour: "#ecdfc8", y: 0.12 },
  _: { kind: "path", colour: "#f0d9a4", y: 0.08 }, B: { kind: "path", colour: "#f0d9a4", y: 0.08 },
  "=": { kind: "road", colour: "#667080", y: 0 }, ":": { kind: "road", colour: "#667080", y: 0 },
  "|": { kind: "paving", colour: "#dccfb6", y: 0.3 },
  P: { kind: "road", colour: "#6b7484", y: 0.015 }, U: { kind: "road", colour: "#6b7484", y: 0.015 }, Q: { kind: "road", colour: "#6b7484", y: 0.015 },
};
const DEFAULT = SURFACE["-"];
const inSquare = (x: number, y: number) => x >= CITY_CENTRE.x && x < CITY_CENTRE.x + CITY_CENTRE.w && y >= CITY_CENTRE.y && y < CITY_CENTRE.y + CITY_CENTRE.h;
const SQUARE: Surface = { kind: "square", colour: "#f1e4cc", y: 0.12 };

export function surfaceAt(tiles: string[], x: number, y: number): Surface | null {
  const ch = tiles[y]?.[x];
  if (ch === undefined || ch === "w") return null;
  const s = SURFACE[ch] ?? DEFAULT;
  return s.kind === "paving" && s.y === 0.12 && inSquare(x, y) ? SQUARE : s;
}

const CHUNK = 32, STEP_X = 4, STEP_Z = 2;

/** Slabs, kerbs and river walls, one mesh per 32-tile chunk. Pure geometry, so tests can walk it. */
export function groundChunks(tiles: string[], holes: ReadonlySet<string> = new Set()) {
  const rows = tiles.length, cols = tiles[0]?.length ?? 0;
  const at = (x: number, y: number) => (holes.has(`${x},${y}`) ? null : surfaceAt(tiles, x, y));
  const chunks: { x: number; z: number; geometry: THREE.BufferGeometry }[] = [];
  const colour = new THREE.Color();
  for (let cz = 0; cz < rows; cz += CHUNK) for (let cx = 0; cx < cols; cx += CHUNK) {
    const position: number[] = [], paint: number[] = [];
    const corner = (x: number, y: number, z: number, kind: number) => { position.push(x, y, z); paint.push(colour.r, colour.g, colour.b, kind); };
    const quad = (x0: number, z0: number, x1: number, z1: number, y: number, hex: string, kind: number) => {
      colour.set(hex);
      // A hair of overlap: neighbouring slabs of different lengths would show pinholes on the curve.
      x1 += 0.006; z1 += 0.006;
      corner(x0, y, z0, kind); corner(x0, y, z1, kind); corner(x1, y, z1, kind); corner(x0, y, z0, kind); corner(x1, y, z1, kind); corner(x1, y, z0, kind);
    };
    const wall = (x0: number, z0: number, x1: number, z1: number, low: number, high: number, hex: string) => {
      colour.set(hex);
      corner(x0, high, z0, KIND.plain); corner(x0, low, z0, KIND.plain); corner(x1, low, z1, KIND.plain); corner(x0, high, z0, KIND.plain); corner(x1, low, z1, KIND.plain); corner(x1, high, z1, KIND.plain);
    };
    const xEnd = Math.min(cols, cx + CHUNK), zEnd = Math.min(rows, cz + CHUNK);
    // Slabs stay short along z, where the world curves most, so they still follow the bend.
    for (let z = cz; z < zEnd; z += STEP_Z) for (let x = cx; x < xEnd; x += STEP_X) {
      const w = Math.min(STEP_X, xEnd - x), d = Math.min(STEP_Z, zEnd - z), first = at(x, z);
      let same = true;
      for (let j = 0; j < d && same; j++) for (let i = 0; i < w && same; i++) same = at(x + i, z + j) === first;
      if (same) { if (first) quad(x, z, x + w, z + d, first.y, first.colour, KIND[first.kind]); continue; }
      for (let j = 0; j < d; j++) for (let i = 0; i < w; ) {
        const s = at(x + i, z + j);
        let run = 1;
        while (i + run < w && at(x + i + run, z + j) === s) run++;
        if (s) quad(x + i, z + j, x + i + run, z + j + 1, s.y, s.colour, KIND[s.kind]);
        i += run;
      }
    }
    // Every drop between two surfaces gets a face; paving beside a road also gets a pale kerb stone.
    const drop = (x: number, z: number, nx: number, nz: number) => {
      const s = at(x, z);
      if (!s || nx < 0 || nz < 0 || nx >= cols || nz >= rows || holes.has(`${nx},${nz}`)) return null;
      const n = at(nx, nz), low = n ? n.y : -0.55;
      return low < s.y - 0.001 ? { high: s.y, low, water: !n, kerb: n?.kind === "road" && s.y >= 0.1 } : null;
    };
    const runs = (length: number, of: (i: number) => ReturnType<typeof drop>, draw: (from: number, to: number, d: NonNullable<ReturnType<typeof drop>>) => void, step = STEP_X) => {
      for (let i = 0; i < length; ) {
        const d = of(i);
        if (!d) { i++; continue; }
        let to = i + 1;
        while (to < length && to % step) { const e = of(to); if (!e || e.high !== d.high || e.low !== d.low || e.kerb !== d.kerb) break; to++; }
        draw(i, to, d); i = to;
      }
    };
    const stone = "#d3c6ad", bank = "#c9b89a", kerb = "#faf3e2", K = 0.16, LIP = 0.004;
    for (let z = cz; z < zEnd; z++) {
      runs(xEnd - cx, (i) => drop(cx + i, z, cx + i, z + 1), (a, b, d) => { wall(cx + a, z + 1, cx + b, z + 1, d.low, d.high, d.water ? bank : stone); if (d.kerb || d.water) quad(cx + a, z + 1 - K, cx + b, z + 1, d.high + LIP, kerb, KIND.plain); });
      runs(xEnd - cx, (i) => drop(cx + i, z, cx + i, z - 1), (a, b, d) => { wall(cx + b, z, cx + a, z, d.low, d.high, d.water ? bank : stone); if (d.kerb || d.water) quad(cx + a, z, cx + b, z + K, d.high + LIP, kerb, KIND.plain); });
    }
    for (let x = cx; x < xEnd; x++) {
      runs(zEnd - cz, (i) => drop(x, cz + i, x + 1, cz + i), (a, b, d) => { wall(x + 1, cz + b, x + 1, cz + a, d.low, d.high, d.water ? bank : stone); if (d.kerb || d.water) quad(x + 1 - K, cz + a, x + 1, cz + b, d.high + LIP, kerb, KIND.plain); }, STEP_Z);
      runs(zEnd - cz, (i) => drop(x, cz + i, x - 1, cz + i), (a, b, d) => { wall(x, cz + a, x, cz + b, d.low, d.high, d.water ? bank : stone); if (d.kerb || d.water) quad(x, cz + a, x + K, cz + b, d.high + LIP, kerb, KIND.plain); }, STEP_Z);
    }
    if (!position.length) continue;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(position), 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(paint), 4));
    geometry.computeBoundingBox(); geometry.computeBoundingSphere();
    chunks.push({ x: cx, z: cz, geometry });
  }
  return chunks;
}

/** How enclosed each spot is (0 open, 1 against a wall): solid tiles, blurred. Two samples per tile. */
export function shadeMap(tiles: string[]) {
  const rows = tiles.length, cols = tiles[0]?.length ?? 0, w = cols * 2, h = rows * 2;
  let from = new Float32Array(w * h), to = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = tiles[y >> 1][x >> 1];
    from[y * w + x] = ch === "X" ? 1 : ch === "T" ? 0.55 : 0;
  }
  // Two passes of a small box blur, each way.
  for (let pass = 0; pass < 2; pass++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let k = -1; k <= 1; k++) sum += from[Math.max(0, Math.min(h - 1, y + dy * k)) * w + Math.max(0, Math.min(w - 1, x + dx * k))];
      to[y * w + x] = sum / 3;
    }
    [from, to] = [to, from];
  }
  const data = new Uint8Array(w * h);
  for (let i = 0; i < data.length; i++) data[i] = Math.round(from[i] * 255);
  const texture = new THREE.DataTexture(data, w, h, THREE.RedFormat);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}

export function groundShader(shader: THREE.WebGLProgramParametersWithUniforms, shade: THREE.Texture, size: THREE.Vector2) {
  shader.uniforms.uShadeMap = { value: shade };
  shader.uniforms.uGroundSize = { value: size };
  shader.uniforms.uSquare = { value: new THREE.Vector2(FOUNTAIN.x + FOUNTAIN.w / 2, FOUNTAIN.y + FOUNTAIN.h / 2) };
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nvarying float vKind;\nvarying vec2 vGround;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvKind = color.a;\nvGround = position.xz;");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", `#include <common>
      uniform sampler2D uShadeMap;
      uniform vec2 uGroundSize, uSquare;
      varying float vKind;
      varying vec2 vGround;
      float groundHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
      float groundNoise( vec2 p ) {
        vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
        return mix( mix( groundHash( i ), groundHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( groundHash( i + vec2( 0.0, 1.0 ) ), groundHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
      }
      // A joint line that thins out to nothing in the distance instead of shimmering.
      float joint( float d, float wide, float pixel ) { return ( 1.0 - smoothstep( wide, wide + pixel, d ) ) * clamp( wide * 2.2 / pixel, 0.0, 1.0 ); }`)
    .replace("#include <color_fragment>", `#include <color_fragment>
      {
        float pixel = max( length( fwidth( vGround ) ), 0.0008 );
        vec3 tone = diffuseColor.rgb;
        if ( vKind < 0.1 ) {
          tone *= 0.965 + 0.07 * groundNoise( vGround * 0.7 );
        } else if ( vKind < 0.3 ) {
          vec2 slab = vGround * vec2( 1.0, 2.0 );
          float row = floor( slab.y );
          slab.x += mod( row, 2.0 ) * 0.5;
          vec2 cell = floor( slab ), inside = fract( slab );
          tone *= 0.955 + 0.09 * groundHash( cell );
          float edge = min( min( inside.x, 1.0 - inside.x ), min( inside.y, 1.0 - inside.y ) * 0.5 );
          tone = mix( tone, tone * vec3( 0.80, 0.77, 0.74 ), joint( edge, 0.012, pixel ) );
        } else if ( vKind < 0.5 ) {
          tone *= 0.95 + 0.1 * groundNoise( vGround * 1.6 );
        } else if ( vKind < 0.7 ) {
          float broad = groundNoise( vGround * 0.22 ), fine = groundNoise( vGround * 1.9 );
          tone = mix( tone * vec3( 0.84, 0.92, 0.80 ), tone * vec3( 1.10, 1.05, 0.96 ), broad * 0.75 + fine * 0.25 );
        } else if ( vKind > 0.9 ) {
          // Fountain Square: rings of cream, honey and terracotta stone laid round the fountain.
          vec2 p = vGround - uSquare;
          float r = length( p ), ring = floor( r * 0.8 ), inside = fract( r * 0.8 );
          float stones = floor( 14.0 + ring * 7.0 ), turn = ( atan( p.y, p.x ) / 6.2831853 + 0.5 ) * stones + mod( ring, 2.0 ) * 0.5;
          float across = min( fract( turn ), 1.0 - fract( turn ) ) * r * 6.2831853 / stones;
          float band = mod( ring, 4.0 );
          tone = band < 0.5 ? vec3( 0.80, 0.42, 0.27 ) : band < 1.5 ? vec3( 0.93, 0.74, 0.47 ) : tone;
          tone *= 0.94 + 0.11 * groundHash( vec2( ring, floor( turn ) ) );
          float edge = min( min( inside, 1.0 - inside ) * 1.25, across );
          tone = mix( tone, tone * vec3( 0.80, 0.75, 0.72 ), joint( edge, 0.014, pixel ) );
        }
        float enclosed = texture2D( uShadeMap, vGround / uGroundSize ).r;
        diffuseColor.rgb = tone * mix( vec3( 1.0 ), vec3( 0.60, 0.61, 0.70 ), smoothstep( 0.04, 0.75, enclosed ) );
      }`);
}

export function cityGround(map: WorldMap, holes: ReadonlySet<string>, style: (m: THREE.Material) => void) {
  const shade = shadeMap(map.tiles), size = new THREE.Vector2(map.cols, map.rows);
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  material.name = "city-ground";
  material.defines = { CITY_GROUND: "" };
  material.onBeforeCompile = (shader) => groundShader(shader, shade, size);
  material.customProgramCacheKey = () => "city-ground-v1";
  style(material);
  const group = new THREE.Group();
  group.name = "ground";
  for (const { geometry } of groundChunks(map.tiles, holes)) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    mesh.userData.keep = true;
    group.add(mesh);
  }
  return { group, dispose: () => { shade.dispose(); material.dispose(); for (const child of group.children) (child as THREE.Mesh).geometry.dispose(); } };
}
