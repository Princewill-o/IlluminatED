"use client";

import { useEffect, useRef } from "react";

/** A muted, looping screen recording of the product. Plays only while on screen. */
export function ShowcaseVideo({ name, label, priority = false }: { name: string; label: string; priority?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? void v.play().catch(() => {}) : v.pause()), { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <figure className="overflow-hidden rounded-[22px] border border-black/10 bg-[#0f0e24] shadow-[0_30px_80px_-30px_rgba(20,16,60,0.55)] dark:border-white/10">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5" aria-hidden>
        <span className="size-2.5 rounded-full bg-[#ff5f57]" /><span className="size-2.5 rounded-full bg-[#febc2e]" /><span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 truncate text-xs text-white/50">illumed.co.uk</span>
      </div>
      <video ref={ref} className="block aspect-[16/10] w-full bg-white object-cover object-top" src={`/videos/${name}.mp4`} poster={`/videos/${name}.jpg`} muted loop playsInline preload={priority ? "auto" : "metadata"} aria-label={label} controls={false} />
      <figcaption className="sr-only">{label}: a screen recording of the product in use.</figcaption>
    </figure>
  );
}
