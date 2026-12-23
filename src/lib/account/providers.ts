import "server-only";

import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/social/config";

const KEEP = 5 * 60_000;
const RETRY = 30_000;
let known: { google: boolean; until: number } | null = null;

/**
 * True only when Supabase says Google sign-in is switched on, so nobody is
 * sent to a dead end. If Supabase can't be asked, the button stays hidden.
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
    known = { google: settings.external?.google === true, until: Date.now() + KEEP };
  } catch {
    known = { google: false, until: Date.now() + RETRY };
  }
  return known.google;
}
