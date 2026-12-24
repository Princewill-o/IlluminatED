/**
 * Emotes: things your character does. Each is a handful of poses the game turns into a real
 * animation on any build (see components/game/emote-clips.ts), plus drawn effects on the beat
 * (see world/emote-fx.ts). Adding one here is all it takes: the wheel, the wardrobe and other
 * players' screens pick it up.
 *
 * Turns are in radians about the character's own axes: [x, z, y]. Hanging arms and legs swing
 * forward with -x; +x bends a knee or leans the body forward; +z lifts the left arm outwards.
 */
export type Bone = "Hips" | "Spine" | "Spine1" | "Head" | `${"Left" | "Right"}${"Shoulder" | "Arm" | "ForeArm" | "UpLeg" | "Leg" | "Foot"}`;
export type Pose = Partial<Record<Bone, [x: number, z?: number, y?: number]>>;
/** [second, pose, hips up (+) or down (-), arm stretch (1 = as built): cartoon reach, past those big heads] */
export type PoseKey = [t: number, pose: Pose, lift?: number, reach?: number];

export const FX = ["hearts", "stars", "notes", "confetti", "burst", "ring", "dust", "firework", "bolts", "sparkle", "drops", "zzz", "petals", "mic", "ha", "question", "rays", "heel"] as const;
export type Fx = (typeof FX)[number];

export interface Emote {
  id: string; label: string;
  /** Plays round and round until you move. Otherwise it plays once. */
  loop?: boolean;
  keys: PoseKey[];
  /** [second, effect, height above the ground in tiles (default: over the head)] */
  fx: [number, Fx, number?][];
  /** Won on the Season Pass, not free. */
  season?: boolean;
  /** Second that shows the move best, for its picture. */
  still: number;
}

/** forward swing, out to the side, elbow bend forward, elbow bend outwards, across the body */
type Arm = [f?: number, o?: number, e?: number, u?: number, w?: number];
/** forward swing, out to the side, knee bend, foot, turned out */
type Leg = [f?: number, o?: number, k?: number, foot?: number, y?: number];
const armL = ([f = 0, o = 0, e = 0, u = 0, w = 0]: Arm): Pose => ({ LeftArm: [-f, o, -w], LeftForeArm: [-e, u] });
const armR = ([f = 0, o = 0, e = 0, u = 0, w = 0]: Arm): Pose => ({ RightArm: [-f, -o, w], RightForeArm: [-e, -u] });
const arms = (l: Arm, r: Arm = l): Pose => ({ ...armL(l), ...armR(r) });
const legs = (l: Leg, r: Leg = l): Pose => ({
  LeftUpLeg: [-(l[0] ?? 0), l[1] ?? 0, l[4] ?? 0], LeftLeg: [l[2] ?? 0], LeftFoot: [l[3] ?? 0],
  RightUpLeg: [-(r[0] ?? 0), -(r[1] ?? 0), -(r[4] ?? 0)], RightLeg: [r[2] ?? 0], RightFoot: [r[3] ?? 0],
});
const body = (spine: [number, number?, number?], head: [number, number?, number?] = [0], hips: [number, number?, number?] = [0]): Pose => ({ Spine: spine, Head: head, Hips: hips });
const CROUCH: Pose = { ...legs([1.1, 0.1, 1.7, -0.6]), Spine: [0.35], Head: [-0.25] };
const HIPS_ON: Arm = [0, 0.95, 0, -1.75], REST: Pose = {}, WIDE = legs([0, 0.24]), TAU = Math.PI * 2;
/** A beat repeated: the pose alternates between two sides. */
const beat = (n: number, step: number, a: PoseKey, b: PoseKey): PoseKey[] => Array.from({ length: n * 2 + 1 }, (_, i) => { const k = i % 2 ? b : a; return [i * step, k[1], k[2], k[3]]; });

export const EMOTE_LIST: Emote[] = [
  { id: "wave", label: "Wave", still: 0.5, fx: [[0.35, "sparkle"]],
    keys: [[0, REST], [0.25, { ...armR([0, 1.35, 0, 1.1, 0.35]), Head: [0, 0.12] }], [0.45, { ...armR([0, 1.35, 0, 0.35, 0.35]), Head: [0, 0.12] }], [0.65, { ...armR([0, 1.35, 0, 1.2, 0.35]), Head: [0, 0.12] }], [0.85, { ...armR([0, 1.35, 0, 0.35, 0.35]), Head: [0, 0.12] }], [1.05, { ...armR([0, 1.35, 0, 1.2, 0.35]), Head: [0, 0.12] }], [1.4, REST]] },
  { id: "clap", label: "Applaud", loop: true, still: 0.4, fx: [[0.2, "sparkle", 0.95], [0.6, "sparkle", 0.95], [1, "stars"]],
    keys: beat(4, 0.2, [0, { ...arms([1.25, 0, 0.35, 0, 0.1]), Head: [-0.05] }, 0], [0, { ...arms([1.25, 0, 0.35, 0, 0.72]), Head: [0.06] }, -0.012]) },
  { id: "laugh", label: "Laugh", loop: true, still: 0.16, fx: [[0.1, "ha"], [0.8, "ha"]],
    keys: beat(5, 0.16, [0, { ...arms([0.55, 0.25, 1.25, 0, 0.75]), ...body([-0.12], [-0.38, 0.08]) }, 0.012], [0, { ...arms([0.6, 0.25, 1.3, 0, 0.75]), ...body([0.16], [-0.2, -0.06]) }, -0.02]) },
  { id: "thumbs-up", label: "Nice one", still: 0.5, fx: [[0.42, "burst", 1.05], [0.5, "stars"]],
    keys: [[0, REST], [0.2, { ...armR([0.4, 0.1, 1.7]) }], [0.42, { ...armR([1.35, 0.15, 0.25]), Head: [0.12, -0.12], Spine: [0, 0, 0.2] }, -0.01], [0.62, { ...armR([1.15, 0.15, 0.5]), Head: [0, -0.1], Spine: [0, 0, 0.18] }], [0.82, { ...armR([1.35, 0.15, 0.25]), Head: [0.12, -0.1], Spine: [0, 0, 0.2] }], [1.15, { ...armR([1.35, 0.15, 0.25]), Spine: [0, 0, 0.2] }], [1.45, REST]] },
  { id: "groove", label: "Groove", loop: true, still: 0.3, fx: [[0, "notes"], [0.9, "notes"]],
    keys: beat(3, 0.3, [0, { ...arms([1.1, 0.25, 1.5], [0.35, 0.35, 1.5]), ...body([0.05, 0.13, 0.22], [0.05, -0.16], [0, -0.05]), ...legs([0.25, 0.1, 0.5, -0.2], [0, 0.12, 0.1]) }, -0.02], [0, { ...arms([0.35, 0.35, 1.5], [1.1, 0.25, 1.5]), ...body([0.05, -0.13, -0.22], [0.05, 0.16], [0, 0.05]), ...legs([0, 0.12, 0.1], [0.25, 0.1, 0.5, -0.2]) }, -0.02]) },
  { id: "cheer", label: "Woo!", still: 0.42, fx: [[0.36, "confetti"], [0.36, "burst"]],
    keys: [[0, REST], [0.18, { ...CROUCH, ...arms([-0.5, 0.2, 0.3]) }, -0.12], [0.38, { ...arms([0, 1.57, 0, 0.1, 0.4]), ...legs([-0.15, 0.2, 0.7]), Head: [-0.25] }, 0.34], [0.6, { ...arms([0, 1.57, 0, 0.3, 0.4]), ...legs([0.3, 0.1, 0.6, -0.3]) }, -0.04], [0.8, { ...arms([0, 1.57, 0, 0.9, 0.4]), ...WIDE }, 0], [1, { ...arms([0, 1.57, 0, 0.25, 0.4]), ...WIDE, Head: [-0.2] }, 0.01], [1.2, { ...arms([0, 1.57, 0, 0.9, 0.4]), ...WIDE }], [1.55, REST]] },
  { id: "love", label: "Send love", still: 0.95, fx: [[0.7, "hearts", 1], [0.95, "hearts"], [0.72, "ring", 0.9]],
    keys: [[0, REST], [0.35, { ...arms([0.75, 0.2, 1.6, 0, 0.75]), Head: [0.15, 0.15] }], [0.6, { ...arms([0.75, 0.2, 1.7, 0, 0.75]), Head: [0.18, -0.12] }, -0.01], [0.85, { ...arms([1.35, 0.15, 0.1, 0, -0.1]), Spine: [0.14], Head: [-0.12] }, 0.01], [1.3, { ...arms([1.25, 0.35, 0.15, 0, -0.25]), Spine: [0.08], Head: [-0.12, 0.12] }], [1.7, REST]] },
  { id: "think", label: "Hmm…", loop: true, still: 0.8, fx: [[0.3, "question"]],
    keys: [[0, { ...arms([0.55, 0.15, 1.3, 0, 0.8], [0.95, 0, 1.75, 0, 0.45]), ...body([0.05], [0.08, 0.16]) }], [0.8, { ...arms([0.55, 0.15, 1.3, 0, 0.8], [0.95, 0, 1.85, 0, 0.45]), ...body([0.07], [-0.12, 0.2, 0.25]) }], [1.6, { ...arms([0.55, 0.15, 1.3, 0, 0.8], [0.95, 0, 1.75, 0, 0.45]), ...body([0.05], [-0.1, 0.18, -0.2]) }], [2.4, { ...arms([0.55, 0.15, 1.3, 0, 0.8], [0.95, 0, 1.75, 0, 0.45]), ...body([0.05], [0.08, 0.16]) }]] },
  { id: "shrug", label: "No idea", still: 0.5, fx: [[0.35, "question"]],
    keys: [[0, REST], [0.3, { ...arms([0.35, 0.55, 0.7, 0.6]), LeftShoulder: [0, 0.32], RightShoulder: [0, -0.32], Head: [0.05, 0.24] }, 0.01], [0.75, { ...arms([0.35, 0.6, 0.7, 0.7]), LeftShoulder: [0, 0.36], RightShoulder: [0, -0.36], Head: [0.02, 0.28, 0.15] }], [1.1, { ...arms([0.35, 0.55, 0.7, 0.6]), LeftShoulder: [0, 0.32], RightShoulder: [0, -0.32], Head: [0.05, -0.2, -0.15] }], [1.45, REST]] },
  { id: "point", label: "Over there!", still: 0.6, fx: [[0.3, "burst", 1]],
    keys: [[0, REST], [0.16, { ...armR([-0.4, 0.2, 1.4]), Spine: [-0.05, 0, -0.35] }], [0.32, { ...arms(HIPS_ON, [1.55, 0.05]), ...legs([0.45, 0.05, 0.4, -0.05], [-0.25, 0.08]), Spine: [0.1, 0, 0.32], Head: [0, 0, -0.2] }, -0.02], [1.1, { ...arms(HIPS_ON, [1.5, 0.05]), ...legs([0.45, 0.05, 0.4, -0.05], [-0.25, 0.08]), Spine: [0.1, 0, 0.32], Head: [0, 0, -0.2] }, -0.02], [1.4, REST]] },
  { id: "sit", label: "Sit down", loop: true, still: 1, fx: [],
    keys: [[0, { ...legs([1.42, 0, 2.05, 0.3, 0.75]), ...arms([0.5, 0.25, 0.55]), ...body([0.06], [-0.05]) }, -0.325], [1.5, { ...legs([1.42, 0, 2.05, 0.3, 0.75]), ...arms([0.5, 0.25, 0.55]), ...body([0.1], [-0.08, 0.05]) }, -0.325], [3, { ...legs([1.42, 0, 2.05, 0.3, 0.75]), ...arms([0.5, 0.25, 0.55]), ...body([0.06], [-0.05]) }, -0.325]] },
  { id: "stretch", label: "Stretch", still: 1, fx: [[0.5, "sparkle"], [1.95, "sparkle", 0.4]],
    keys: [[0, REST], [0.4, { ...arms([0, 1.57, 0, 0.25, 0.4]), ...WIDE, Head: [-0.15] }, 0.015], [0.95, { ...arms([0, 1.57, 0, 0.25, 0.4]), ...WIDE, Spine: [0, 0.42], Head: [0, 0.15] }], [1.45, { ...arms([0, 1.57, 0, 0.25, 0.4]), ...WIDE, Spine: [0, -0.42], Head: [0, -0.15] }], [1.95, { ...arms([1.3, 0]), ...WIDE, Hips: [0.75], Spine: [0.45], ...legs([0.75, 0.24, 0.1], [0.75, 0.24, 0.1]) }, -0.03], [2.3, { ...arms([1.3, 0]), Hips: [0.75], Spine: [0.5], ...legs([0.75, 0.24, 0.1], [0.75, 0.24, 0.1]) }, -0.03], [2.7, REST]] },
  { id: "star-jumps", label: "Star jumps", loop: true, still: 0.35, fx: [[0.7, "drops"]],
    keys: beat(2, 0.35, [0, { ...arms([0, 0.1]), ...legs([0.15, 0, 0.35, -0.2]) }, -0.02], [0, { ...arms([0, 1.57, 0, 0.25, 0.4]), ...legs([0, 0.5]), Head: [-0.1] }, 0.09]) },
  { id: "press-ups", label: "Press-ups", loop: true, still: 0, fx: [[1.1, "drops", 0.6]],
    keys: beat(1, 0.55, [0, { Hips: [1.35], Head: [-0.75], ...arms([1.5, 0.1, 0]), ...legs([-0.05, 0, 0, -0.9]) }, -0.14], [0, { Hips: [1.5], Head: [-0.7], ...arms([0.95, 0.75, 1.1]), ...legs([0, 0, 0, -0.9]) }, -0.24]) },
  { id: "backflip", label: "Backflip", still: 0.45, fx: [[0.2, "ring", 0.06], [0.2, "dust", 0.1], [0.85, "burst", 0.5], [0.85, "dust", 0.1]],
    keys: [[0, REST], [0.2, { ...CROUCH, ...arms([-0.8, 0.2]), Hips: [0] }, -0.14], [0.34, { ...arms([0, 1.57, 0, 0.25, 0.4]), Hips: [-0.7] }, 0.4], [0.5, { ...legs([1.5, 0, 1.6]), ...arms([1, 0.1, 1.2]), Hips: [-3.2], Head: [0.2] }, 0.85], [0.68, { ...legs([1.2, 0, 1.4]), ...arms([1, 0.3, 0.8]), Hips: [-5.3] }, 0.45], [0.84, { ...CROUCH, ...arms([0.6, 0.8]), Hips: [-TAU] }, -0.16], [1.05, { ...arms([0, 1.57, 0, 0.25, 0.4]), ...WIDE, Hips: [-TAU] }, 0], [1.5, { Hips: [-TAU] }]] },
  { id: "sleepy", label: "Sleepy", loop: true, still: 1.2, fx: [[0.6, "zzz"], [1.8, "zzz"]],
    keys: [[0, { ...arms([0.15, 0.05]), ...body([0.12], [0.2, 0.12]) }], [1.2, { ...arms([0.3, 0]), ...body([0.26], [0.42, 0.3]) }, -0.015], [2.1, { ...arms([0.3, 0]), ...body([0.24], [0.4, 0.28]) }, -0.015], [2.3, { ...arms([0.1, 0.15]), ...body([0], [-0.1, 0]) }, 0.01], [2.8, { ...arms([0.15, 0.05]), ...body([0.12], [0.2, 0.12]) }]] },

  // ── Season Pass ──
  { id: "robot", label: "Robot", season: true, loop: true, still: 0.4, fx: [[0, "bolts"], [1, "bolts"]],
    keys: [[0, { ...arms([0, 0.9, 0, 0.9], [0, 0.9, 0, -1.5]), ...body([0, 0, 0.35], [0, 0, 0.2]) }], [0.4, { ...arms([0, 0.9, 0, 0.9], [0, 0.9, 0, -1.5]), ...body([0, 0, 0.35], [0, 0, 0.2]) }, -0.015], [0.5, { ...arms([0, 0.9, 0, -1.5], [0, 0.9, 0, 0.9]), ...body([0, 0, 0.35], [0, 0, -0.35]) }], [0.9, { ...arms([0, 0.9, 0, -1.5], [0, 0.9, 0, 0.9]), ...body([0, 0, -0.35], [0, 0, -0.2]) }, -0.015], [1, { ...arms([1.5, 0, 1.4], [0.2, 0, 1.4]), ...body([0.1, 0, -0.35], [0]) }], [1.4, { ...arms([1.5, 0, 1.4], [0.2, 0, 1.4]), ...body([0.1, 0, 0.1], [0, 0.25]) }], [1.5, { ...arms([0.2, 0, 1.4], [1.5, 0, 1.4]), ...body([0.1, 0, 0.1], [0, -0.25]) }], [1.9, { ...arms([0.2, 0, 1.4], [1.5, 0, 1.4]), ...body([0.1, 0, 0.35], [0, 0]) }], [2, { ...arms([0, 0.9, 0, 0.9], [0, 0.9, 0, -1.5]), ...body([0, 0, 0.35], [0, 0, 0.2]) }]] },
  { id: "power-pose", label: "Power pose", season: true, loop: true, still: 0.5, fx: [[0.45, "burst"], [0.45, "sparkle", 1.2]],
    keys: [[0, { ...arms([0, 0.9, 0, 1.2, 0.4]), ...WIDE, ...body([-0.05], [0.02]) }], [0.45, { ...arms([0, 1.05, 0, 1.75, 0.45]), ...WIDE, ...body([-0.16], [-0.1]) }, -0.02], [1, { ...arms([0, 1.05, 0, 1.7, 0.45]), ...WIDE, ...body([-0.14, 0.1], [-0.08, 0, 0.35]) }, -0.02], [1.5, { ...arms([0, 1.05, 0, 1.7, 0.45]), ...WIDE, ...body([-0.14, -0.1], [-0.08, 0, -0.35]) }, -0.02], [2, { ...arms([0, 0.9, 0, 1.2, 0.4]), ...WIDE, ...body([-0.05], [0.02]) }]] },
  { id: "fireworks", label: "Fireworks", season: true, still: 0.7, fx: [[0.45, "firework"], [0.8, "firework"], [1.2, "firework"], [0.4, "ring", 0.06]],
    keys: [[0, REST], [0.25, { ...CROUCH, ...arms([0.6, 0.1, 0.9]) }, -0.14], [0.45, { ...arms([0, 1.57, 0, 0.25, 0.4]), ...WIDE, Head: [-0.35], Spine: [-0.1] }, 0.03], [1.5, { ...arms([0, 1.57, 0, 0.25, 0.4]), ...WIDE, Head: [-0.38, 0.1], Spine: [-0.1] }], [1.9, REST]] },
  { id: "hero-landing", label: "Hero landing", season: true, still: 0.8, fx: [[0.42, "ring", 0.06], [0.42, "dust", 0.1], [0.42, "burst", 0.3]],
    keys: [[0, REST], [0.14, { ...CROUCH }, -0.12], [0.28, { ...arms([0, 1.6]), ...legs([0.6, 0, 1.1], [0, 0, 0.9]) }, 0.75], [0.43, { ...legs([1.55, 0.25, 1.65], [0.1, 0.1, 1.75, 0.6]), ...arms([-0.7, 0.9], [1.1, 0, 0]), Spine: [0.6, 0, 0.2], Head: [0.1] }, -0.2], [1, { ...legs([1.55, 0.25, 1.65], [0.1, 0.1, 1.75, 0.6]), ...arms([-0.75, 0.95], [1.1, 0, 0]), Spine: [0.6, 0, 0.2], Head: [0.1] }, -0.2], [1.25, { ...legs([1.55, 0.25, 1.65], [0.1, 0.1, 1.75, 0.6]), ...arms([-0.75, 0.95], [1.1, 0, 0]), Spine: [0.55, 0, 0.1], Head: [-0.6] }, -0.2], [1.8, REST]] },
  { id: "cartwheel", label: "Cartwheel", season: true, still: 0.55, fx: [[0.3, "sparkle", 0.5], [0.6, "stars", 0.9], [0.95, "ring", 0.06]],
    keys: [[0, REST], [0.25, { ...arms([0, 1.57, 0, 0.25, 0.4]), ...WIDE, Hips: [0, 0.3] }, 0], [0.55, { ...arms([0, 1.57, 0, 0.25, 0.4]), ...legs([0, 0.75]), Hips: [0, -Math.PI] }, 0.62], [0.85, { ...arms([0, 1.57, 0, 0.25, 0.4]), ...legs([0, 0.4]), Hips: [0, -5.6] }, 0.12], [1, { ...arms([0, 1.57, 0, 0.25, 0.4]), ...WIDE, Hips: [0, -TAU] }, 0.01], [1.35, { Hips: [0, -TAU] }]] },
  { id: "victory-spin", label: "Victory spin", season: true, still: 1.05, fx: [[0.3, "sparkle", 0.8], [0.6, "sparkle", 0.5], [0.95, "burst"], [0.95, "confetti"]],
    keys: [[0, REST], [0.2, { ...arms([0.5, 0.2, 1.2, 0, 0.6]), Hips: [0, 0, -0.5], ...legs([0.2, 0, 0.4, -0.2]) }, -0.04], [0.5, { ...arms([0, 1.3]), Hips: [0, 0, TAU * 0.8] }, 0.12], [0.85, { ...arms([0, 1.5]), Hips: [0, 0, TAU * 1.9] }, 0.03], [1, { ...arms([0, 1.57, 0, 0.25, 0.4]), ...WIDE, Hips: [0, 0, TAU * 2], Head: [-0.2] }], [1.5, { ...arms([0, 1.57, 0, 0.15, 0.4]), ...WIDE, Hips: [0, 0, TAU * 2], Head: [-0.2] }], [1.85, { Hips: [0, 0, TAU * 2] }]] },
  { id: "bow", label: "Bow", season: true, still: 0.8, fx: [[0.6, "petals"]],
    keys: [[0, REST], [0.3, { ...arms([0, 1.5], [0, 1.5]), Head: [-0.1] }], [0.65, { ...arms([-0.4, 0.7], [0.7, 0, 1.2, 0, 0.8]), Hips: [0.45], Spine: [0.45], Head: [0.2], ...legs([0.45, 0.04], [0.45, 0.04]) }, -0.01], [1.15, { ...arms([-0.4, 0.7], [0.7, 0, 1.2, 0, 0.8]), Hips: [0.48], Spine: [0.48], Head: [0.2], ...legs([0.48, 0.04], [0.48, 0.04]) }, -0.01], [1.65, REST]] },
  { id: "mic-drop", label: "Mic drop", season: true, still: 0.6, fx: [[0.5, "mic", 0.95], [0.95, "ring", 0.06], [0.95, "burst", 0.2]],
    keys: [[0, REST], [0.35, { ...armR([1.45, 0.3]), Head: [-0.05, 0, 0.2] }], [0.9, { ...armR([1.45, 0.3]), Head: [-0.05, 0, 0.2] }], [1.15, { ...arms([0.65, 0.1, 1.6, 0, 0.8]), ...WIDE, ...body([-0.08], [-0.15]) }], [1.9, { ...arms([0.65, 0.1, 1.6, 0, 0.8]), ...WIDE, ...body([-0.08], [0.15, 0.1]) }], [2.2, REST]] },
  { id: "disco", label: "Disco", season: true, loop: true, still: 0, fx: [[0, "notes"], [0.76, "rays", 0.8], [1.14, "stars"]],
    keys: beat(2, 0.38, [0, { ...arms(HIPS_ON, [0, 1.65, 0, 0.25, 0.4]), ...body([0, 0.16, 0.2], [-0.1, 0.1, -0.35], [0, -0.1]), ...legs([0, 0.32], [0.2, 0.05, 0.45, -0.2]) }, -0.01], [0, { ...arms(HIPS_ON, [0.75, 0, 0.15, 0, 1.15]), ...body([0.1, -0.12, 0.45], [0.12, -0.08, 0.2], [0, 0.1]), ...legs([0.2, 0.05, 0.45, -0.2], [0, 0.32]) }, -0.03]) },
  { id: "air-guitar", label: "Air guitar", season: true, loop: true, still: 0.2, fx: [[0, "bolts"], [0.4, "notes"], [0.8, "bolts"]],
    keys: beat(3, 0.2, [0, { ...arms([0.75, 0.55, 0.75], [0.45, 0.2, 1.35, 0, 0.7]), ...legs([0.35, 0.25, 0.65, -0.3], [0, 0.35, 0.3]), ...body([-0.15, 0, -0.25], [-0.3]) }, -0.05], [0, { ...arms([0.8, 0.5, 0.85], [0.2, 0.2, 1, 0, 0.55]), ...legs([0.35, 0.25, 0.75, -0.35], [0, 0.35, 0.35]), ...body([0.08, 0, -0.25], [0.38]) }, -0.07]) },
  { id: "salute", label: "Salute", season: true, still: 0.7, fx: [[0.35, "sparkle"]],
    keys: [[0, REST], [0.3, { ...armR([0.1, 1.05, 0, 2.05, 0.75]), Spine: [-0.08], Head: [-0.05] }, 0.012], [1.1, { ...armR([0.1, 1.05, 0, 2.05, 0.75]), Spine: [-0.08], Head: [-0.05] }, 0.012], [1.3, { ...armR([0.8, 0.8, 0.5]) }], [1.55, REST]] },
  { id: "cape-swish", label: "Cape swish", season: true, still: 0.5, fx: [[0.3, "petals", 0.8], [0.5, "rays", 0.8]],
    keys: [[0, REST], [0.2, { ...armR([0.4, 0.1, 1.3, 0, 0.8]), Hips: [0, 0, 0.7] }, -0.03], [0.5, { ...arms([0, 0.5], [-0.35, 1.45]), Hips: [0, 0, -3.4], ...legs([0.2, 0.1, 0.4], [0, 0.15]) }, 0.02], [0.8, { ...arms(HIPS_ON, [-0.35, 1.2]), Hips: [0, 0, -TAU], ...WIDE, Head: [-0.12] }], [1.3, { ...arms(HIPS_ON), Hips: [0, 0, -TAU], ...WIDE, Head: [-0.12] }], [1.7, { Hips: [0, 0, -TAU] }]] },
  { id: "hero-pose", label: "Hero pose", season: true, loop: true, still: 0.8, fx: [[0, "rays", 0.8], [0.4, "stars"]],
    keys: [[0, { ...arms(HIPS_ON), ...WIDE, ...body([-0.12], [-0.16, 0, 0.25]) }], [1.2, { ...arms(HIPS_ON), ...WIDE, ...body([-0.15], [-0.2, 0, 0.3]) }, 0.008], [2.4, { ...arms(HIPS_ON), ...WIDE, ...body([-0.12], [-0.16, 0, 0.25]) }]] },
];

/** Moves the game plays itself, not on the wheel. */
export const MOVES: Emote[] = [
  { id: "flip", label: "Flip", still: 0.2, fx: [], keys: [[0, { ...legs([1.1, 0, 1.5]), ...arms([1, 0.2, 1]), Hips: [0] }, 0.05], [0.2, { ...legs([1.6, 0, 1.8]), ...arms([1.1, 0.1, 1.4]), Hips: [3.2], Head: [0.3] }, 0.12], [0.38, { ...legs([1.1, 0, 1.3]), ...arms([0.6, 0.7]), Hips: [TAU] }, 0.05], [0.55, { Hips: [TAU] }]] },
];

// Effects go off in order of time, whatever order they're written in.
for (const e of EMOTE_LIST) e.fx.sort((a, b) => a[0] - b[0]);

const BY_ID = new Map([...EMOTE_LIST, ...MOVES].map((e) => [e.id, e]));
export const emoteById = (id: string) => BY_ID.get(id);
export const emoteLength = (e: Emote) => e.keys[e.keys.length - 1][0];
/** Clip names, so an emote never clashes with the kit's own animations. */
export const emoteClip = (id: string): `emote:${string}` => `emote:${id}`;

/** Emotes won on the Season Pass, from its reward labels. */
export const emoteByLabel = (label: string) => EMOTE_LIST.find((e) => e.label.toLowerCase() === label.toLowerCase());
/** One a second at most, for you and for what other players' screens accept. */
export const EMOTE_GAP_MS = 700;

/** Set reactions said out loud come with a matching move. */
export const REACTION_MOVE: Record<string, string> = { wave: "wave", laugh: "laugh", fire: "cheer", clap: "clap", think: "think", party: "groove", hi: "wave", gg: "thumbs-up", race: "point", beat: "point", gl: "thumbs-up", join: "wave", advice: "think", thanks: "love", revise: "point", brb: "wave" };
