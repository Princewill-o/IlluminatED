// Runs supabase/live-catch-up-2026-12-23.sql on a disposable PostgreSQL shaped like the live
// database before it (same tables, the older slot check, the 'back' items), then saves a character
// the way the app does. Needs initdb, pg_ctl and psql on PATH, as a non-root user. Never touches production.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "illuminated-catch-up-pg-")), data = path.join(dir, "data");
const run = (bin, args, input) => {
  const r = spawnSync(bin, args, { input, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${bin}: ${r.stderr || r.stdout || r.error}`);
  return r.stdout;
};
const U = "00000000-0000-0000-0000-00000000000b";
let started = false;
try {
  run("initdb", ["-D", data, "-A", "trust", "--no-locale", "-U", "postgres"]);
  run("pg_ctl", ["-D", data, "-l", path.join(dir, "log"), "-o", `-k ${dir} -p 6557 -c listen_addresses=''`, "-w", "start"]);
  started = true;
  const args = ["-h", dir, "-p", "6557", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-X", "-q", "-A", "-t"];
  const sql = (input) => run("psql", args, input).trim();
  sql(`
    create role anon; create role authenticated;
    create schema auth; create schema private; create schema supabase_migrations;
    create table supabase_migrations.schema_migrations(version text primary key, name text, statements text[]);
    grant usage on schema auth,private to authenticated,anon; grant usage on schema public to authenticated;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    create table public.profiles(id uuid primary key references auth.users, username text);
    create table public.classes(id uuid primary key default gen_random_uuid(), owner_id uuid references auth.users, school_id uuid, name text, subject text);
    create table public.class_members(class_id uuid references public.classes, user_id uuid references auth.users, primary key(class_id,user_id));
    create table public.school_licences(id uuid primary key, name text);
    create table public.school_memberships(user_id uuid, school_id uuid, role text);
    create table public.demo_requests(id bigint, organisation_type text constraint demo_requests_organisation_type_check check (organisation_type in ('individual','school','college','sixth-form','trust','other')));
    create table public.player_stats(user_id uuid primary key, avatar jsonb, clout integer default 0, updated_at timestamptz);
    create table public.player_items(user_id uuid, item_id text);
    create table public.cosmetic_items(id text primary key, slot text constraint cosmetic_items_slot_check check (slot in ('skin','head','eyes','brows','mouth','extras','hair','hairColor','top','bottom','shoes','topColor','bottomColor','shoesColor','hat','face','held','pet','brand','back')), name text, price integer, unlock text, sort integer, rarity text, set_id text);
    insert into public.cosmetic_items values ('back-none','back','Nothing',0,null,1,'common',null),('skin-3','skin','Tone 4',0,null,1,'common',null),('top-tux','top','Tuxedo',900,null,1,'epic',null);
    create function private.owns_class(c uuid) returns boolean language sql stable security definer set search_path='' as $$ select false $$;
    create function private.in_class(c uuid) returns boolean language sql stable security definer set search_path='' as $$ select false $$;
    create function private.is_active_member() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.profiles where id=auth.uid()) $$;
    create function private.is_platform_admin() returns boolean language sql stable as $$ select false $$;
    create function private.principal_school() returns uuid language sql stable as $$ select null::uuid $$;
    create function private.spend_clout(u uuid, n integer) returns void language sql as $$ update public.player_stats set clout = clout - n where user_id = u $$;
    grant execute on all functions in schema private to authenticated;`);
  for (const m of ["20261114113213_learning_school_products", "20261114121159_learning_school_private_endpoints", "20261115120000_world_course_completions", "20261115130000_world_course_practical_work"])
    run("psql", [...args, "-f", `supabase/migrations/${m}.sql`]);
  run("psql", [...args, "-f", "supabase/live-catch-up-2026-12-23.sql"]);
  const check = (ok, message) => { if (!ok) throw new Error(message); };
  sql(`insert into auth.users values ('${U}'); insert into public.profiles values ('${U}','pupil');`);
  const as = (body) => sql(`set role authenticated; set request.jwt.claim.sub='${U}'; ${body}; reset role;`);
  as(`select public.game_set_avatar('{"body":"body-2","skin":"skin-3","top":"top-dress","cape":"cape-sky"}'::jsonb)`);
  check(sql("select avatar->>'cape' from public.player_stats") === "cape-sky", "the character did not save");
  let refused = false;
  try { as(`select public.game_set_avatar('{"top":"top-tux"}'::jsonb)`); } catch (e) { refused = /not_owned/.test(e.message); }
  check(refused, "a paid item saved without being owned");
  check(sql("select count(*) from public.world_pathway_keys") === "4", "pathway keys");
  check(sql("select count(*) from public.world_scenario_keys") === "4", "live simulation keys");
  check(sql("select count(*) from public.cosmetic_items where slot='back'") === "1", "older items were removed");
  as("select public.start_pathway('data-analyst')");
  console.log("PASS: the live catch-up file applies in one go; characters save; paid items stay protected; pathways and live simulations open.");
} finally {
  if (started) spawnSync("pg_ctl", ["-D", data, "-m", "immediate", "stop"]);
  fs.rmSync(dir, { recursive: true, force: true });
}
