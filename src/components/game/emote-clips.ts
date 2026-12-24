import * as THREE from "three";

import type { Build, PeopleKit } from "./people-kit";

import { type Bone, EMOTE_LIST, type Emote, MOVES, emoteClip } from "@/game/core/emotes";

const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), FPS = 24;
const BY_CLIP = new Map<string, Emote>([...EMOTE_LIST, ...MOVES].map((e) => [emoteClip(e.id), e]));

/**
 * Turns an emote's poses into an animation for one build. Every pose is a turn away from standing,
 * about the character's own axes, carried down from the hips: the same sums as the kit's
 * hand-posed clips in scripts/characters/people_clips.py, done in the browser when first needed.
 */
function makeClip(kit: PeopleKit, idle: THREE.AnimationClip, emote: Emote) {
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
    const a = emote.keys[k], b = emote.keys[k + 1] ?? a, span = b[0] - a[0], u = span > 0 ? Math.min(1, (t - a[0]) / span) : 0, s = u * u * (3 - 2 * u);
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
  return new THREE.AnimationClip(emoteClip(emote.id), end, [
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
