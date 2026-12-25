"use client";

import { useEffect, useRef, useState } from "react";

import { usePathname } from "next/navigation";

import { RefreshCw } from "lucide-react";

import { APP_VERSION, isMissingPart, updateAction } from "@/lib/app-version";

const CHECK_MS = 5 * 60_000;
const RETRY_KEY = "illumed-part-retry";

/** Reloads once for a missing part, and never in a loop. */
export function reloadForMissingPart(message: string) {
  if (!isMissingPart(message)) return false;
  try {
    if (Date.now() - Number(sessionStorage.getItem(RETRY_KEY) ?? 0) < 60_000) return false;
    sessionStorage.setItem(RETRY_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

/**
 * Keeps the website, the installed web app and the iOS app on the same release. All three show the
 * live site, so publishing the web updates them all; this tells a game that is already open.
 */
export function AppUpdates() {
  const game = usePathname()?.startsWith("/games") ?? false;
  const [ready, setReady] = useState(false);
  const hiddenAt = useRef(0);

  useEffect(() => {
    const failed = (e: ErrorEvent) => { reloadForMissingPart(`${e.error?.name ?? ""} ${e.message}`); };
    const rejected = (e: PromiseRejectionEvent) => { reloadForMissingPart(`${e.reason?.name ?? ""} ${e.reason?.message ?? ""}`); };
    window.addEventListener("error", failed);
    window.addEventListener("unhandledrejection", rejected);
    return () => { window.removeEventListener("error", failed); window.removeEventListener("unhandledrejection", rejected); };
  }, []);

  useEffect(() => {
    if (!game || APP_VERSION === "dev") return;
    let stopped = false;
    const check = async (away: number) => {
      try {
        const response = await fetch("/api/version", { cache: "no-store" });
        if (!response.ok || stopped) return;
        const { version } = (await response.json()) as { version?: string };
        const action = updateAction(APP_VERSION, version, away, document.documentElement.dataset.gameBusy === "true");
        if (action === "reload") window.location.reload();
        else if (action === "ask") setReady(true);
      } catch {
        // Offline: the next check will do.
      }
    };
    const seen = () => {
      if (document.visibilityState === "hidden") { hiddenAt.current = Date.now(); return; }
      void check(hiddenAt.current ? Date.now() - hiddenAt.current : 0);
    };
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void check(0); }, CHECK_MS);
    document.addEventListener("visibilitychange", seen);
    return () => { stopped = true; window.clearInterval(timer); document.removeEventListener("visibilitychange", seen); };
  }, [game]);

  if (!ready || !game) return null;
  return (
    <div role="status" className="fixed top-[calc(env(safe-area-inset-top)+4.5rem)] left-1/2 z-[100050] flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#0d162c] py-1.5 pr-1.5 pl-5 text-sm font-semibold whitespace-nowrap text-white shadow-xl">
      New update ready
      <button type="button" onClick={() => window.location.reload()} className="flex min-h-11 items-center gap-2 rounded-full bg-[#ffcb3d] px-4 font-bold text-[#14233b]"><RefreshCw className="size-4" aria-hidden />Update</button>
      <button type="button" onClick={() => setReady(false)} className="min-h-11 rounded-full px-3 font-semibold text-white/80">Later</button>
    </div>
  );
}
