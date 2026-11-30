"use client";

import { useState } from "react";

import { browserSupabase } from "@/lib/supabase-browser";

/** Sign in or sign up with a Google account (including school Google Workspace accounts). */
export function GoogleButton({ next, label = "Continue with Google" }: { next: string; label?: string }) {
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({});
  return (
    <div>
      <button
        type="button"
        disabled={state.busy}
        onClick={async () => {
          const sb = browserSupabase();
          if (!sb) return;
          setState({ busy: true });
          const { error } = await sb.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`, queryParams: { prompt: "select_account" } },
          });
          if (error) setState({ error: "Google sign-in isn't available right now. Use your email and password instead." });
        }}
        className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border bg-background text-sm font-semibold shadow-sm transition hover:bg-muted disabled:opacity-60"
      >
        <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        {state.busy ? "Opening Google…" : label}
      </button>
      {state.error && <p role="alert" className="text-destructive mt-2 text-sm">{state.error}</p>}
    </div>
  );
}
