"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { browserSupabase } from "@/lib/supabase-browser";
import { emptyProgress, type TaskProgress } from "@/lib/tasks/progress";

type Key = { product: string; year: number; week: string; userId: string | null };

const storageKey = (k: Key) => `illum-task:${k.userId ?? "guest"}:${k.product}:${k.year}:${k.week}`;

function readLocal(k: Key): TaskProgress | null {
  try {
    const raw = window.localStorage.getItem(storageKey(k));
    return raw ? (JSON.parse(raw) as TaskProgress) : null;
  } catch {
    return null;
  }
}

/**
 * Weekly task progress: saved on this device straight away and to the learner's
 * account (public.illum_task_progress) shortly after, so teachers can see it.
 * The newer copy wins when both exist.
 */
export function useTaskProgress(key: Key | null, summary: (p: TaskProgress) => { done: number; total: number; complete: boolean }) {
  const [progress, setProgress] = useState<TaskProgress>(emptyProgress);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved" | "offline">("idle");
  const timer = useRef<number | null>(null);
  const keyString = key ? storageKey(key) : "";

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    setLoaded(false);
    const local = readLocal(key);
    setProgress(local ?? emptyProgress());
    const sb = browserSupabase();
    if (!sb || !key.userId) {
      setLoaded(true);
      return;
    }
    void (async () => {
      const { data, error } = await sb.from("illum_task_progress").select("state").eq("product", key.product).eq("year", key.year).eq("week", key.week).maybeSingle();
      if (cancelled) return;
      if (!error && data?.state && typeof data.state === "object") {
        const remote = data.state as TaskProgress;
        if (!local || (remote.updatedAt ?? 0) > (local.updatedAt ?? 0)) setProgress(remote);
      }
      setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyString]);

  const update = useCallback(
    (next: TaskProgress) => {
      setProgress(next);
      if (!key) return;
      try {
        window.localStorage.setItem(storageKey(key), JSON.stringify(next));
      } catch {
        /* storage full or blocked: account save still runs */
      }
      const sb = browserSupabase();
      if (!sb || !key.userId) return;
      if (timer.current) window.clearTimeout(timer.current);
      setSaving("saving");
      timer.current = window.setTimeout(async () => {
        const s = summary(next);
        const { error } = await sb.from("illum_task_progress").upsert(
          { product: key.product, year: key.year, week: key.week, state: next, xp: next.xp, done: s.done, total: s.total, completed_at: s.complete ? new Date().toISOString() : null, updated_at: new Date().toISOString() },
          { onConflict: "user_id,product,year,week" },
        );
        setSaving(error ? "offline" : "saved");
      }, 900);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [keyString],
  );

  return { progress, update, loaded, saving };
}
