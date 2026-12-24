"use server";

import { revalidatePath } from "next/cache";

import { z } from "zod";

import { companyById } from "@/game/core/companies";
import { SLOTS } from "@/game/core/cosmetics";
import { getSupabase } from "@/lib/social/server";

const FRIENDLY: Record<string, string> = {
  not_allowed: "Sign in with your IlluminatED account to save your progress.",
  invalid_run: "That shift couldn't be saved. Give it another go.",
  too_fast: "Whoa, speedy! Wait a few seconds before saving another shift.",
  not_for_sale: "That item can't be bought. It has to be unlocked.",
  already_owned: "You already own that.",
  not_enough_clout: "Not enough Clout yet. Play a shift to earn more!",
  not_owned: "You need to own that item first.",
  invalid_avatar: "That outfit didn't save. Try again.",
  too_many_challenges:
    "You've made loads of challenges today. Try again tomorrow.",
  not_found: "Couldn't find that shift.",
};

const friendly = (message?: string) => {
  const key = Object.keys(FRIENDLY).find((k) => message?.includes(k));
  return key
    ? FRIENDLY[key]
    : "Couldn't reach the server. Your game is fine, it just didn't save.";
};

const RunInput = z.object({
  company: z.string().refine((id) => Boolean(companyById(id))),
  seed: z.number().int().min(1).max(2_147_483_647),
  score: z.number().int().min(0).max(9600),
  correct: z.number().int().min(0).max(12),
  total: z.number().int().min(1).max(12),
  bestStreak: z.number().int().min(0).max(12),
  durationMs: z.number().int().min(1).max(900_000),
  fired: z.boolean(),
  workplace: z.string().regex(/^[a-z0-9-]{2,40}$/).nullable().optional(),
  currentlyEmployed: z.boolean().optional(),
  challenge: z
    .string()
    .regex(/^[A-Z0-9]{6}$/)
    .nullable(),
});

export interface RunResult {
  runId: number;
  rank: number;
  xp: number;
  clout: number;
  dailyBonus: boolean;
  capped: boolean;
  level: number;
  totalXp: number;
  totalClout: number;
  streak: number;
  previousBest: number;
  newBest: boolean;
  unlocked: string[];
  employment: "fired" | "unemployed" | "still_employed" | null;
}

export async function finishShift(
  input: z.infer<typeof RunInput>,
): Promise<{ ok: true; result: RunResult } | { ok: false; error: string }> {
  const parsed = RunInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: FRIENDLY.invalid_run };
  const sb = await getSupabase();
  if (!sb) return { ok: false, error: friendly() };
  const r = parsed.data;
  const { data, error } = await sb.rpc("game_finish_run", {
    p_company: r.company,
    p_seed: r.seed,
    p_score: r.score,
    p_correct: r.correct,
    p_total: r.total,
    p_best_streak: r.bestStreak,
    p_duration_ms: r.durationMs,
    p_fired: r.fired,
    p_challenge: r.challenge,
  });
  if (error || !data) return { ok: false, error: friendly(error?.message) };
  let employment: RunResult["employment"] = null;
  if (r.fired) {
    employment = r.currentlyEmployed ? "still_employed" : "unemployed";
    if (r.workplace) {
      const { data: wasFired, error: fireError } = await sb.rpc("career_fire", {
        p_workplace: r.workplace,
      });
      if (fireError) return { ok: false, error: friendly(fireError.message) };
      if (wasFired) employment = "fired";
    }
    revalidatePath("/games/careers");
    revalidatePath("/games/world");
  }
  const d = data as Record<string, unknown>;
  revalidatePath("/games");
  return {
    ok: true,
    result: {
      runId: Number(d.run_id),
      rank: Number(d.rank),
      xp: Number(d.xp),
      clout: Number(d.clout),
      dailyBonus: Boolean(d.daily_bonus),
      capped: Boolean(d.capped),
      level: Number(d.level),
      totalXp: Number(d.total_xp),
      totalClout: Number(d.total_clout),
      streak: Number(d.streak),
      previousBest: Number(d.previous_best),
      newBest: Boolean(d.new_best),
      unlocked: Array.isArray(d.unlocked) ? (d.unlocked as string[]) : [],
      employment,
    },
  };
}

export async function buyItem(
  itemId: string,
): Promise<{ ok: true; clout: number } | { ok: false; error: string }> {
  if (!/^[a-z0-9-]{2,40}$/.test(itemId))
    return { ok: false, error: FRIENDLY.not_for_sale };
  const sb = await getSupabase();
  if (!sb) return { ok: false, error: friendly() };
  const { data, error } = await sb.rpc("game_buy_item", { p_item: itemId });
  if (error) return { ok: false, error: friendly(error.message) };
  revalidatePath("/games", "layout");
  return { ok: true, clout: Number(data) };
}

const AvatarInput = z.object(
  Object.fromEntries(
    SLOTS.map(({ slot }) => [slot, z.string().regex(/^[a-z0-9-]{2,40}$/)]),
  ) as Record<string, z.ZodString>,
);

export async function saveAvatar(
  avatar: Record<string, string>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = AvatarInput.safeParse(avatar);
  if (!parsed.success) return { ok: false, error: FRIENDLY.invalid_avatar };
  const sb = await getSupabase();
  if (!sb) return { ok: false, error: friendly() };
  // Defaults are left out ("Original" dyes, the first build, no cape), so older saves and newer ones
  // match and a database that hasn't had the newest slots added still accepts the outfit.
  const toSave: Record<string, string> = Object.fromEntries(Object.entries(parsed.data)
    .filter(([, v]) => !String(v).endsWith("-auto") && v !== "body-1" && v !== "cape-none")
    .map(([k, v]) => [k, String(v)]));
  let { error } = await sb.rpc("game_set_avatar", { p_avatar: toSave });
  // Items newer than the database (the site can be deployed first): save everything it does know.
  if (error && /invalid_avatar|not_owned/.test(error.message)) {
    const { data: known } = await sb.from("cosmetic_items").select("id").in("id", Object.values(toSave));
    if (known?.length) {
      const ids = new Set(known.map((row) => row.id as string)), missing = Object.keys(toSave).filter((slot) => !ids.has(toSave[slot]));
      if (missing.length) {
        for (const slot of missing) delete toSave[slot];
        ({ error } = await sb.rpc("game_set_avatar", { p_avatar: toSave }));
      }
    }
  }
  // Slots added by later migrations: if the database refuses them, save the rest of the outfit
  // rather than failing it all.
  for (const slot of ["cape", "body", "brand"]) {
    if (!error || !/invalid_avatar|not_owned/.test(error.message)) break;
    if (!(slot in toSave) && !(slot === "body" && toSave.top === "top-dress")) continue;
    delete toSave[slot];
    if (toSave.top === "top-dress") toSave.top = "top-tee";
    ({ error } = await sb.rpc("game_set_avatar", { p_avatar: toSave }));
  }
  if (error) return { ok: false, error: friendly(error.message) };
  revalidatePath("/games", "layout");
  return { ok: true };
}

/** What the in-game wardrobe needs: your look, everything you own and your Clout. */
export async function loadWardrobe() {
  const { getAccount } = await import("@/lib/account/server");
  const account = await getAccount();
  if (!account) return { ok: false as const, error: "Sign in to change your outfit." };
  const { loadPlayer } = await import("@/lib/game/server");
  const player = await loadPlayer(account.id);
  return { ok: true as const, avatar: player.avatar, owned: player.owned, clout: player.clout, ready: player.ready };
}

export async function createChallenge(
  runId: number,
): Promise<{ ok: true; code: string } | { ok: false; error: string }> {
  if (!Number.isInteger(runId) || runId < 1)
    return { ok: false, error: FRIENDLY.not_found };
  const sb = await getSupabase();
  if (!sb) return { ok: false, error: friendly() };
  const { data, error } = await sb.rpc("game_create_challenge", {
    p_run: runId,
  });
  if (error || typeof data !== "string")
    return { ok: false, error: friendly(error?.message) };
  return { ok: true, code: data };
}

/** Everything the in-world Promotion Panic needs to start a shift without leaving the world. */
export async function panicDeck(companyId: string): Promise<{
  sources: import("@/game/core/deck").DeckSources;
  previousBest: number;
  canSave: boolean;
  workplace: string | null;
  currentlyEmployed: boolean;
} | null> {
  const company = companyById(companyId);
  if (!company) return null;
  const { gameSources, loadPlayer } = await import("@/lib/game/server");
  const { localGamePreview } = await import("@/lib/game/local-preview");
  if (localGamePreview(process.env.NODE_ENV, process.env.ILLUMINATED_PREVIEW))
    return { sources: gameSources(company), previousBest: 0, canSave: false, workplace: null, currentlyEmployed: false };
  const { getAccount } = await import("@/lib/account/server");
  const account = await getAccount();
  if (!account) return { sources: gameSources(company), previousBest: 0, canSave: false, workplace: null, currentlyEmployed: false };
  const { loadCareer } = await import("@/lib/game/careers-server");
  const { WORKPLACES } = await import("@/game/core/careers");
  const [player, career] = await Promise.all([loadPlayer(account.id), loadCareer(account.id)]);
  return {
    sources: gameSources(company, (account.details?.subjects ?? []).map((s) => s.courseId)),
    previousBest: player.companies[company.id]?.bestScore ?? 0,
    canSave: player.ready,
    workplace: career.active && WORKPLACES.some((j) => j.id === career.active!.workplace && j.companyId === company.id) ? career.active.workplace : null,
    currentlyEmployed: Boolean(career.active),
  };
}
