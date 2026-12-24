import * as THREE from "three";

import type { Build, PeopleKit } from "./people-kit";

import { type Bone, EMOTE_LIST, type Emote, MOVES, type PoseKey, emoteClip } from "@/game/core/emotes";

const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), FPS = 24;
const BY_CLIP = new Map<string, Emote>([...EMOTE_LIST, ...MOVES].map((e) => [emoteClip(e.id), e]));

/**
 * Turns an emote's poses into an animation for one build. Every pose is a turn away from standing,
 * about the character's own axes, carried down from the hips: the same sums as the kit's
 * hand-posed clips in scripts/characters/people_clips.py, done in the browser when first needed.
 */
function makeClip(kit: PeopleKit, idle: THREE.AnimationClip, emote: Emote, name: string = emoteClip(emote.id), even = false) {
  const joints = kit.joints, parents = kit.parents, end = emote.keys[emote.keys.length - 1][0], frames = Math.max(2, Math.round(end * FPS) + 1);
  const first = new Map(idle.tracks.map((t) => [t.name, t.values]));
  // Standing still, as turns in the character's own space.
  const base: THREE.Quaternion[] = [];
  joints.forEach((name, i) => {
    const own = new THREE.Quaternion().fromArray(first.get(`${name}.quaternion`)!);
    base[i] = parents[i] < 0 ? own : base[parents[i]].clone().multiply(own);
  });
  const hips = first.get("Hips.position")!;
  /** Arms lifted past the shoulder stretch a little, so hands show beyond the head. */
  const reach = emote.keys.map((k) => k[3] ?? (Math.max(Math.abs(k[1].LeftArm?.[1] ?? 0), Math.abs(k[1].RightArm?.[1] ?? 0)) > 1 ? 1.45 : 1));
  const stretch = new Float32Array(frames * 3), times = new Float32Array(frames), turns = joints.map(() => new Float32Array(frames * 4)), lifts = new Float32Array(frames * 3);
  const carried = joints.map(() => new THREE.Quaternion()), out = joints.map(() => new THREE.Quaternion());
  const q = new THREE.Quaternion(), last = joints.map(() => new THREE.Quaternion());
  for (let f = 0; f < frames; f++) {
    const t = (end * f) / (frames - 1);
    let k = 0;
    while (k < emote.keys.length - 2 && emote.keys[k + 1][0] <= t) k++;
    const a = emote.keys[k], b = emote.keys[k + 1] ?? a, span = b[0] - a[0], u = span > 0 ? Math.min(1, (t - a[0]) / span) : 0, s = even ? u : u * u * (3 - 2 * u);
    times[f] = t;
    joints.forEach((name, i) => {
      const from = a[1][name as Bone], to = b[1][name as Bone], mix = (n: 0 | 1 | 2) => (from?.[n] ?? 0) * (1 - s) + (to?.[n] ?? 0) * s;
      const turn = carried[i].setFromAxisAngle(Y, mix(2)).multiply(q.setFromAxisAngle(Z, mix(1))).multiply(q.setFromAxisAngle(X, mix(0)));
      if (parents[i] >= 0) turn.premultiply(carried[parents[i]]);
      out[i].copy(turn).multiply(base[i]);
      if (parents[i] < 0) q.copy(out[i]); else q.copy(out[parents[i]]).invert().multiply(out[i]);
      if (f && q.dot(last[i]) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
      last[i].copy(q); q.toArray(turns[i], f * 4);
    });
    stretch.fill(reach[k] * (1 - s) + (reach[k + 1] ?? reach[k]) * s, f * 3, f * 3 + 3);
    lifts.set([hips[0], hips[1] + (a[2] ?? 0) * (1 - s) + (b[2] ?? 0) * s, hips[2]], f * 3);
  }
  return new THREE.AnimationClip(name, end, [
    ...joints.map((name, i) => new THREE.QuaternionKeyframeTrack(`${name}.quaternion`, times as unknown as number[], turns[i] as unknown as number[])),
    new THREE.VectorKeyframeTrack("Hips.position", times as unknown as number[], lifts as unknown as number[]),
    ...(reach.some((r) => r !== 1) ? ["LeftArm", "RightArm"].map((bone) => new THREE.VectorKeyframeTrack(`${bone}.scale`, times as unknown as number[], stretch as unknown as number[])) : []),
  ]);
}

/** The animation for an emote's clip name, made once per build and kept with the kit's own. */
export function emoteAnimation(kit: PeopleKit, build: Build, name: string): Emote | null {
  const emote = BY_CLIP.get(name);
  if (!emote) return null;
  const clips = kit.clipsFor(build);
  if (!clips.has(name)) clips.set(name, makeClip(kit, clips.get("idle")!, emote));
  return emote;
}

// ── Walking, jogging and sprinting ──
interface Gait { name: string; seconds: number; duty: number; front: number; back: number; swingKnee: number; hold: number; lean: number; twist: number; sway: number; arm: number; elbow: number; hop: number; toe: number }
const GAITS: Gait[] = [
  { name: "walk", seconds: 0.72, duty: 0.6, front: 0.56, back: 0.5, swingKnee: 1.15, hold: 0.16, lean: 0.05, twist: 0.13, sway: 0.055, arm: 0.62, elbow: 0.35, hop: 0, toe: 0.38 },
  { name: "run", seconds: 0.5, duty: 0.36, front: 0.66, back: 0.74, swingKnee: 1.75, hold: 0.42, lean: 0.17, twist: 0.2, sway: 0.05, arm: 0.95, elbow: 1.3, hop: 0.055, toe: 0.2 },
  { name: "sprint", seconds: 0.42, duty: 0.3, front: 0.78, back: 0.95, swingKnee: 2.1, hold: 0.45, lean: 0.36, twist: 0.26, sway: 0.03, arm: 1.3, elbow: 1.55, hop: 0.075, toe: 0.05 },
];
const ease = (u: number) => u * u * (3 - 2 * u), wrap = (p: number) => ((p % 1) + 1) % 1;
/** One leg at a moment of the stride: 0 is the heel landing in front. Turns forward are positive. */
function leg(g: Gait, p: number) {
  if (p < g.duty) {
    // On the ground: the foot goes back at a steady speed, the knee gives as the weight comes on.
    const u = p / g.duty;
    return { thigh: Math.asin(Math.sin(g.front) + (-Math.sin(g.back) - Math.sin(g.front)) * u) + g.hold * Math.sin(Math.PI * u) * 0.5, knee: 0.08 + g.hold * Math.sin(Math.PI * u) + 0.3 * Math.max(0, (u - 0.75) / 0.25), foot: u < 0.18 ? -g.toe * (1 - u / 0.18) : u > 0.68 ? 0.75 * ((u - 0.68) / 0.32) : 0 };
  }
  // In the air: heel folds up behind, knee drives through, leg reaches out to land.
  const u = (p - g.duty) / (1 - g.duty), drive = g.swingKnee * 0.22;
  return { thigh: -g.back + (g.front + g.back) * ease(Math.min(1, u * 1.15)) + drive * Math.sin(Math.PI * Math.max(0, (u - 0.25) / 0.75)), knee: 0.38 * (1 - u) ** 2 + 0.08 * u + g.swingKnee * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 1.3, foot: 0.75 * (1 - ease(Math.min(1, u * 2))) - g.toe * ease(Math.max(0, u * 2 - 1)) };
}

/**
 * Walk, jog and sprint made for these short legs, in place of clips recorded from tall adults. The
 * hips ride at the height that puts the standing foot exactly on the ground, and each gait knows how
 * fast it covers ground (`speeds`, in the kit's units a second), so feet don't slide or float.
 */
export function gaitClips(kit: PeopleKit, build: Build): Record<string, number> {
  const clips = kit.clipsFor(build) as Map<string, THREE.AnimationClip> & { speeds?: Record<string, number> };
  if (clips.speeds) return clips.speeds;
  const at = kit.rigs[build].bindPos, joint = (n: string) => at[kit.joints.indexOf(n)];
  const thigh = joint("LeftUpLeg")[1] - joint("LeftLeg")[1], shin = joint("LeftLeg")[1] - joint("LeftFoot")[1], speeds: Record<string, number> = {};
  const reach = (l: { thigh: number; knee: number }) => ({ y: thigh * Math.cos(l.thigh) + shin * Math.cos(l.thigh - l.knee), z: thigh * Math.sin(l.thigh) + shin * Math.sin(l.thigh - l.knee) });
  for (const g of GAITS) {
    const keys: PoseKey[] = [], STEPS = 32;
    for (let i = 0; i <= STEPS; i++) {
      const p = (i % STEPS) / STEPS, l = leg(g, p), r = leg(g, wrap(p + 0.5)), turn = Math.cos(p * Math.PI * 2), side = Math.sin((p + 0.02) * Math.PI * 2);
      const down = [{ p, l }, { p: wrap(p + 0.5), l: r }].filter((f) => f.p < g.duty);
      // Standing height, or a hop between footfalls while both feet are off the ground.
      const landed = thigh * 1 + shin, stand = (f: { p: number; l: typeof l }) => reach(f.l).y - landed + Math.max(0, f.l.foot) * 0.055 + Math.max(0, -f.l.foot) * 0.03;
      let lift: number;
      if (down.length) lift = Math.max(...down.map(stand));
      else { const u = (wrap(p * 2) / 2 - g.duty) / (0.5 - g.duty), off = stand({ p: g.duty, l: leg(g, g.duty - 1e-6) }), on = stand({ p: 0, l: leg(g, 0) }); lift = off + (on - off) * u + g.hop * Math.sin(Math.PI * u); }
      const swing = (s: number) => g.arm * (s + 0.12), bend = (s: number) => g.elbow * (1 + 0.22 * s);
      keys.push([(i / STEPS) * g.seconds, {
        Hips: [g.lean * 0.45, side * g.sway, -turn * g.twist], Spine: [g.lean * 0.55, -side * g.sway * 1.5, turn * g.twist * 1.9],
        // The head stays level and looks ahead while everything under it moves.
        Head: [-g.lean * 0.85 + 0.035 * Math.cos(p * Math.PI * 4), side * g.sway * 0.4, -turn * g.twist * 0.85],
        LeftUpLeg: [-l.thigh - g.lean * 0.45, -side * g.sway, turn * g.twist], LeftLeg: [l.knee], LeftFoot: [l.thigh - l.knee + l.foot],
        RightUpLeg: [-r.thigh - g.lean * 0.45, -side * g.sway, turn * g.twist], RightLeg: [r.knee], RightFoot: [r.thigh - r.knee + r.foot],
        LeftArm: [swing(turn), 0.06, 0], LeftForeArm: [-bend(-turn), -0.1], RightArm: [swing(-turn), -0.06, 0], RightForeArm: [-bend(turn), 0.1],
      }, lift]);
    }
    clips.set(g.name, makeClip(kit, clips.get("idle")!, { id: g.name, label: g.name, still: 0, fx: [], keys }, g.name, true));
    speeds[g.name] = (reach(leg(g, 0)).z - reach(leg(g, g.duty - 1e-6)).z) / (g.duty * g.seconds);
  }
  clips.speeds = speeds;
  return speeds;
}
