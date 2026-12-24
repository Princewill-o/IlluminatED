"use client";

import { useEffect, useRef, useState } from "react";

import * as THREE from "three";

import { planeModel } from "./plane3d";

/** Seconds: roll and climb, above the clouds, then down the Thames. */
const TAKE_OFF = 4.6, CRUISE = 4.4, APPROACH = 5, TOTAL = TAKE_OFF + CRUISE + APPROACH;
const CAPTION = ["Taking off from Terminal 1", "Cruising above the clouds", "Coming in over the Thames"];
const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

/** Your flight to London: three shots of the real 3D jet, cut together through cloud. */
export function PlaneCutscene({ onArrive }: { onArrive: () => void }) {
  const mount = useRef<HTMLDivElement>(null), veil = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null);
  const finish = useRef(onArrive);
  finish.current = onArrive;
  const [act, setAct] = useState(0);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let done = false;
    const arrive = () => { if (!done) { done = true; finish.current(); } };
    // With reduced motion, or without 3D, show the title for a moment and land.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { const t = setTimeout(arrive, 2200); return () => clearTimeout(t); }
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); }
    catch { const t = setTimeout(arrive, 2200); return () => clearTimeout(t); }
    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.1, 400);
    const sky = new THREE.Color("#8fcbf4");
    scene.background = sky; scene.fog = new THREE.Fog(sky, 60, 190);
    scene.add(new THREE.HemisphereLight("#ffffff", "#8fae86", 1.7));
    const sun = new THREE.DirectionalLight("#fff0d2", 2.6);
    sun.position.set(-14, 26, 18); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
    scene.add(sun, sun.target);

    const materials = new Map<string, THREE.MeshStandardMaterial>(), shapes: THREE.BufferGeometry[] = [];
    const mat = (colour: string) => { let m = materials.get(colour); if (!m) { m = new THREE.MeshStandardMaterial({ color: colour, flatShading: true, roughness: 0.9 }); materials.set(colour, m); } return m; };
    const keep = <T extends THREE.BufferGeometry>(g: T) => { shapes.push(g); return g; };
    const block = keep(new THREE.BoxGeometry(1, 1, 1)), puff = keep(new THREE.IcosahedronGeometry(1, 1)), cone = keep(new THREE.ConeGeometry(1, 1, 7));
    const put = (parent: THREE.Object3D, g: THREE.BufferGeometry, colour: string, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(g, mat(colour)); mesh.position.set(x, y, z); mesh.scale.set(w, h, d); mesh.receiveShadow = true; parent.add(mesh); return mesh;
    };
    /** Many copies of one shape in a single draw: [x, y, z, width, height, depth, colour]. */
    const many = (parent: THREE.Object3D, g: THREE.BufferGeometry, list: [number, number, number, number, number, number, string][]) => {
      const mesh = new THREE.InstancedMesh(g, mat("#ffffff"), list.length), at = new THREE.Object3D(), c = new THREE.Color();
      list.forEach(([x, y, z, w, h, d, colour], i) => { at.position.set(x, y, z); at.scale.set(w, h, d); at.updateMatrix(); mesh.setMatrixAt(i, at.matrix); mesh.setColorAt(i, c.set(colour)); });
      mesh.frustumCulled = false; parent.add(mesh); return mesh;
    };
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const plane = planeModel(); scene.add(plane.root);

    // Shot 1: the runway, the terminal and the fields beyond.
    const field = new THREE.Group();
    put(field, block, "#86bd63", 60, -0.3, 0, 520, 0.5, 260); put(field, block, "#59616f", 60, -0.04, 0, 420, 0.1, 13);
    for (const z of [-5.7, 5.7]) put(field, block, "#f5f3ea", 60, 0.02, z, 420, 0.03, 0.25);
    many(field, block, Array.from({ length: 46 }, (_, i) => [-120 + i * 9, 0.03, 0, 4.2, 0.03, 0.42, "#f5f3ea"]));
    many(field, puff, Array.from({ length: 92 }, (_, i) => [-120 + Math.floor(i / 2) * 9, 0.18, i % 2 ? 6.8 : -6.8, 0.16, 0.16, 0.16, "#ffd873"]));
    put(field, block, "#f3efe6", -8, 3, -34, 74, 6, 12); put(field, block, "#5f9fc4", -8, 3.4, -27.8, 70, 3.2, 0.4); put(field, block, "#2457cb", -8, 6.4, -33, 78, 0.8, 15);
    put(field, block, "#e8e2d5", 40, 8, -36, 4, 16, 4); put(field, block, "#38597a", 40, 17.4, -36, 7, 3, 7); put(field, block, "#2457cb", 40, 19.4, -36, 8, 0.8, 8);
    many(field, cone, Array.from({ length: 90 }, () => { const h = 3 + rnd() * 4; return [-110 + rnd() * 330, h / 2, -52 - rnd() * 50, 1.6 + rnd(), h, 1.6 + rnd(), rnd() < 0.5 ? "#4f8f4d" : "#64a356"]; }));

    // Shot 2: a sea of cloud.
    const clouds = new THREE.Group();
    const cloudList: [number, number, number, number, number, number, string][] = [];
    for (let i = 0; i < 70; i++) { const x = -90 + rnd() * 240, z = -80 + rnd() * 130, s = 3 + rnd() * 6; for (let k = 0; k < 3; k++) cloudList.push([x + (k - 1) * s * 0.9, -9 - rnd() * 5, z + rnd() * 3, s * (0.8 + rnd() * 0.5), s * 0.45, s * 0.8, k === 1 ? "#ffffff" : "#eef5fc"]); }
    many(clouds, puff, cloudList);

    // Shot 3: London from the air, with the river running down the middle.
    const city = new THREE.Group();
    put(city, block, "#9dbf86", 60, -0.4, 0, 420, 0.5, 260);
    const river = keep(new THREE.PlaneGeometry(340, 1, 90, 1)), rp = river.getAttribute("position");
    const bend = (x: number) => Math.sin(x * 0.045) * 9 + Math.sin(x * 0.017) * 6;
    for (let i = 0; i < rp.count; i++) rp.setXYZ(i, rp.getX(i) + 60, 0, bend(rp.getX(i) + 60) + (rp.getY(i) > 0 ? -7 : 7));
    river.computeVertexNormals(); const water = new THREE.Mesh(river, mat("#4d9fd0")); water.position.y = -0.08; water.material.side = THREE.DoubleSide; city.add(water);
    const walls = ["#e8d9bf", "#d8a988", "#c98468", "#dfe4ec", "#b9c7d8", "#f0e6d2", "#a9b9cd"], homes: [number, number, number, number, number, number, string][] = [], roofs: typeof homes = [];
    for (let x = -60; x < 200; x += 6) for (let z = -66; z < 66; z += 6) {
      const px = x + rnd() * 2, pz = z + rnd() * 2;
      if (Math.abs(pz - bend(px)) < 11 || rnd() < 0.22) continue;
      const tall = Math.hypot(px - 118, pz + 26) < 24 ? 10 + rnd() * 16 : 1.6 + rnd() * 3.4, w = 3 + rnd() * 1.6;
      homes.push([px, tall / 2, pz, w, tall, 3 + rnd() * 1.6, tall > 8 ? walls[3 + Math.floor(rnd() * 2) * 3] : walls[Math.floor(rnd() * walls.length)]]);
      if (tall < 8) roofs.push([px, tall + 0.18, pz, w + 0.3, 0.4, 3.6, rnd() < 0.5 ? "#7c5145" : "#5e6a7c"]);
    }
    many(city, block, homes); many(city, block, roofs);
    many(city, puff, Array.from({ length: 70 }, () => { const x = -50 + rnd() * 240, z = bend(x) + (rnd() < 0.5 ? -9.4 : 9.4), s = 0.8 + rnd() * 0.7; return [x, s * 0.9, z, s, s, s, "#5b9a55"]; }));
    // Landmarks: the clock tower, the big wheel and a bridge.
    { const x = 66, z = bend(66) - 13; put(city, block, "#d9b777", x, 6, z, 2.4, 12, 2.4); put(city, block, "#f7f3e4", x, 11, z, 2.7, 2.2, 2.7); put(city, cone, "#4e6a5c", x, 14.8, z, 1.9, 5, 1.9); put(city, block, "#d9b777", x - 9, 2.4, z, 14, 4.8, 3.6); }
    const wheel = new THREE.Group(); { const x = 82; wheel.position.set(x, 9.4, bend(x) + 12); wheel.rotation.order = "YXZ"; wheel.rotation.y = 1.05; const rim = new THREE.Mesh(keep(new THREE.TorusGeometry(8, 0.24, 6, 36)), mat("#f5f7fb")); wheel.add(rim); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; put(wheel, puff, "#cfe6f5", Math.cos(a) * 8.5, Math.sin(a) * 8.5, 0, 0.55, 0.55, 0.55); if (i % 2 === 0) { const s = put(wheel, block, "#dfe6ee", 0, 0, 0, 16, 0.07, 0.07); s.rotation.z = a; } } city.add(wheel); }
    { const x = 128, z = bend(128); for (const side of [-4, 4]) { put(city, block, "#e3d6bd", x, 4.5, z + side, 3, 9, 2.4); put(city, cone, "#5d7488", x, 10.4, z + side, 1.9, 3, 1.9); } put(city, block, "#5aa0cf", x, 2.2, z, 2, 0.5, 26); put(city, block, "#5aa0cf", x, 6.6, z, 1, 0.5, 8); }
    many(city, puff, Array.from({ length: 24 }, (_, i) => [-40 + rnd() * 230, 24 + rnd() * 8, (i % 2 ? 1 : -1) * (30 + rnd() * 34), 4 + rnd() * 3, 1.3, 2.5, "#ffffff"]));
    scene.add(field, clouds, city);

    const fit = () => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h); camera.aspect = w / Math.max(1, h); camera.fov = w < h ? 58 : 36; camera.updateProjectionMatrix(); };
    fit(); const watch = new ResizeObserver(fit); watch.observe(host);
    let t = 0, last = performance.now(), raf = 0, shot = -1;
    const p = plane.root, aim = new THREE.Vector3();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      const next = t < TAKE_OFF ? 0 : t < TAKE_OFF + CRUISE ? 1 : 2;
      if (next !== shot) { shot = next; field.visible = shot === 0; clouds.visible = shot === 1; city.visible = shot === 2; setAct(shot); }
      if (shot === 0) {
        const s = t, x = -34 + s * s * 4.6, lift = smooth((s - 2.2) / 2.6), y = lift * lift * 15;
        p.position.set(x, y, 0); p.rotation.set(0, 0, smooth((s - 1.9) / 1) * 0.24);
        plane.update(dt, 1, 1 - smooth((s - 3.2) / 1));
        camera.position.set(x + 11 - s * 4.4, 1.7 + y * 0.35, 17 - s * 0.8); aim.set(x + 0.5, y + 1.7, 0);
      } else if (shot === 1) {
        const s = t - TAKE_OFF, sway = Math.sin(s * 1.1);
        p.position.set(s * 9, sway * 0.35, 0); p.rotation.set(sway * 0.05, 0, 0.02 + sway * 0.015);
        plane.update(dt, 0.8, 0);
        const a = 0.95 - s * 0.34; camera.position.set(p.position.x + Math.sin(a) * 19, 4.6 - s * 0.35, Math.cos(a) * 19); aim.set(p.position.x, 1.4, 0);
      } else {
        const s = t - TAKE_OFF - CRUISE, x = 6 + s * 17, z = bend(x) * 0.7;
        const y = 27 - smooth(s / APPROACH) * 13, heading = Math.atan2(bend(x + 6) - bend(x), 6) * 0.7;
        p.position.set(x, y, z); p.rotation.set(heading * 0.5, -heading, -0.05, "YXZ");
        plane.update(dt, 0.45, smooth((s - 1.4) / 1.2)); wheel.rotation.z += dt * 0.25;
        camera.position.set(x - 21, y + 7.5 - s * 0.4, z + 9 - s * 1.6); aim.set(x + 13, y - 3.6, z);
      }
      camera.lookAt(aim);
      sun.position.set(p.position.x - 14, p.position.y + 26, p.position.z + 18); sun.target.position.copy(p.position);
      // Cloud washes over each cut, and the last shot fades out as you land.
      const cut = Math.max(...[0, TAKE_OFF, TAKE_OFF + CRUISE, TOTAL].map((at) => 1 - Math.abs(t - at) / 0.42));
      if (veil.current) veil.current.style.opacity = String(smooth(cut));
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, t / TOTAL)})`;
      renderer.render(scene, camera);
      if (t >= TOTAL) { cancelAnimationFrame(raf); arrive(); }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      done = true; cancelAnimationFrame(raf); watch.disconnect(); plane.dispose();
      shapes.forEach((g) => g.dispose()); materials.forEach((m) => m.dispose());
      scene.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose(); });
      renderer.dispose(); renderer.debug.checkShaderErrors = false; renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100012] overflow-hidden bg-[#8fcbf4] text-white">
      <div ref={mount} className="absolute inset-0" aria-hidden />
      <div ref={veil} className="pointer-events-none absolute inset-0 bg-white" style={{ opacity: 0 }} aria-hidden />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0c1730]/85 to-transparent px-5 pt-24 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-10">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-4">
          <div role="status">
            <p className="text-3xl font-extrabold tracking-tight sm:text-5xl">Next stop, London</p>
            <p className="mt-2 text-base text-white/85">Flight IL101. {CAPTION[act]}.</p>
          </div>
          <button type="button" onClick={() => finish.current()} className="min-h-11 rounded-xl bg-white px-5 font-extrabold text-[#14233b]">Skip</button>
        </div>
        <div className="mx-auto mt-4 h-1 max-w-5xl overflow-hidden rounded-full bg-white/25"><div ref={bar} className="h-full origin-left bg-[#ffcf4a]" style={{ transform: "scaleX(0)" }} /></div>
      </div>
    </div>
  );
}
