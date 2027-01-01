"use client";

import Image from "next/image";

import { motion, useReducedMotion } from "motion/react";

import { PaperPortrait } from "@/components/site/paper-portrait";
import { cn } from "@/lib/utils";

export const TIGGY_ACTIONS = {
  wave: "waving hello",
  talk: "explaining your answer",
  listen: "listening to your question",
  read: "reading",
  graduate: "in a graduation cap",
  celebrate: "celebrating",
  time: "with a stopwatch",
  search: "searching with a magnifying glass",
  think: "thinking",
  feeding: "turning notes into a steak and eating it",
} as const;

export type TiggyAction = keyof typeof TIGGY_ACTIONS;

export function Tiggy({
  action = "wave",
  paper = false,
  say,
  sayClassName,
  className,
  priority,
  sizes = "(min-width: 1024px) 360px, 40vw",
  alt,
  label,
}: {
  action?: TiggyAction;
  paper?: boolean;
  /** Optional speech bubble. */
  say?: string;
  /** Position the bubble, e.g. "left-[80%] top-[10%]". */
  sayClassName?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  /** Pass "" when the image is purely decorative. */
  alt?: string;
  /** Same as alt. */
  label?: string;
}) {
  const reduce = useReducedMotion();
  const text = alt ?? label ?? "Tiggy the lion " + TIGGY_ACTIONS[action];
  return (
    <span className={cn("relative block", className)}>
      {paper || action === "listen" || action === "talk" ? (
        <PaperPortrait action={action} label={text} />
      ) : (
        <picture
          className={cn(
            "relative block overflow-hidden rounded-xl",
            action === "feeding" ? "aspect-[4/3]" : "aspect-[104/132]",
          )}
        >
          <source
            media="(prefers-reduced-motion: reduce)"
            srcSet={`/tiggy-study/${action}.png`}
          />
          <Image
            src={`/tiggy-study/${action}.webp`}
            alt={text}
            fill
            unoptimized
            sizes={sizes}
            priority={priority}
            className="object-contain [image-rendering:pixelated]"
          />
        </picture>
      )}
      {say && (
        <motion.span
          initial={reduce ? false : { opacity: 0, scale: 0.8, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            delay: 0.35,
            type: "spring",
            stiffness: 240,
            damping: 16,
          }}
          className={cn(
            "bg-card text-foreground absolute top-0 left-full z-10 w-max max-w-[14rem] rounded-2xl rounded-bl-sm border px-3.5 py-2 text-sm leading-snug font-medium shadow-md",
            sayClassName,
          )}
        >
          {say}
        </motion.span>
      )}
    </span>
  );
}
