/** Set at build time in next.config.ts, so every page knows which release it came from. */
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "dev";

/** Away for this long and the app may refresh itself: nobody is mid-sentence. */
export const AWAY_MS = 10 * 60_000;

/** What to do when the live version differs from the one that is open. */
export function updateAction(open: string, live: unknown, awayMs: number, busy: boolean): "none" | "ask" | "reload" {
  if (typeof live !== "string" || !live || live === "dev" || open === "dev" || live === open) return "none";
  return awayMs >= AWAY_MS && !busy ? "reload" : "ask";
}

/** After a release the old files are gone, so a part loaded late can fail. A fresh page fixes it. */
export function isMissingPart(message: string) {
  return /ChunkLoadError|Loading chunk [\w/-]+ failed|Failed to load chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(message);
}
