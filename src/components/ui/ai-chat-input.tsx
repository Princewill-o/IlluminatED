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
  Plus,
  Mic,
  X,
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
  voice: {
    supported: boolean;
    status: string;
    bars: React.RefObject<HTMLDivElement | null>;
    start: (mode: ChatMode) => void;
    finish: () => void;
    cancel: () => void;
  };
  value: string;
  onChange: (s: string) => void;
  onSubmit: (value: string, mode: ChatMode) => void;
  onStop: () => void;
  onFile: (file: File) => void;
  local?: boolean;
  attached: boolean;
  premium: boolean;
  busy: boolean;
  disabled: boolean;
  placeholder?: string;
  className?: string;
}
export const PromptInput = React.forwardRef<HTMLDivElement, PromptInputProps>(
  (
    {
      voice,
      value,
      onChange,
      onSubmit,
      onStop,
      onFile,
      attached,
      local,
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
    const [focused, setFocused] = useState(false);
    const listening = !!voice.status;
    const mic = voice.supported && !listening && !busy && !value.trim();
    const expanded =
      listening || focused || open || !!value || attached || busy;
    const [height, setHeight] = useState(56);
    const menu = useRef<HTMLDivElement>(null),
      area = useRef<HTMLTextAreaElement>(null),
      files = useRef<HTMLInputElement>(null);
    React.useLayoutEffect(() => {
      const el = area.current;
      if (!el) return;
      const resize = () => {
        const old = el.style.height;
        el.style.height = "0px";
        setHeight(Math.min(172, Math.max(56, el.scrollHeight)));
        el.style.height = old;
      };
      resize();
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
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
      if (listening || !value.trim() || disabled || busy) return;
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
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setFocused(false);
            setOpen(false);
          }
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!listening && !busy && !disabled && e.dataTransfer.files[0])
            onFile(e.dataTransfer.files[0]);
        }}
      >
        <div
          className="writing-area"
          style={{ height: expanded ? height : 42 }}
        >
          <textarea
            ref={area}
            onFocus={() => setFocused(true)}
            value={value}
            rows={1}
            maxLength={800}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && !value && !attached && !open)
                e.currentTarget.blur();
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
            placeholder={expanded ? placeholder : "Ask Tiggy…"}
            disabled={listening || busy || disabled}
            className="block w-full resize-none bg-transparent px-2 py-3 text-base outline-none"
          />
        </div>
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
        <div
          className="prompt-actions"
          inert={!expanded || listening}
          hidden={listening}
        >
          <button
            type="button"
            aria-label="Attach study document"
            title="Attach PDF, Word, PowerPoint or text"
            className="circle"
            disabled={listening || busy || disabled}
            onClick={() => files.current?.click()}
          >
            <Paperclip size={19} />
          </button>
          <div hidden={local} ref={menu} className="relative">
            <button
              type="button"
              disabled={busy}
              aria-expanded={open}
              className={cn("picker", mode === "Fastest" && "glow")}
              onClick={() => setOpen(!open)}
            >
              <svg
                aria-hidden="true"
                width="17"
                height="17"
                viewBox="0 0 17 17"
                fill="currentColor"
              >
                {Object.keys(modes).map((name, i) => (
                  <rect
                    key={name}
                    x={1 + i * 4}
                    y={11 - i * 3}
                    width="2.5"
                    height={5 + i * 3}
                    rx="1"
                    className="transition-opacity duration-300"
                    opacity={i <= Object.keys(modes).indexOf(mode) ? 1 : 0.25}
                  />
                ))}
              </svg>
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
        </div>
        {listening && (
          <div className="voice-active">
            <button
              aria-label="Cancel voice input"
              type="button"
              onClick={voice.cancel}
            >
              <X size={19} />
            </button>
            <span role="status">{voice.status}</span>
            <div className="voice-bars" aria-hidden="true" ref={voice.bars}>
              {Array.from({ length: 5 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
          </div>
        )}
        {!listening && value.length > 650 && (
          <small className="prompt-count">{value.length}/800</small>
        )}
        <button
          type="button"
          className="circle send"
          disabled={
            listening
              ? voice.status !== "Listening…"
              : !busy && (disabled || (!mic && expanded && !value.trim()))
          }
          aria-label={
            listening
              ? "Finish voice question"
              : mic
                ? "Use voice input"
                : busy
                  ? "Stop response"
                  : expanded
                    ? "Send message"
                    : "Open prompt input"
          }
          onClick={() => {
            if (listening) voice.finish();
            else if (mic) {
              setOpen(false);
              voice.start(mode);
            } else if (busy) onStop();
            else if (!expanded) area.current?.focus();
            else handleSubmit();
          }}
        >
          <Plus size={20} data-active={!expanded && !mic} />
          <Mic size={20} data-active={mic} />
          <ArrowUp
            size={21}
            data-active={expanded && !busy && !mic && !listening}
          />
          <Square
            size={16}
            fill="currentColor"
            data-active={busy || listening}
          />
        </button>
      </div>
    );
  },
);
PromptInput.displayName = "PromptInput";
