import "server-only";

import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/social/config";

const KEEP = 5 * 60_000;
const RETRY = 30_000;
async function startsAtGoogle(): Promise<boolean> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/authorize?provider=google`, { redirect: "manual", signal: AbortSignal.timeout(2500), cache: "no-store" });
  const to = res.headers.get("location");
  return res.status >= 300 && res.status < 400 && to !== null && new URL(to).hostname === "accounts.google.com";
}

let known: { google: boolean; until: number } | null = null;

/**
 * True only when Google sign-in really starts, so nobody is sent to a dead end.
 * "Switched on" isn't enough: with the client secret missing, Supabase still says
 * it's on and then answers every sign-in with an error. So this also asks Supabase
 * to start one, and checks that it would send the visitor to Google.
 */
export async function googleEnabled(): Promise<boolean> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return false;
  if (known && known.until > Date.now()) return known.google;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: SUPABASE_KEY },
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });
    if (!res.ok) throw new Error("settings");
    const settings = (await res.json()) as { external?: { google?: unknown } };
    const google = settings.external?.google === true && (await startsAtGoogle());
    // While it's broken, look again soon: the button comes back within a minute of the fix.
    known = { google, until: Date.now() + (google ? KEEP : RETRY) };
  } catch {
    known = { google: false, until: Date.now() + RETRY };
  }
  return known.google;
}

/** The app hands over a token signed by Apple, so this only needs the provider switched on. */
export async function appleEnabled(): Promise<boolean> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY }, signal: AbortSignal.timeout(2500), cache: "no-store" });
    return res.ok && ((await res.json()) as { external?: { apple?: unknown } }).external?.apple === true;
  } catch {
    return false;
  }
}
