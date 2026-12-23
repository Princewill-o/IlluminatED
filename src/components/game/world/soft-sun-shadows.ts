import { ShaderChunk } from "three";

/**
 * Soft, steady sun shadows. Each tap is a hardware-style bilinear compare, so edges are smooth
 * without the per-pixel noise (and the grain it left on pavements) of a random sample pattern.
 */
const source = ShaderChunk.shadowmap_pars_fragment;
const start = source.indexOf("#elif defined( SHADOWMAP_TYPE_PCF_SOFT )");
const end = source.indexOf("#elif defined( SHADOWMAP_TYPE_VSM )", start);
/** Filtered taps per pixel for this device's graphics tier: 1, 4 or 9. */
let taps = 4;
export const setShadowTaps = (n: number) => { taps = n >= 12 ? 9 : n >= 6 ? 4 : 1; };
export const shadowTaps = () => taps;

const lerped = `
  float cityShadowTap( sampler2D depths, vec2 size, vec2 uv, float compare ) {
    vec2 at = uv * size - 0.5, base = ( floor( at ) + 0.5 ) / size, f = fract( at ), t = 1.0 / size;
    float a = texture2DCompare( depths, base, compare ), b = texture2DCompare( depths, base + vec2( t.x, 0.0 ), compare );
    float c = texture2DCompare( depths, base + vec2( 0.0, t.y ), compare ), d = texture2DCompare( depths, base + t, compare );
    return mix( mix( a, b, f.x ), mix( c, d, f.x ), f.y );
  }
`;
const spread = (n: number) => {
  if (n <= 1) return "shadow = cityShadowTap( shadowMap, shadowMapSize, shadowCoord.xy, shadowCoord.z );";
  const at = n === 4 ? [-0.8, 0.8] : [-1.4, 0, 1.4];
  const sum = at.flatMap((y) => at.map((x) => `cityShadowTap( shadowMap, shadowMapSize, shadowCoord.xy + vec2( ${x.toFixed(1)}, ${y.toFixed(1)} ) * texelSize, shadowCoord.z )`));
  return `vec2 texelSize = 1.0 / shadowMapSize;\n shadow = ( ${sum.join(" + ")} ) / ${n.toFixed(1)};`;
};
export function softSunShadowsChunk() {
  if (start < 0 || end < 0) return source;
  const chunk = `${source.slice(0, start)}\n#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n${spread(taps)}\n${source.slice(end)}`;
  // The helper has to come after three's own texture2DCompare.
  const at = chunk.indexOf("vec2 texture2DDistribution");
  return at < 0 ? source : chunk.slice(0, at) + lerped + chunk.slice(at);
}
