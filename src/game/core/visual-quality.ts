/** Stored legacy graphics choices all resolve to the platform's high profile. */
export type VisualQuality = "high";
export function readVisualQuality(value: string | null): VisualQuality {
  // Accept existing stored preferences while retaining the single high profile.
  void value;
  return "high";
}

/** Graphics tiers; visualProfile() below says what each one draws. */
export type GraphicsTier = "high" | "balanced" | "performance";
export type GraphicsSetting = "auto" | GraphicsTier;
export const GRAPHICS_KEY = "world-graphics";
export function readGraphicsSetting(value: string | null): GraphicsSetting {
  return value === "high" || value === "balanced" || value === "performance" ? value : "auto";
}
const LOW_GPU = /swiftshader|llvmpipe|softpipe|basic render driver|microsoft basic|mali|adreno \(tm\) [1-5]\d\d|powervr|intel\(r\) (hd|uhd) graphics( [1-6]\d\d)?\b|intel hd|gma|vivante|videocore|radeon r[2-5]\b|geforce (gt )?[1-7]\d0m?\b/i;
/** Integrated or entry-level chips that manage the look without the heaviest passes. */
const MID_GPU = /intel|iris|radeon\(tm\) graphics|radeon graphics|radeon vega|vega \d|radeon \(tm\) r|geforce mx|mx ?\d{3}|quadro|adreno|apple gpu/i;
const HIGH_GPU = /nvidia|geforce|radeon|rtx|gtx|apple m\d|arc/i;
/** Pick a starting tier from what the device tells us. Unknown hardware starts balanced.
 * Windows laptops mostly report integrated Intel or AMD chips through ANGLE/Direct3D; those start
 * on Balanced or Performance so they open smooth, and only dedicated GPUs and newer Apple chips
 * start on High. */
export function detectGraphicsTier({ touch = false, cores = 4, memory = 4, gpu = "" }: { touch?: boolean; cores?: number; memory?: number; gpu?: string }): GraphicsTier {
  if (LOW_GPU.test(gpu) || cores <= 2 || memory <= 2) return "performance";
  if (touch || cores <= 4 || memory <= 4 || MID_GPU.test(gpu)) return "balanced";
  return HIGH_GPU.test(gpu) ? "high" : "balanced";
}
/** One step down when frames stay slow even at the lowest render resolution. */
export const lowerTier = (tier: GraphicsTier): GraphicsTier | null => (tier === "high" ? "balanced" : tier === "balanced" ? "performance" : null);
/** How many ambient residents, cyclists and lit lamps each tier can afford. */
export function populationBudget(tier: GraphicsTier, indoors: boolean) {
  if (indoors) return { residents: tier === "performance" ? 6 : tier === "balanced" ? 9 : 12, workers: tier === "performance" ? 4 : 8, cyclists: 0, lights: 2, outfits: tier === "high" };
  return { residents: tier === "performance" ? 28 : tier === "balanced" ? 56 : 88, workers: 8, cyclists: tier === "performance" ? 2 : tier === "balanced" ? 4 : 8, lights: tier === "high" ? 2 : 0, outfits: tier !== "performance" };
}

/**
 * What each tier renders. All three share the same models, light and kept shadow map, so the city
 * looks the same everywhere; the tiers differ in sharpness, moving shadows and screen effects.
 * Balanced and performance draw straight to the screen with the display's own edge smoothing:
 * no off-screen copies and no blur filter, which is both faster and crisper.
 */
export function visualProfile(dpr = 1, touch = false, tier: GraphicsTier = "high") {
  const ratio = Math.max(1, Number.isFinite(dpr) ? dpr : 1);
  const base = {
    // Sharp on high-density screens: up to 2x on desktop, 1.5x on phones and tablets.
    pixelRatio: Math.min(touch ? 1.5 : 2, ratio),
    shadows: true,
    shadowSize: 2048,
    /** Smoothed shadow samples per pixel (see soft-sun-shadows.ts). */
    shadowTaps: touch ? 8 : 16,
    /** People and vehicles cast real, moving shadows; otherwise they get soft contact shadows. */
    liveShadows: !touch,
    postProcessing: true,
    environment: true,
    /** Edge smoothing inside the off-screen effects target. */
    samples: 4,
    ambientOcclusion: !touch,
    occlusionSamples: 12,
    depthOfField: false,
    /** Edge smoothing on the screen itself, when nothing is drawn off-screen. */
    msaa: false,
    bloom: true,
    bloomStrength: 0.16,
    exposure: 1,
    adaptiveResolution: true,
    outlines: false,
  };
  const direct = { postProcessing: false, msaa: true, samples: 0, ambientOcclusion: false, occlusionSamples: 0, bloom: false, bloomStrength: 0, liveShadows: false };
  if (tier === "balanced") return { ...base, ...direct, pixelRatio: Math.min(base.pixelRatio, 1.5), shadowTaps: 8 };
  if (tier === "performance") return { ...base, ...direct, pixelRatio: 1, shadowSize: 1024, shadowTaps: 1, environment: false };
  return base;
}

/** Below this the picture reads as blurred; a slower device steps down a tier instead. */
export const SHARPNESS_FLOOR = 0.85;

/** Start sharp, but permit a bounded fallback on slower devices. Asset compilation
 * and suspension do not count as slow rendering; stable frames recover detail. */
export function adaptivePixelRatio(maximum: number) {
  const ceiling = Math.min(
    2,
    Math.max(1, Number.isFinite(maximum) ? maximum : 1),
  );
  let ratio = ceiling,
    last: number | null = null,
    windowAt = 0,
    elapsed = 0,
    frames = 0,
    readySince: number | null = null,
    healthySince: number | null = null;
  return (now: number, active = true, ready = true) => {
    if (!Number.isFinite(now)) return ratio;
    if (!active || !ready) {
      last = null;
      readySince = null;
      frames = 0;
      elapsed = 0;
      windowAt = now;
      healthySince = null;
      return ratio;
    }
    readySince ??= now;
    if (last === null) {
      last = now;
      windowAt = now;
      return ratio;
    }
    const interval = now - last;
    last = now;
    if (interval <= 0 || interval > 250 || now - readySince < 1000) {
      frames = 0;
      elapsed = 0;
      windowAt = now;
      healthySince = null;
      return ratio;
    }
    elapsed += interval;
    frames++;
    if (now - windowAt < 1200 || frames < 10) return ratio;
    const average = elapsed / frames;
    if (average > 17.5) {
      ratio = Math.max(SHARPNESS_FLOOR, Math.round((ratio - 0.1) * 100) / 100);
      healthySince = null;
    } else if (average < 17.1) {
      healthySince ??= windowAt;
      if (now - healthySince >= 12000) {
        ratio = Math.min(ceiling, Math.round((ratio + 0.05) * 100) / 100);
        healthySince = now;
      }
    } else healthySince = null;
    frames = 0;
    elapsed = 0;
    windowAt = now;
    return ratio;
  };
}

export function physicalSurface(colour: string) {
  const glass = new Set([
    "#243b49",
    "#182d3a",
    "#1c2430",
    "#aacbd0",
    "#152d3b",
    "#29444a",
    "#a9cfce",
  ]);
  return glass.has(colour.toLowerCase())
    ? { roughness: 0.24, metalness: 0.32, envMapIntensity: 0.75 }
    : { roughness: 0.84, metalness: 0.025, envMapIntensity: 0.25 };
}

/** Small optional camera accents; no physical 4DX hardware integration. */
export function immersiveMotion(
  seconds: number,
  walking: boolean,
  speed: number,
  enabled: boolean,
  reduced: boolean,
) {
  if (
    !enabled ||
    reduced ||
    !Number.isFinite(seconds) ||
    !Number.isFinite(speed)
  )
    return { rise: 0, bank: 0 };
  const drive = Math.min(1, Math.abs(speed) / 200);
  return {
    rise:
      Math.sin(seconds * (drive > 0 ? 17 : 8)) *
      (drive > 0 ? 0.012 * drive : walking ? 0.016 : 0),
    bank: Math.sin(seconds * 2) * 0.002 * drive,
  };
}

/** Match colour and depth passes in the curved world, including instancing/skinning. */
export function curvedVertexShader(source: string) {
  return source
    .replace(
      "#include <common>",
      "#include <common>\nuniform vec3 uFocus;\nuniform vec2 uBend;",
    )
    .replace(
      "#include <project_vertex>",
      `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
vec4 bw = modelMatrix * mvPosition;
float bz = bw.z - uFocus.z;
float bx = bw.x - uFocus.x;
bw.y -= bz * bz * uBend.x + bx * bx * uBend.y;
mvPosition = viewMatrix * bw;
gl_Position = projectionMatrix * mvPosition;`,
    )
    .replace(
      "#include <worldpos_vertex>",
      `#include <worldpos_vertex>
#if defined(USE_ENVMAP) || defined(DISTANCE) || defined(USE_SHADOWMAP) || defined(USE_TRANSMISSION) || NUM_SPOT_LIGHT_COORDS > 0
float curveZ = worldPosition.z - uFocus.z;
float curveX = worldPosition.x - uFocus.x;
worldPosition.y -= curveZ * curveZ * uBend.x + curveX * curveX * uBend.y;
#endif`,
    );
}
