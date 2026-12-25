"use client";

import { useEffect, useRef, useState } from "react";

import { Music2, VolumeX } from "lucide-react";

import type { MusicScene } from "../music";
import { createRecordedMusic as createMusic, volumeIsFixed } from "../recorded-music";
import { HudSlot } from "./hud";

const KEY = "illuminated-music";
const STARTS = ["pointerdown", "pointerup", "touchend", "click", "keydown", "illumed:audio-resume"] as const;
const LABELS: Record<MusicScene, string> = { city: "City grooves", nature: "Highland air", home: "Home comforts", study: "Quiet focus", station: "Platform pulse", journey: "Window seat", arcade: "Playtime", quiet: "A moment of calm", university: "Next chapter", work: "Finding your rhythm", shop: "Afternoon browse" };

/** `station` is the in-car radio: a track id, "off" for silence, or null to follow the scene. */
export function SceneMusic({ scene, station = null }: { scene: MusicScene; station?: string | null }) {
  const engine = useRef<ReturnType<typeof createMusic> | null>(null);
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const settings = useRef({ enabled: true, volume: 0.25 });
  const [enabled, setEnabled] = useState(true);
  const [volume, setVolume] = useState(0.25);
  const [open, setOpen] = useState(false);
  const [fixed, setFixed] = useState(false);
  useEffect(() => setFixed(volumeIsFixed()), []);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (saved && typeof saved.enabled === "boolean" && Number.isFinite(saved.volume)) {
        settings.current = { enabled: saved.enabled, volume: Math.max(0, Math.min(1, saved.volume)) };
        setEnabled(settings.current.enabled); setVolume(settings.current.volume);
      }
    } catch { /* Use quiet defaults if storage is unavailable. */ }
    const start = () => {
      if (!settings.current.enabled || document.hidden || stationRef.current === "off") return;
      try {
        if (!engine.current) {
          engine.current = createMusic();
          if (stationRef.current && stationRef.current !== "off") engine.current.track(stationRef.current); else engine.current.scene(sceneRef.current);
          engine.current.volume(settings.current.volume);
        }
        void engine.current.active(true).catch(() => {});
      } catch { /* Audio may be unavailable in this browser. */ }
    };
    const visibility = () => { if (document.hidden) engine.current?.suspend(); else start(); };
    // iPhones only allow sound once a finger lifts, so the start of a touch is not enough. The app
    // sends its own event when you come back to it, because the page never notices it was paused.
    for (const type of STARTS) window.addEventListener(type, start);
    start();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      for (const type of STARTS) window.removeEventListener(type, start);
      document.removeEventListener("visibilitychange", visibility);
      engine.current?.dispose(); engine.current = null;
    };
  }, []);
  const stationRef = useRef(station);
  stationRef.current = station;
  useEffect(() => {
    const e = engine.current;
    if (!e) return;
    if (station === "off") { e.suspend(); return; }
    if (station) e.track(station); else e.scene(scene);
    if (settings.current.enabled) void e.active(true).catch(() => {});
  }, [scene, station]);
  const update = (on: boolean, level: number) => {
    settings.current = { enabled: on, volume: level };
    setEnabled(on); setVolume(level);
    try {
      if (on && !engine.current) { engine.current = createMusic(); engine.current.scene(scene); }
      engine.current?.volume(level);
      void engine.current?.active(on).catch(() => {});
      localStorage.setItem(KEY, JSON.stringify(settings.current));
    } catch { /* Controls remain usable without audio or storage access. */ }
  };
  return (
    <HudSlot area="tr-tools" order={3} className="static">
      <button type="button" onClick={() => setOpen(value => !value)} aria-label="Music settings" aria-expanded={open} aria-controls="scene-music-settings" title="Music" className="hud-btn">
        {enabled && volume > 0 ? <Music2 className="size-[18px]" aria-hidden /> : <VolumeX className="size-[18px]" aria-hidden />}
      </button>
      {open && <section id="scene-music-settings" aria-label="Music settings" className="hud-pop top-[calc(100%+8px)] right-0 w-60 p-4">
        <p className="text-sm font-bold">{LABELS[scene]}</p>
        <p className="mt-1 text-xs text-[#5b6980]">Instrumental recordings · CC0</p>
        <button type="button" aria-pressed={enabled} onClick={() => update(!enabled, volume)} className="mt-3 min-h-11 w-full rounded-xl bg-[#2457cb] px-3 text-xs font-bold text-white">{enabled ? "Mute music" : "Play music"}</button>
        {fixed ? <p className="mt-3 text-xs text-[#5b6980]">Use the buttons on the side of your phone to change how loud it is.</p> : <label className="mt-3 block text-xs">Music volume · {Math.round(volume * 100)}%
          <input type="range" min="0" max="1" step="0.05" value={volume} onChange={event => update(enabled, Number(event.target.value))} className="mt-2 min-h-6 w-full accent-[#2457cb]" />
        </label>}
      </section>}
    </HudSlot>
  );
}
