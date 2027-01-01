"use client";

// Adapted from @jahed's Ai chat input supplied with the project.
import * as React from "react";
import { useState, useRef, useEffect } from "react";

import Link from "next/link";

import {
  ArrowUp,
  ChevronDown,
  Crown,
  LockKeyhole,
  Paperclip,
  Square,
  Zap,
} from "lucide-react";

import { modes, type ChatMode } from "@/lib/tiggy-chat";
import { cn } from "@/lib/utils";
function MorphingText({ text }: { text: string }) {
  const [width, setWidth] = useState<number | "auto">("auto");
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (spanRef.current) {
      setWidth(spanRef.current.offsetWidth);
    }
  }, [text]);

  return (
    <span
      className="relative inline-flex items-center justify-center overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.275)]"
      style={{ width }}
    >
      <span ref={spanRef} className="invisible px-1 whitespace-nowrap">
        {text}
      </span>
      <span
        key={text}
        className="animate-in fade-in zoom-in-95 absolute inset-0 flex items-center justify-center whitespace-nowrap duration-300"
      >
        {text}
      </span>
    </span>
  );
}
export interface PromptInputProps {
  value: string;
  onChange: (s: string) => void;
  onSubmit: (value: string, mode: ChatMode) => void;
  onStop: () => void;
  onFile: (file: File) => void;
  premium: boolean;
  busy: boolean;
  disabled: boolean;
  placeholder?: string;
  className?: string;
}
export const PromptInput = React.forwardRef<HTMLDivElement, PromptInputProps>(
  (
    {
      value,
      onChange,
      onSubmit,
      onStop,
      onFile,
      premium,
      busy,
      disabled,
      placeholder = "Ask Tiggy a study question…",
      className,
    },
    ref,
  ) => {
    const [mode, setMode] = useState<ChatMode>("Normal");
    const [open, setOpen] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const menu = useRef<HTMLDivElement>(null),
      area = useRef<HTMLTextAreaElement>(null),
      files = useRef<HTMLInputElement>(null);
    useEffect(() => {
      const el = area.current;
      if (el) {
        el.style.height = "auto";
        el.style.height = Math.min(172, Math.max(56, el.scrollHeight)) + "px";
      }
    }, [value]);
    useEffect(() => {
      if (!open) return;
      const outside = (e: PointerEvent) => {
        if (!menu.current?.contains(e.target as Node)) setOpen(false);
      };
      const escape = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setOpen(false);
          menu.current?.querySelector("button")?.focus();
        }
      };
      document.addEventListener("pointerdown", outside);
      document.addEventListener("keydown", escape);
      return () => {
        document.removeEventListener("pointerdown", outside);
        document.removeEventListener("keydown", escape);
      };
    }, [open]);
    const handleSubmit = () => {
      if (!value.trim() || disabled || busy) return;
      setOpen(false);
      onSubmit(value.trim(), mode);
    };
    return (
      <div
        ref={ref}
        className={cn(
          "composer",
          expanded && "expanded",
          mode === "Fastest" && "boost",
          className,
        )}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!busy && !disabled && e.dataTransfer.files[0])
            onFile(e.dataTransfer.files[0]);
        }}
      >
        <textarea
          ref={area}
          value={value}
          rows={1}
          maxLength={800}
          onFocus={() => setExpanded(true)}
          onBlur={() => setExpanded(false)}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          aria-label="Prompt"
          placeholder={placeholder}
          disabled={busy || disabled}
          className="block w-full resize-none bg-transparent px-2 py-3 text-base outline-none"
        />
        <input
          type="file"
          ref={files}
          hidden
          accept=".pdf,.pptx,.docx,.md,.txt"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) onFile(f);
          }}
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Attach study document"
            title="Attach PDF, Word, PowerPoint or text"
            className="circle"
            disabled={busy || disabled}
            onClick={() => files.current?.click()}
          >
            <Paperclip size={19} />
          </button>
          <div ref={menu} className="relative">
            <button
              type="button"
              disabled={busy}
              aria-expanded={open}
              className={cn("picker", mode === "Fastest" && "glow")}
              onClick={() => setOpen(!open)}
            >
              {mode === "Fastest" ? <Crown size={16} /> : <Zap size={16} />}
              <MorphingText text={mode} />
              <ChevronDown size={15} />
            </button>
            {open && (
              <div className="modes" role="group" aria-label="Response modes">
                {Object.entries(modes).map(([name, details]) => {
                  const locked = name === "Fastest" && !premium;
                  return (
                    <button
                      type="button"
                      key={name}
                      disabled={locked}
                      aria-pressed={mode === name}
                      className={cn(name === "Fastest" && "glow")}
                      onClick={() => {
                        setMode(name as ChatMode);
                        setOpen(false);
                        area.current?.focus();
                      }}
                    >
                      <span>
                        <b>{name}</b>
                        <small>{details.label}</small>
                      </span>
                      {name === "Fastest" && (
                        <span className="flex items-center gap-1 text-xs font-bold">
                          {locked ? (
                            <LockKeyhole size={14} />
                          ) : (
                            <Crown size={14} />
                          )}
                          Premium
                        </span>
                      )}
                    </button>
                  );
                })}
                {!premium && (
                  <Link
                    href="/pricing#plans"
                    className="block py-2 text-center text-sm underline"
                  >
                    View plans
                  </Link>
                )}
              </div>
            )}
          </div>
          {value.length > 650 && <small>{value.length}/800</small>}
          <button
            type="button"
            className="circle send ml-auto"
            disabled={!busy && (disabled || !value.trim())}
            aria-label={busy ? "Stop response" : "Send message"}
            onClick={busy ? onStop : handleSubmit}
          >
            {busy ? (
              <Square size={16} fill="currentColor" />
            ) : (
              <ArrowUp size={21} />
            )}
          </button>
        </div>
      </div>
    );
  },
);
PromptInput.displayName = "PromptInput";
