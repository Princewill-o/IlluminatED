"use client";
import { useRef, useState, useEffect, useCallback } from "react";

import type { ChatMode } from "@/lib/tiggy-chat";
import { canListen, listen, mouthPose } from "@/lib/tiggy-voice";

export function useVoice(
  setDraft: (s: string) => void,
  setError: (s: string) => void,
) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [audio, setAudio] = useState(false);
  const [muted, setMuted] = useState(false);
  const mute = useRef(false);
  const [recording, setRecording] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const session = useRef<ReturnType<typeof listen> | null>(null);
  const speech = useRef<SpeechSynthesisUtterance | null>(null);
  const bars = useRef<HTMLDivElement>(null);

  const face = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const closeMouth = useCallback(() => {
    cancelAnimationFrame(frame.current);
    face.current?.style.removeProperty("--mouth");
  }, []);
  const silence = useCallback(() => {
    closeMouth();
    if (speech.current) {
      speech.current = null;
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, [closeMouth]);
  const cancel = useCallback(() => {
    if (!session.current) return;
    session.current.cancel();
    session.current = null;
    setRecording("");
    setDraft("");
  }, [setDraft]);

  useEffect(() => {
    setAvailable(canListen());
    setAudio(!!window.speechSynthesis && !!window.SpeechSynthesisUtterance);
    const hide = () => {
      if (document.hidden) {
        cancel();
        silence();
      }
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        cancel();
        silence();
      }
    };
    document.addEventListener("visibilitychange", hide);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      document.removeEventListener("keydown", escape);
      session.current?.cancel();
      session.current = null;
      silence();
    };
  }, [cancel, silence]);

  function play(text: string, automatic = false) {
    if (!audio || (automatic && (mute.current || document.hidden))) return;
    silence();
    const parts =
      text.replace(/[*#_`]/g, "").match(/.{1,180}(?:\s|$)|\S{1,180}/g) ?? [];
    function next() {
      const part = parts.shift();
      if (!part) {
        speech.current = null;
        setSpeaking(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(part);
      utterance.lang = "en-GB";
      speech.current = utterance;
      let offset = 0,
        started = 0;
      const animate = () => {
        if (speech.current !== utterance) return;
        const pose = mouthPose(part.slice(offset), performance.now() - started);
        face.current?.style.setProperty("--mouth", String(pose));
        frame.current = requestAnimationFrame(animate);
      };
      const begin = (index: number) => {
        if (speech.current !== utterance) return;
        closeMouth();
        setSpeaking(true);
        offset = index;
        started = performance.now();
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
          animate();
      };
      utterance.onstart = () => begin(0);
      utterance.onboundary = (e) => begin(e.charIndex);
      utterance.onpause = () => {
        if (speech.current === utterance) closeMouth();
      };
      utterance.onresume = (e) => begin(e.charIndex);
      utterance.onend = () => {
        if (speech.current === utterance) {
          closeMouth();
          next();
        }
      };
      utterance.onerror = () => {
        if (speech.current !== utterance) return;
        closeMouth();
        speech.current = null;
        setSpeaking(false);
        setError(
          "Couldn’t play audio. Try Read aloud or check your browser’s speech settings.",
        );
      };
      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    }
    next();
  }

  function start(
    mode: ChatMode,
    send: (question: string, mode: ChatMode) => void,
  ) {
    if (!available || session.current) return;
    silence();
    setError("");
    setRecording("Requesting mic…");
    session.current = listen({
      ready: () => setRecording("Listening…"),
      preview: (text) => setDraft(text.slice(0, 800)),
      levels: (values) =>
        values.forEach((v, i) => {
          const bar = bars.current?.children[i] as HTMLElement | undefined;
          if (bar) bar.style.height = Math.max(4, v * 24) + "px";
        }),
      done: (text, error) => {
        session.current = null;
        setRecording("");
        if (error || text.length > 800) {
          setError(
            error || "Shorten your question to 800 characters before sending.",
          );
          return;
        }
        send(text, mode);
      },
    });
  }
  return {
    face,
    available,
    audio,
    recording,
    speaking,
    bars,
    muted,
    start,
    cancel,
    silence,
    play,
    finish: () => {
      if (recording === "Listening…") {
        setRecording("Finishing…");
        session.current?.stop();
      }
    },
    toggle: () => {
      mute.current = !mute.current;
      setMuted(mute.current);
      if (mute.current) silence();
    },
  };
}
