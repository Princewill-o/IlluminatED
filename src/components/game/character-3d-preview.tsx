"use client";

import { useEffect, useRef, useState } from "react";

import Image from "next/image";

import * as THREE from "three";

import { buildCharacter, type Character3D } from "./char3d";

import { blockyThumbnail } from "@/game/core/adventurers";
import type { Avatar } from "@/game/core/cosmetics";

export type CharacterAnimation = "idle" | "walk" | "run" | "jump" | "wave" | "cheer" | "dance" | "look" | "climb" | `emote:${string}`;

/**
 * The Locker stage: your exact 3D character (same model as in the world),
 * on a turntable. Drag to spin; walk and wave play the real animations.
 */
export function Character3DPreview({
  avatar,
  clip,
  facing,
  className,
  workplaceLogo = null,
  focus = "full",
}: {
  avatar: Avatar;
  clip: CharacterAnimation;
  facing: "S" | "N" | "E" | "W";
  className?: string;
  workplaceLogo?: string | null;
  /** Moves the camera in to the head while you change hair and faces. */
  focus?: "full" | "head";
}) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const state = useRef<{
    char: Character3D | null;
    spin: number;
    drag: number | null;
    clip: string;
    focus: "full" | "head";
    /** 1 = just changed something: a little hop of the turntable. */
    pop: number;
    /** A new character needs its clip started. */
    fresh: boolean;
    stage: THREE.Group | null;
  }>({ char: null, spin: 0, drag: null, clip, focus, pop: 0, fresh: false, stage: null });
  state.current.clip = clip;
  state.current.focus = focus;
  const key = JSON.stringify(avatar);

  useEffect(() => {
    state.current.spin = { S: 0, E: Math.PI / 2, N: Math.PI, W: -Math.PI / 2 }[
      facing
    ];
  }, [facing]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    setFailed(false);
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    camera.position.set(0, 1.25, 4.4);
    camera.lookAt(0, 0.62, 0);
    scene.add(new THREE.HemisphereLight("#ffffff", "#b7c3dd", 1.8));
    const lamp = new THREE.DirectionalLight("#fff4e4", 1.6);
    lamp.position.set(2, 4, 3);
    lamp.castShadow = true;
    scene.add(lamp);
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(0.75, 40),
      new THREE.ShadowMaterial({ opacity: 0.22 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const turntable = new THREE.Group();
    scene.add(turntable);
    const previewState = state.current;
    previewState.stage = turntable;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const eye = new THREE.Vector3(0, 0.95, 3.5), look = new THREE.Vector3(0, 0.64, 0), wantEye = new THREE.Vector3(), wantLook = new THREE.Vector3();
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const down = (e: PointerEvent) => {
      state.current.drag = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (state.current.drag === null) return;
      state.current.spin += (e.clientX - state.current.drag) * 0.012;
      state.current.drag = e.clientX;
    };
    const up = () => (state.current.drag = null);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("lostpointercapture", up);
    let raf = 0;
    let last = performance.now();
    let played = "";
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = state.current;
      if (st.char) {
        const want = st.clip;
        if (want !== played || st.fresh) {
          st.fresh = false;
          st.char.play(want);
          played = want;
        }
        st.char.update(dt, still.matches);
      }
      // Lean in for hair and faces, step back for clothes.
      if (st.focus === "head") { wantEye.set(0, 1.02, 2.5); wantLook.set(0, 0.92, 0); } else { wantEye.set(0, 0.9, 3.45); wantLook.set(0, 0.62, 0); }
      const ease = still.matches ? 1 : 1 - Math.exp(-dt * 7);
      camera.position.copy(eye.lerp(wantEye, ease)); camera.lookAt(look.lerp(wantLook, ease));
      st.pop = Math.max(0, st.pop - dt * 3.2);
      const hop = still.matches ? 0 : Math.sin(st.pop * Math.PI);
      turntable.scale.set(1 + hop * 0.04, 1 - hop * 0.05, 1 + hop * 0.04);
      turntable.rotation.y +=
        (st.spin - turntable.rotation.y) * Math.min(1, dt * 8);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      previewState.char?.dispose();
      previewState.char = null;
      previewState.stage = null;
      floor.geometry.dispose(); floor.material.dispose();
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("lostpointercapture", up);
      renderer.dispose();
      // A shader still compiling must not be checked against a context that has gone.
      renderer.debug.checkShaderErrors = false;
      renderer.forceContextLoss();
      el.removeChild(renderer.domElement);
    };
  }, [retry]);

  // Changing clothes swaps the character on the stage; the renderer stays, so it is instant.
  useEffect(() => {
    let alive = true;
    const st = state.current;
    buildCharacter(JSON.parse(key) as Avatar, 1.25, workplaceLogo).then(
      (c) => {
        if (!alive || !st.stage) { c.dispose(); return; }
        st.char?.dispose();
        st.stage.add(c.object);
        if (st.char) st.pop = 1;
        st.char = c; st.fresh = true;
        setReady(true);
      },
      () => { if (alive) setFailed(true); },
    );
    return () => { alive = false; };
  }, [key, workplaceLogo, retry]);

  return (
    <div
      ref={host}
      className={`relative ${className ?? ""}`}
      style={{ touchAction: "pan-y", cursor: "grab" }}
      aria-label="Your character in 3D. Drag to turn."
      role="img"
    >
      {!ready && <Image src={blockyThumbnail(avatar.head)} alt="" fill sizes="340px" className="pointer-events-none object-contain p-5" priority />}
      {!ready && <div className="absolute inset-x-3 top-2 z-10 text-center text-xs font-bold text-[#13203a]" role="status">{failed ? <>3D preview unavailable. <button type="button" onClick={()=>setRetry(n=>n+1)} className="underline">Try again</button></> : 'Loading your character…'}</div>}
    </div>
  );
}
