"use client";

import type { MusicScene } from "./music";

/** Locally hosted CC0 recordings; provenance and original notices are in /audio/credits.json. */
const TRACKS: Record<MusicScene, string> = {
  city: "track-3", nature: "track-1", home: "track-0", study: "track-0",
  station: "track-4", journey: "track-2", arcade: "track-3", quiet: "track-1",
  university: "track-4", work: "track-4", shop: "track-3",
};
/**
 * Which copy of a recording this device can use. Older iPhones can't play .ogg at all, and no iPhone
 * lets a page set the volume, so those get a copy that was made quiet to begin with.
 */
function recordingFor(audio: HTMLAudioElement) {
  let fixed = false;
  try { const before = audio.volume; audio.volume = 0.5; fixed = audio.volume !== 0.5; audio.volume = before; } catch { fixed = true; }
  const ogg = !audio.canPlayType || audio.canPlayType('audio/ogg; codecs="vorbis"') !== "";
  return { fixed, url: (name: string) => `/audio/${name}${fixed ? "-soft.m4a" : ogg ? ".ogg" : ".m4a"}` };
}

/** iPhones and iPads: loudness belongs to the side buttons, so a slider here would do nothing. */
export function volumeIsFixed() {
  try { return recordingFor(new Audio()).fixed; } catch { return false; }
}

export function createRecordedMusic() {
  const audio = new Audio();
  const recording = recordingFor(audio);
  audio.loop = true;
  audio.preload = "none";
  let enabled = false;
  let closed = false;
  let track = "";
  return {
    scene(scene: MusicScene) {
      const next = recording.url(TRACKS[scene]);
      if (closed || next === track) return;
      track = next;
      audio.pause();
      audio.src = track;
      if (enabled && !document.hidden) void audio.play().catch(() => {});
    },
    /** Play a named track directly (the in-car radio). */
    track(name: string) {
      const next = recording.url(name);
      if (closed || next === track) return;
      track = next;
      audio.pause();
      audio.src = track;
      if (enabled && !document.hidden) void audio.play().catch(() => {});
    },
    volume(level: number) { if (recording.fixed) audio.muted = level <= 0; else audio.volume = Math.max(0, Math.min(1, level)); },
    async active(value: boolean) {
      enabled = value;
      if (closed) return;
      if (value && !document.hidden) { if (audio.paused !== false) await audio.play(); } else audio.pause();
    },
    suspend() { audio.pause(); },
    dispose() { closed = true; enabled = false; audio.pause(); audio.removeAttribute("src"); audio.load(); },
  };
}
