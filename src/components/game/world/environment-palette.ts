export type EnvironmentPhase = "day" | "dusk" | "night";

/** One art direction for the sky, diffuse fill, reflections and distant haze.
 * Inspired by folio-2025's coordinated DayCycles/Fog; values fit our city. */
const PALETTES = {
  // Clear, warm daylight: a wide blue sky, honey sunlight and soft blue shade.
  day: {
    sky: "#d3e6ff", ground: "#d8c39d", sun: "#fff0d2",
    sunPower: 2.7, ambient: .42, hemisphere: 1.5,
    zenith: "#4f9ff0", horizon: "#fbeed0", earth: "#a8946f",
    fog: "#d9eefb", fogEdge: "#5aa9f2", environment: .4,
    glow: 0, sunGlow: 3.8,
  },
  // Golden hour: low amber sun, peach haze and lilac shade; lamps and windows coming on.
  dusk: {
    sky: "#e3c6ec", ground: "#d9a27c", sun: "#ffb06a",
    sunPower: 2.4, ambient: .42, hemisphere: 1.35,
    zenith: "#6d76cf", horizon: "#ffb98a", earth: "#8f6370",
    fog: "#ffc9a0", fogEdge: "#7f7fd6", environment: .28,
    glow: .6, sunGlow: 2.6,
  },
  // Night in a lamp-lit city: clear moonlit blue, never black, with warm pools and windows.
  night: {
    sky: "#8fa9f0", ground: "#5a5f94", sun: "#b9ccff",
    sunPower: 1.15, ambient: .5, hemisphere: 1.35,
    zenith: "#17255c", horizon: "#4a5fae", earth: "#2c3058",
    fog: "#41569f", fogEdge: "#182560", environment: .16,
    glow: 1, sunGlow: .4,
  },
} as const;

export const environmentPalette = (phase: EnvironmentPhase) => PALETTES[phase];

export function weatherLighting(kind: string) {
  const rain = ["Light rain", "Drizzle", "Rain", "Heavy rain", "Thunderstorm"].includes(kind);
  const heavy = kind === "Heavy rain" || kind === "Thunderstorm";
  const snow = kind === "Snow" || kind === "Heavy snow";
  const fog = kind === "Fog";
  const overcast = rain || snow || fog || !["Sunny", "Bright", "Clear"].includes(kind);
  return { rain: rain ? 1 : 0, wetness: rain ? 1 : snow ? .25 : 0,
    overcast,
    // Weather changes the mood, never the legibility: a storm is a silver day, not a dark one.
    sun: kind === "Thunderstorm" ? .62 : heavy ? .68 : snow ? .82 : overcast ? .8 : 1,
    fill: snow ? 1.15 : heavy ? 1.04 : overcast ? 1.06 : 1,
    haze: fog ? 1 : heavy ? .4 : rain ? .2 : kind === "Heavy snow" ? .45 : snow ? .25 : 0 };
}
