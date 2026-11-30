"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { browserSupabase } from "@/lib/supabase-browser";

const MESSAGES: Record<string, string> = {
  invalid_code: "That code doesn't match a school. Check it with your teacher.",
  inactive: "Your school's licence isn't active yet. Ask your teacher.",
  no_seats: "Your school has used all of its student places. Ask your teacher.",
  already_member: "Your account is already linked to a school.",
  sign_in: "Sign in first, then enter your code.",
};

/** Students type the code their teacher gives them to join the school's licence. */
export function JoinSchool() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [state, setState] = useState<{ busy?: boolean; error?: string; ok?: string }>({});
  return (
    <form
      className="flex flex-wrap gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const sb = browserSupabase();
        if (!sb) return;
        setState({ busy: true });
        const { data, error } = await sb.rpc("school_join", { p_code: code });
        if (error) {
          const key = Object.keys(MESSAGES).find((k) => error.message.includes(k));
          return setState({ error: key ? MESSAGES[key] : "Joining isn't available right now. Please try again later." });
        }
        setState({ ok: `You've joined ${(data as { school: string }).school}.` });
        router.refresh();
      }}
    >
      <label className="sr-only" htmlFor="school-code">School code</label>
      <input id="school-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={12} placeholder="School code" autoComplete="off" className="h-12 w-44 rounded-xl border-2 border-black/15 bg-white px-4 font-mono text-lg tracking-widest uppercase dark:border-white/20 dark:bg-white/5" />
      <button disabled={state.busy || code.length < 6} className="h-12 rounded-xl bg-[#1d1a4a] px-5 font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-[#1d1a4a]">{state.busy ? "Joining…" : "Join my school"}</button>
      {(state.error || state.ok) && <p role="status" className={`w-full text-sm ${state.error ? "text-rose-700 dark:text-rose-300" : "text-emerald-700 dark:text-emerald-300"}`}>{state.error ?? state.ok}</p>}
    </form>
  );
}
