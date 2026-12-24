import { BLENDER_PRESETS } from "./adventurers";
import { blockyOutfitFor, blockyPieceOutfit } from "./blocky-outfits";
import { cosmeticById, type Avatar } from "./cosmetics";
import { heroById } from "./heroes";
import { outfitColours } from "./outfits";

/**
 * What each avatar wears, in pieces of the people kit (public/world3d/people/people.bin).
 * The kit has two builds that share every garment, and each piece is dyed by colour slot.
 * This file only decides which pieces and colours; components/game/person.ts builds them.
 */
/** Pre-rendered pictures of characters (by head id) and outfits (by outfit id) for the Locker. */
export const kitThumb = (id: string) => `/world3d/people/thumbs/${id}.webp`;

export interface PersonLook {
  build: "m" | "w";
  /** Kit pieces to merge, without the build prefix. */
  pieces: string[];
  /** Colour per kit slot. */
  paint: Record<string, string>;
  /** Eyes that can close: swapped for the closed shape when the character blinks. */
  blink: string | null;
  /** True when headwear hides the top of the hair. */
  covered: boolean;
  /** A round chest emblem (hero suits). */
  emblem: { letter: string; bg: string; fg: string } | null;
}

/** Lightens (amount > 0) or darkens (amount < 0) a hex colour. */
export function tint(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount);
  return `#${((1 << 24) | (mix((n >> 16) & 255) << 16) | (mix((n >> 8) & 255) << 8) | mix(n & 255)).toString(16).slice(1)}`;
}

/** Top, bottoms and shoes for each wardrobe family. */
const FAMILY: Record<string, [string, string, string]> = {
  casual: ["top-tee", "bottom-jeans", "shoes-trainers"],
  hoodie: ["top-hoodie", "bottom-jeans", "shoes-hightops"],
  business: ["top-suit", "bottom-smart", "shoes-smart"],
  workwear: ["top-vest", "bottom-cargo", "shoes-boots"],
  sport: ["top-tank", "bottom-sport", "shoes-trainers"],
  police: ["top-tactical", "bottom-smart", "shoes-boots"],
  pharmacy: ["top-coat", "bottom-smart", "shoes-trainers"],
  paramedic: ["top-vest", "bottom-cargo", "shoes-boots"],
  chef: ["top-bowtie", "bottom-smart", "shoes-smart"],
  student: ["top-shirt", "bottom-jeans", "shoes-hightops"],
  raincoat: ["top-hoodie", "bottom-jeans", "shoes-boots"],
  explorer: ["top-gilet", "bottom-shorts", "shoes-boots"],
};
const TOPS: Record<string, string> = {
  "top-hoodie": "top-hoodie", "top-knit": "top-hoodie", "top-tracksuit": "top-hoodie", "top-denim": "top-leather", "top-leather": "top-leather", "top-jersey": "top-tank", "top-dress": "top-dress",
  "top-suit": "top-suit", "top-tux": "top-suit", "top-labcoat": "top-coat", "top-hivis": "top-vest", "top-astronaut": "top-space", "top-shirt": "top-shirt", "top-polo": "top-shirt", "top-bowtie": "top-bowtie",
  "top-dungarees": "top-dungarees", "top-apron": "top-dungarees",
};
const BOTTOMS: Record<string, string> = {
  "bottom-shorts": "bottom-shorts", "bottom-skirt": "bottom-skirt", "bottom-cargo": "bottom-cargo", "bottom-smart": "bottom-smart", "bottom-joggers": "bottom-space", "bottom-tartan": "bottom-smart", "bottom-ripped": "bottom-ripped", "bottom-sport": "bottom-sport",
};
const SHOES: Record<string, string> = {
  "shoes-hightops": "shoes-hightops", "shoes-boots": "shoes-boots", "shoes-sliders": "shoes-sliders", "shoes-smart": "shoes-smart", "shoes-rocket": "shoes-space", "shoes-pumps": "shoes-pumps",
};
/** Hair pieces: [normally, under a hat]. The scalp is the close-cropped layer. */
const HAIR: Record<string, [string | null, string | null]> = {
  "hair-short": ["hair-short", "scalp"], "hair-curly": ["hair-curly", "scalp"], "hair-quiff": ["hair-quiff", "scalp"], "hair-swoop": ["hair-swoop", "scalp"], "hair-topknot": ["hair-tied", "scalp"],
  "hair-long": ["hair-long", "hair-under"], "hair-bob": ["hair-bob", "hair-under"], "hair-waves": ["hair-waves", "hair-under"],
  "hair-ponytail": ["hair-ponytail", "hair-ponytail"], "hair-pigtails": ["hair-pigtails", "hair-pigtails"], "hair-braids": ["hair-braids", "hair-braids"], "hair-locs": ["hair-locs", "hair-under"], "hair-buns": ["hair-buns", "scalp"],
  "hair-afro": ["hair-afro", "scalp"], "hair-spiky": ["hair-spiky", "scalp"], "hair-mohawk": ["hair-mohawk", "scalp"], "hair-flattop": ["hair-flattop", "scalp"], "hair-receding": ["hair-receding", "hair-receding"],
  "hair-buzz": ["scalp", "scalp"], "hair-bald": [null, null],
};
/** Hats that leave the hair as it is. */
const OPEN_HATS = new Set(["hat-none", "hat-headphones", "hat-crown", "hat-party", "hat-lion", "hat-halo", "hat-headband", "hat-flowers", "hat-tophat"]);
/** The second colour of each hat, where it isn't just a darker shade of the first. */
const HAT_TRIM: Record<string, string> = {
  "hat-beanie": "#f7f3ea", "hat-party": "#ff8fd1", "hat-tophat": "#c8322d", "hat-crown": "#d63b4a", "hat-chef": "#eef1f6", "hat-explorer": "#7a4f32", "hat-grad": "#ffd166", "hat-straw": "#d2483f", "hat-cowboy": "#5a3620",
  "hat-headband": "#ffffff", "hat-bandana": "#ffffff", "hat-flowers": "#5f9d57", "hat-bucket": "#f7f3ea", "hat-headphones": "#2b3345", "hat-helmet": "#f0803c",
};
const FACE_COLOUR: Record<string, string> = { "face-star": "#ff8fd1", "face-vr": "#6bc6ff", "face-mask": "#8cc7e8", "face-goggles": "#3a3f4b" };
const FACIAL_HAIR: Record<string, string> = { "extras-beard": "face-beard", "extras-goatee": "face-goatee", "extras-moustache": "face-moustache", "extras-handlebar": "face-handlebar" };
const BACK: Record<string, string> = { "cape-backpack": "back-pack", "cape-wings": "back-wings", "cape-scarf": "back-scarf", "cape-neckerchief": "back-neckerchief" };
/** Costume characters that wear a helmet. */
const HELMET_HEADS = /knight|astronaut|robot/;

export function personLook(a: Avatar): PersonLook {
  const colours = outfitColours(a);
  const hero = a.top.startsWith("top-hero-") ? heroById(a.top.slice(9)) : undefined;
  const set = blockyOutfitFor(a.top), bottomSet = blockyPieceOutfit(a.bottom), shoeSet = blockyPieceOutfit(a.shoes);
  const dress = a.top === "top-dress", space = a.top === "top-astronaut";
  const top = hero ? "top-tactical" : set ? FAMILY[set.family]?.[0] ?? "top-tee" : TOPS[a.top] ?? "top-tee";
  const bottom = hero ? "bottom-smart" : dress ? "bottom-skirt" : space ? "bottom-space" : bottomSet ? FAMILY[bottomSet.family]?.[1] ?? "bottom-jeans" : BOTTOMS[a.bottom] ?? "bottom-jeans";
  const shoes = hero ? "shoes-boots" : space ? "shoes-space" : shoeSet ? FAMILY[shoeSet.family]?.[2] ?? "shoes-trainers" : SHOES[a.shoes] ?? "shoes-trainers";
  const helmet = a.hat === "hat-none" && (HELMET_HEADS.test(a.head) || space || hero?.gear === "goggles" || hero?.gear === "flaskhelm") || a.hat === "hat-helmet";
  const covered = helmet || !OPEN_HATS.has(a.hat ?? "hat-none");
  const hair = (HAIR[a.hair] ?? HAIR["hair-short"])[covered ? 1 : 0];
  const main = hero?.colours.suit ?? colours.top;
  const legs = hero?.colours.suit ?? (dress || space ? colours.top : colours.bottom);
  const feet = hero?.colours.accent ?? (space ? colours.top : colours.shoes);
  const eyes = a.eyes ?? "eyes-round";
  const vest = top === "top-vest", dungarees = top === "top-dungarees";
  // These go over a pale shirt or tee.
  const layered = ["top-suit", "top-gilet", "top-leather", "top-coat"].includes(top);
  const pieces = ["head", top, bottom, shoes, eyes, a.mouth ?? "mouth-smile"];
  if (hair) pieces.push(hair);
  if (a.brows && a.brows !== "brows-none") pieces.push(a.brows);
  const beard = FACIAL_HAIR[a.extras ?? ""];
  if (beard) pieces.push(beard); else if (a.extras && a.extras !== "extras-none") pieces.push(a.extras);
  if (helmet) pieces.push("hat-helmet"); else if (a.hat && a.hat !== "hat-none") pieces.push(a.hat);
  if (a.face && a.face !== "face-none") pieces.push(a.face);
  if (!beard && (/^head-preset-\d*[05]$/.test(a.head) || /pirate/.test(a.head))) pieces.push("face-moustache");
  const cape = a.cape && a.cape !== "cape-none" ? cosmeticById(a.cape)?.color ?? null : hero?.cape ? hero.colours.accent : a.top === "top-cape" ? colours.top : null;
  if (cape) pieces.push(BACK[a.cape] ?? "back-cape");
  const hatColour = helmet ? (a.hat === "hat-helmet" ? "#f1f4fa" : hero?.colours.trim ?? (space ? "#eef2f8" : main)) : cosmeticById(a.hat)?.color ?? "#ffc531";
  return {
    build: a.body === "body-2" ? "w" : "m",
    pieces,
    paint: {
      skin: colours.skin, hair: colours.hair, brow: a.hair === "hair-bald" ? tint(colours.hair, -0.2) : tint(colours.hair, -0.35),
      // A hi-vis vest takes the item's colour and goes over a plain tee.
      top: vest ? "#f4f1ea" : main,
      top2: vest ? main : layered ? (a.top === "top-leather" ? "#e9e6df" : "#f4f1ea") : dungarees ? "#4d9fe0" : hero ? hero.colours.trim : space ? "#f39c3d" : a.top === "top-stripes" ? "#3b63c9" : tint(main, main === "#f4f1ea" ? -0.25 : -0.28),
      top3: vest ? "#ffe14d" : dungarees ? tint(main, -0.16) : set?.accent ?? (a.top === "top-tux" ? "#1b1622" : a.top === "top-labcoat" ? "#4fa8ff" : "#d2352f"),
      belt: tint(main, -0.35),
      bottom: legs, bottom2: bottom === "bottom-sport" ? "#f4f1ea" : space ? "#8892a6" : tint(legs, -0.25),
      shoes: feet, shoes2: shoes === "shoes-trainers" || shoes === "shoes-hightops" ? (feet === "#f3f6fb" ? "#cdd6e6" : "#fbfaf6") : tint(feet, -0.4),
      eye: "#1a1518", white: "#ffffff", mouth: "#8f3440", tongue: "#ef7d8a", blush: a.extras === "extras-freckles" ? tint(colours.skin, -0.35) : "#f08a80",
      extra: a.extras === "extras-star" ? "#ffd166" : a.extras === "extras-plaster" ? "#f4d3ac" : "#2b5fd9",
      hat: hatColour, hat2: (!helmet || a.hat === "hat-helmet" ? HAT_TRIM[a.hat] : undefined) ?? tint(hatColour, -0.3),
      visor: a.face === "face-goggles" ? "#7fd3ea" : a.face === "face-shades" ? "#20222b" : "#2c5876", metal: "#f2c14b",
      frame: FACE_COLOUR[a.face] ?? "#1c1a20",
      back: cape ?? "#d9573f", back2: a.cape === "cape-wings" ? "#cfe0ff" : tint(cape ?? "#d9573f", -0.25),
    },
    blink: eyes === "eyes-wink" || eyes === "eyes-dots" ? null : "eyes-closed",
    covered,
    emblem: hero ? { letter: hero.name.replace(/^Captain /, "").charAt(0), bg: hero.colours.trim, fg: hero.colours.accent } : null,
  };
}

/** Everyday residents: a stable, varied look for resident number i. */
const SKINS = ["skin-1", "skin-2", "skin-7", "skin-3", "skin-4", "skin-5", "skin-6", "skin-8"];
const HAIRS = ["hair-short", "hair-curly", "hair-buzz", "hair-afro", "hair-swoop", "hair-bald", "hair-quiff", "hair-receding", "hair-locs"];
const LONG_HAIRS = ["hair-long", "hair-bob", "hair-ponytail", "hair-braids", "hair-buns", "hair-waves", "hair-curly", "hair-pigtails"];
const HAIR_COLOURS = ["haircol-black", "haircol-brown", "haircol-blonde", "haircol-ginger", "haircol-auburn", "haircol-black", "haircol-brown"];
const EVERYDAY_FAMILIES = ["casual", "hoodie", "business", "sport", "student", "explorer", "casual", "hoodie"];
const PALETTES = ["navy", "teal", "emerald", "coral", "amber", "lavender", "sky", "rose", "sand", "slate"];
export function residentLook(i: number): Partial<Avatar> {
  const n = Math.abs(Math.floor(i));
  const pick = <T,>(list: T[], salt: number) => list[(n * 7 + salt * 13 + Math.floor(n / list.length) * salt) % list.length];
  const family = pick(EVERYDAY_FAMILIES, 1), palette = pick(PALETTES, 2), legs = pick(PALETTES, 3), feet = pick(PALETTES, 5);
  const id = (slot: string, p: string) => `${slot}-blocky-${family}-${p}`;
  const has = (key: string) => Boolean(cosmeticById(key));
  // About half of residents have the curvier build; some of them wear skirts or dresses.
  const curvy = n % 2 === 1;
  const lower = curvy && n % 5 === 1 ? "bottom-skirt" : null;
  const dress = curvy && n % 7 === 3;
  return {
    body: curvy ? "body-2" : "body-1",
    skin: pick(SKINS, 4), hair: curvy ? pick(LONG_HAIRS, 6) : pick(HAIRS, 6), hairColor: pick(HAIR_COLOURS, 8),
    mouth: n % 3 === 0 ? "mouth-grin" : "mouth-smile",
    top: dress ? "top-dress" : has(id("top", palette)) ? id("top", palette) : "top-tee",
    bottom: lower ?? (has(id("bottom", legs)) ? id("bottom", legs) : "bottom-jeans"),
    ...(dress ? { topColor: `topcol-${pick(["pink", "teal", "yellow", "purple", "red", "sky"], 11)}` } : {}),
    shoes: has(id("shoes", feet)) ? id("shoes", feet) : "shoes-trainers",
    face: n % 9 === 4 ? "face-round" : "face-none",
    // Trousers in everyday colours rather than all-dark uniform pairs.
    bottomColor: `botcol-${pick(["navy", "blue", "grey", "black", "beige", "brown", "teal", "navy", "sky"], 9)}`,
    hat: ["hat-none", "hat-none", "hat-cap", "hat-none", "hat-none", "hat-beanie", "hat-none", "hat-none", "hat-bucket", "hat-none", "hat-beret"][n % 11],
    extras: !curvy && n % 3 === 2 ? ["extras-beard", "extras-moustache", "extras-goatee"][(n >> 1) % 3] : n % 8 === 1 ? "extras-rosy" : "extras-none",
    cape: n % 6 === 3 ? "cape-backpack" : n % 10 === 4 ? "cape-scarf" : "cape-none",
    head: n % 17 === 5 ? "head-preset-010" : "head-blocky-hero",
  };
}

/** Free skin and hair that best match a hex skin tone and a preset's hairstyle name. */
const SKIN_IDS = ["skin-1", "skin-2", "skin-7", "skin-3", "skin-4", "skin-5", "skin-6", "skin-8"];
const PRESET_HAIR: Record<string, string> = {
  Quiff: "hair-short", Curls: "hair-curly", Ponytail: "hair-ponytail", Braids: "hair-long", Bob: "hair-bob",
  Cap: "hair-short", Beanie: "hair-buzz", Headphones: "hair-curly", Coils: "hair-curly", Bun: "hair-buns",
};
const FREE_HAIR_COLOURS = ["haircol-black", "haircol-brown", "haircol-blonde", "haircol-ginger", "haircol-auburn"];
/** The six original characters, re-drawn on the people kit with free pieces only. */
const CHARACTER_PRESETS: Record<string, Partial<Avatar>> = {
  hero: { body: "body-1", skin: "skin-3", hair: "hair-short", hairColor: "haircol-black", mouth: "mouth-smile" },
  knight: { skin: "skin-2", hair: "hair-short", hairColor: "haircol-brown", topColor: "topcol-grey", bottomColor: "botcol-grey" },
  wizard: { body: "body-2", skin: "skin-1", hair: "hair-long", hairColor: "haircol-auburn", topColor: "topcol-purple", bottomColor: "botcol-navy" },
  pirate: { skin: "skin-5", hair: "hair-curly", hairColor: "haircol-black", topColor: "topcol-red", bottomColor: "botcol-black" },
  astronaut: { skin: "skin-7", hair: "hair-buzz", hairColor: "haircol-black", topColor: "topcol-white", bottomColor: "botcol-white" },
  robot: { skin: "skin-4", hair: "hair-bald", hairColor: "haircol-black", topColor: "topcol-grey", bottomColor: "botcol-black" },
  zombie: { skin: "skin-6", hair: "hair-curly", hairColor: "haircol-brown", topColor: "topcol-green", bottomColor: "botcol-brown", brows: "brows-fierce" },
  princess: { body: "body-2", skin: "skin-8", hair: "hair-buns", hairColor: "haircol-black", topColor: "topcol-teal", bottomColor: "botcol-teal", mouth: "mouth-grin" },
};
/**
 * What picking a character in the Locker sets: skin tone, hair and colours. Characters are a
 * quick starting point; every piece can still be changed separately afterwards.
 */
export function characterPreset(head: string): Partial<Avatar> {
  const preset = BLENDER_PRESETS.find((p) => p.id === head);
  if (preset) {
    const n = Number(head.replace(/\D/g, "")) || 0;
    const tone = ["#fbe0cf", "#f1c09a", "#e3ac7c", "#d09460", "#b07548", "#8a5636", "#64402b", "#42291c"].indexOf(preset.skinTone.toLowerCase());
    const hair = PRESET_HAIR[preset.hair] ?? "hair-short";
    return { body: ["hair-long", "hair-bob", "hair-ponytail", "hair-buns"].includes(hair) ? "body-2" : "body-1", skin: SKIN_IDS[Math.max(0, tone)], hair, hairColor: FREE_HAIR_COLOURS[n % FREE_HAIR_COLOURS.length], top: preset.outfit, mouth: n % 3 ? "mouth-smile" : "mouth-grin" };
  }
  const key = Object.keys(CHARACTER_PRESETS).find((k) => head.includes(k));
  return key ? CHARACTER_PRESETS[key] : {};
}
