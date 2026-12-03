"use server";

import { createClient } from "@supabase/supabase-js";
import { randomInt } from "node:crypto";


import { requireTeacher } from "@/lib/school/access";
import { PUPIL_DOMAIN } from "@/lib/school/pupils";
import { SUPABASE_URL } from "@/lib/social/config";
import { getSupabase } from "@/lib/social/server";

export type CreatedLogin = { name: string; username: string; password: string };
export type LoginsState = { ok?: boolean; error?: string; created?: CreatedLogin[]; skipped?: string[] } | null;

const WORDS = ["amber", "brook", "cedar", "comet", "coral", "ember", "falcon", "harbor", "maple", "meadow", "orbit", "pebble", "quartz", "river", "rocket", "saffron", "summit", "tiger", "velvet", "willow", "zephyr", "lantern", "otter", "prism"];
const word = () => WORDS[randomInt(WORDS.length)];
const clean = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z]/g, "");

/**
 * Teachers create student logins in bulk: one name per line. Each student gets a
 * username and a starter password to hand out. The accounts join the teacher's
 * school licence straight away (seat limits apply). Needs the server-only
 * SUPABASE_SECRET_KEY; nothing is exposed to browsers.
 */
export async function createStudentLogins(_: LoginsState, form: FormData): Promise<LoginsState> {
  const { access } = await requireTeacher();
  if (!access?.active || access.role !== "teacher") return { error: "Only teachers at a school with an active licence can create student logins." };
  const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !SUPABASE_URL) return { error: "Student logins aren't switched on for this site yet. Ask IlluminatED support." };
  const names = String(form.get("names") ?? "")
    .split(/\r?\n/)
    .map((n) => n.trim().replace(/\s+/g, " "))
    .filter((n) => n.length >= 2)
    .slice(0, 60);
  if (!names.length) return { error: "Enter at least one student name, one per line." };

  const admin = createClient(SUPABASE_URL, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: licence } = await admin.from("school_licences").select("id,seats").eq("id", access.id).maybeSingle();
  const { count } = await admin.from("school_memberships").select("user_id", { count: "exact", head: true }).eq("school_id", access.id).eq("role", "student");
  let seatsLeft = Math.max(0, (licence?.seats ?? 0) - (count ?? 0));
  const sb = await getSupabase();
  const { data: me } = await sb!.auth.getUser();

  const created: CreatedLogin[] = [];
  const skipped: string[] = [];
  for (const name of names) {
    if (seatsLeft <= 0) {
      skipped.push(`${name} (no seats left)`);
      continue;
    }
    const [first, ...rest] = name.split(" ");
    const base = `${clean(first).slice(0, 12)}${clean(rest.at(-1) ?? "").slice(0, 1)}` || "student";
    let made: CreatedLogin | null = null;
    for (let attempt = 0; attempt < 4 && !made; attempt++) {
      const username = `${base}${randomInt(10, 999)}`;
      const password = `${word()}-${word()}-${randomInt(10, 99)}`;
      const { data, error } = await admin.auth.admin.createUser({
        email: `${username}@${PUPIL_DOMAIN}`,
        password,
        email_confirm: true,
        user_metadata: { display_name: name, created_by_teacher: me.user?.id ?? null, school_id: access.id },
      });
      if (error || !data.user) continue;
      const { error: memberError } = await admin.from("school_memberships").insert({ user_id: data.user.id, school_id: access.id, role: "student" });
      if (memberError) {
        await admin.auth.admin.deleteUser(data.user.id);
        break;
      }
      await admin.from("private_school").upsert({ user_id: data.user.id, school_name: access.name, updated_at: new Date().toISOString() });
      await admin.from("profiles").insert({ id: data.user.id, username }).then(() => undefined, () => undefined);
      made = { name, username, password };
    }
    if (made) {
      created.push(made);
      seatsLeft--;
    } else skipped.push(name);
  }
  return { ok: created.length > 0, created, skipped, error: created.length ? undefined : "No logins could be created. Please try again." };
}
