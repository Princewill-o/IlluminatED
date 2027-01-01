"use client";

import { useEffect, useRef } from "react";

import { drawCampus } from "./campus-flight";

import type { TiggyAction } from "@/components/tiggy";

export function PaperPortrait({
  action,
  label,
}: {
  action: TiggyAction;
  label: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const face = canvas.closest<HTMLElement>("[data-pose]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (canvas.clientWidth < 90 && action !== "feeding") {
      canvas.width = 156;
      canvas.height = 198;
    }
    const start = performance.now();
    let frame = 0,
      visible = false,
      last = -100;
    const position =
      action === "read" || action === "think"
        ? 0.62
        : action === "graduate" || action === "celebrate"
          ? 1
          : 0.29;
    function draw(now: number) {
      if (!ctx || !visible) return;
      if (now - last >= 31 || reduced.matches) {
        const mouth = reduced.matches
          ? 0
          : Number(face?.style.getPropertyValue("--mouth") || 0);
        drawCampus(ctx, position, reduced.matches ? 0 : (now - start) / 1000, {
          action,
          mouth,
        });
        last = now;
      }
      if (!reduced.matches) frame = requestAnimationFrame(draw);
    }
    function restart() {
      cancelAnimationFrame(frame);
      last = -100;
      if (visible) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    observer.observe(canvas);
    reduced.addEventListener("change", restart);
    return () => {
      visible = false;
      observer.disconnect();
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", restart);
    };
  }, [action]);
  return (
    <canvas
      ref={ref}
      width={action === "feeding" ? 880 : 520}
      height={660}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={!label}
      className="block w-full rounded-xl"
    />
  );
}
