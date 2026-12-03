"use client";

import { useEffect, useRef, useState } from "react";

import * as THREE from "three";

export type ShelfBook = { slug: string; title: string; author: string; colour: string; progress: number };

function spineTexture(book: ShelfBook, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w * 4;
  c.height = h * 4;
  const g = c.getContext("2d")!;
  const base = new THREE.Color(book.colour);
  const grad = g.createLinearGradient(0, 0, c.width, 0);
  grad.addColorStop(0, `#${base.clone().multiplyScalar(0.7).getHexString()}`);
  grad.addColorStop(0.5, `#${base.getHexString()}`);
  grad.addColorStop(1, `#${base.clone().multiplyScalar(0.65).getHexString()}`);
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "rgba(255,226,160,0.9)";
  for (const y of [0.06, 0.08, 0.92, 0.94]) g.fillRect(0, c.height * y, c.width, c.height * 0.006);
  g.save();
  g.translate(c.width / 2, c.height / 2);
  g.rotate(-Math.PI / 2);
  g.fillStyle = "#fff4dc";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const size = Math.min(c.width * 0.42, 56);
  g.font = `700 ${size}px Georgia, 'Times New Roman', serif`;
  const t = book.title.length > 26 ? book.title.replace("Strange Case of ", "") : book.title;
  g.fillText(t, 0, -size * 0.25, c.height * 0.78);
  g.font = `400 ${size * 0.55}px Georgia, serif`;
  g.fillStyle = "rgba(255,244,220,0.8)";
  g.fillText(book.author, 0, size * 0.6, c.height * 0.7);
  g.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function woodTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#6b4426";
  g.fillRect(0, 0, 512, 64);
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `rgba(${40 + Math.random() * 30},${20 + Math.random() * 20},10,${0.15 + Math.random() * 0.2})`;
    g.beginPath();
    const y = Math.random() * 64;
    g.moveTo(0, y);
    g.bezierCurveTo(170, y + Math.random() * 8 - 4, 340, y + Math.random() * 8 - 4, 512, y);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

/**
 * The IllumReader library: an interactive Three.js bookshelf. Hover a book to pull
 * it out, click to start reading. Built procedurally so it loads fast on school laptops.
 */
export function Library3D({ books, onSelect }: { books: ShelfBook[]; onSelect: (slug: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<ShelfBook | null>(null);
  const select = useRef(onSelect);
  select.current = onSelect;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 2, 0.1, 100);
    camera.position.set(0, 0.55, 6.2);

    scene.add(new THREE.HemisphereLight(0xfff1dd, 0x2a1d3a, 0.9));
    const lamp = new THREE.SpotLight(0xffd9a0, 60, 20, Math.PI / 5, 0.6, 1.6);
    lamp.position.set(-2.5, 4, 4);
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024);
    scene.add(lamp);
    const fill = new THREE.PointLight(0x9db4ff, 8, 12);
    fill.position.set(3, 1.5, 3);
    scene.add(fill);

    const wood = woodTexture();
    const woodMat = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.75 });
    const shelfW = 5.4;
    const back = new THREE.Mesh(new THREE.BoxGeometry(shelfW + 0.4, 2.6, 0.1), new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.9 }));
    back.position.set(0, 0.55, -0.55);
    back.receiveShadow = true;
    scene.add(back);
    for (const y of [-0.62, 1.82]) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(shelfW + 0.4, 0.12, 1.1), woodMat);
      plank.position.set(0, y, 0);
      plank.receiveShadow = true;
      plank.castShadow = true;
      scene.add(plank);
    }
    for (const x of [-(shelfW / 2 + 0.15), shelfW / 2 + 0.15]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.56, 1.1), woodMat);
      side.position.set(x, 0.6, 0);
      side.castShadow = true;
      scene.add(side);
    }

    // Filler books for a full shelf, then the four readable books in the middle.
    const group = new THREE.Group();
    scene.add(group);
    const pages = new THREE.MeshStandardMaterial({ color: 0xf3ead6, roughness: 0.95 });
    const hits: THREE.Mesh[] = [];
    const filler = [0x5a3e6b, 0x2b4a5e, 0x6e3b2e, 0x3f5a44, 0x7a6a3a, 0x2e2e48, 0x5e2f3f];
    const start = -shelfW / 2 + 0.05;
    let x = start;
    const slots: ({ kind: "book"; book: ShelfBook } | { kind: "filler" })[] = [];
    const fillerCount = 5;
    for (let i = 0; i < fillerCount; i++) slots.push({ kind: "filler" });
    books.forEach((b) => slots.push({ kind: "book", book: b }));
    for (let i = 0; i < fillerCount + 1; i++) slots.push({ kind: "filler" });
    slots.forEach((slot, i) => {
      if (slot.kind === "filler") {
        const w = 0.16 + ((i * 37) % 10) / 100;
        const h = 1.45 + ((i * 53) % 30) / 100;
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.85), [pages, pages, pages, pages, new THREE.MeshStandardMaterial({ color: filler[i % filler.length], roughness: 0.7 }), pages]);
        m.position.set(x + w / 2, -0.56 + h / 2, -0.05);
        m.rotation.z = i === slots.length - 1 ? -0.18 : 0;
        m.castShadow = true;
        group.add(m);
        x += w + 0.015;
        return;
      }
      const w = 0.42, h = 2.0, d = 0.95;
      const cover = new THREE.MeshStandardMaterial({ color: slot.book.colour, roughness: 0.55 });
      const spine = new THREE.MeshStandardMaterial({ map: spineTexture(slot.book, 64, 300), roughness: 0.45 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [cover, cover, pages, pages, spine, pages]);
      m.position.set(x + w / 2, -0.56 + h / 2, 0);
      m.castShadow = true;
      m.userData = { book: slot.book, baseY: -0.56 + h / 2 };
      group.add(m);
      hits.push(m);
      x += w + 0.02;
    });
    group.position.x = -(start + x) / 2;

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 8.6 : 6.2;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2(9, 9);
    const look = new THREE.Vector2();
    let hovered: THREE.Mesh | null = null;
    const onMove = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      look.copy(pointer);
    };
    const onLeave = () => {
      pointer.set(9, 9);
      look.set(0, 0);
    };
    const onClick = () => {
      if (hovered) select.current((hovered.userData.book as ShelfBook).slug);
    };
    renderer.domElement.addEventListener("pointermove", onMove);
    renderer.domElement.addEventListener("pointerleave", onLeave);
    renderer.domElement.addEventListener("click", onClick);

    let raf = 0;
    const clock = new THREE.Clock();
    const frame = () => {
      const t = clock.getElapsedTime();
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(hits)[0]?.object as THREE.Mesh | undefined;
      if ((hit ?? null) !== hovered) {
        hovered = hit ?? null;
        setHover(hovered ? (hovered.userData.book as ShelfBook) : null);
        renderer.domElement.style.cursor = hovered ? "pointer" : "default";
      }
      for (const m of hits) {
        const target = m === hovered ? 1.0 : 0;
        m.position.z += (target - m.position.z) * (reduced ? 1 : 0.14);
        const lift = m === hovered ? 0.12 : 0;
        const baseY = m.userData.baseY as number;
        m.position.y += (baseY + lift - m.position.y) * (reduced ? 1 : 0.14);
        const tilt = m === hovered ? 0.35 : 0;
        m.rotation.y += (tilt - m.rotation.y) * 0.14;
      }
      if (!reduced) {
        camera.position.x += (look.x * 0.45 - camera.position.x) * 0.05;
        camera.position.y += (0.55 + look.y * 0.25 + Math.sin(t * 0.6) * 0.03 - camera.position.y) * 0.05;
      }
      camera.lookAt(0, 0.45, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerleave", onLeave);
      renderer.domElement.removeEventListener("click", onClick);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
            (m as THREE.MeshStandardMaterial).map?.dispose();
            m.dispose();
          }
        }
      });
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, [books]);

  return (
    <div className="relative">
      <div ref={host} className="h-[340px] w-full sm:h-[420px]" role="img" aria-label="A 3D bookshelf. Use the book list below to choose a book with the keyboard." />
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
        <p className={`rounded-full bg-[#1b1446]/85 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition-opacity ${hover ? "opacity-100" : "opacity-0"}`}>
          {hover ? `${hover.title} · ${hover.progress}% read · click to open` : " "}
        </p>
      </div>
    </div>
  );
}
