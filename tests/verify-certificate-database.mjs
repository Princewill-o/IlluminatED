// Checks public certificate verification: a valid id returns only what the
// certificate shows, unknown or withdrawn ids return nothing, and only the
// learner can withdraw or restore verification. Runs on disposable PostgreSQL;
// requires initdb, pg_ctl and psql on PATH (run as a non-root user).
// Never connects to the production database.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const MIGRATIONS = [
  "20261114113213_learning_school_products",
  "20261114121159_learning_school_private_endpoints",
  "20261115120000_world_course_completions",
  "20261115130000_world_course_practical_work",
  "20261204233000_assign_world_simulations",
  "20261205110000_verify_world_certificates",
];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "illuminated-verify-pg-"));
const data = path.join(dir, "data");
const run = (bin, args, input) => {
  const result = spawnSync(bin, args, { input, encoding: "utf8" });
  if (result.status !== 0) throw new Error(`${bin}: ${result.stderr || result.stdout || result.error}`);
  return result.stdout;
};
const T = "00000000-0000-0000-0000-00000000000a"; // teacher
const S = "00000000-0000-0000-0000-00000000000b"; // pupil in the class
const O = "00000000-0000-0000-0000-00000000000c"; // outsider
const C = "11111111-1111-1111-1111-111111111111";
const ANSWERS = `'{"clean":[1,2,0],"compare":[2,0,1],"brief":[0,1,2]}'::jsonb`;
const WORK = `'{"decisions":{"R1":"accept","R2":"hold","R3":"escalate","R4":"accept"},"total":"11","owner":"Sam Lee","handover":"R2 is on hold until the supplier confirms the missing identifier; R3 is escalated to the manager because it repeats a reference."}'::jsonb`;
const asUser = (uid, body) => `set role authenticated; set request.jwt.claim.sub='${uid}'; ${body}; reset role;`;
const expectError = (uid, call, message) => asUser(uid, `do $$ begin perform ${call}; raise exception 'expected failure'; exception when others then if sqlerrm <> '${message}' then raise; end if; end $$`);

let started = false;
try {
  run("initdb", ["-D", data, "-A", "trust", "--no-locale", "-U", "postgres"]);
  run("pg_ctl", ["-D", data, "-l", path.join(dir, "server.log"), "-o", `-k ${dir} -p 6551 -c listen_addresses=''`, "-w", "start"]);
  started = true;
  const args = ["-h", dir, "-p", "6551", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-X", "-q", "-A", "-t"];
  const sql = (input) => run("psql", args, input).trim();
  sql(`
    create extension if not exists pgcrypto;
    create role anon; create role authenticated;
    create schema auth; create schema private;
    grant usage on schema auth,private to authenticated,anon; grant usage on schema public to authenticated;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    create table public.profiles(id uuid primary key references auth.users, username text);
    create table public.classes(id uuid primary key default gen_random_uuid(), owner_id uuid references auth.users, school_id uuid);
    create table public.class_members(class_id uuid references public.classes, user_id uuid references auth.users, primary key(class_id,user_id));
    create function private.owns_class(c uuid) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.classes where id=c and owner_id=(select auth.uid())) $$;
    create function private.in_class(c uuid) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.class_members where class_id=c and user_id=(select auth.uid())) $$;
    create function private.is_active_member() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.profiles where id=auth.uid()) $$;
    create function private.is_platform_admin() returns boolean language sql stable as $$ select false $$;
    grant execute on all functions in schema private to authenticated;`);
  for (const name of MIGRATIONS) run("psql", [...args, "-f", path.join("supabase/migrations", `${name}.sql`)]);
  sql(`
    insert into auth.users values ('${T}'),('${S}'),('${O}');
    insert into public.profiles values ('${T}','teacher'),('${S}','pupil'),('${O}','outsider');
    insert into public.classes(id,owner_id) values ('${C}','${T}');
    insert into public.class_members values ('${C}','${S}');`);

  const check = (ok, message) => { if (!ok) throw new Error(message); };
  const anon = (body) => `set role anon; ${body}; reset role;`;
  sql(asUser(S, `select public.complete_world_course('data-analyst',${ANSWERS},${WORK})`));
  const id = sql(`select id from public.world_course_completions where user_id='${S}'`);

  // Anyone, signed in or not, can verify by id and sees only certificate fields.
  const row = sql(anon(`select row_to_json(v) from public.verify_world_certificate('${id}') v`)).split("\n").pop();
  const shown = JSON.parse(row);
  check(shown.role_id === "data-analyst" && shown.learner === "pupil" && shown.completed_at, "Verification result wrong");
  check(Object.keys(shown).sort().join() === "completed_at,learner,role_id", "Verification returns extra fields");
  check(sql(anon(`select count(*) from public.verify_world_certificate(gen_random_uuid())`)).split("\n").pop() === "0", "Unknown id verified");
  // Anonymous users cannot list completions: either no table access or no rows through RLS.
  sql(`set role anon; do $$ declare n int; begin select count(*) into n from public.world_course_completions; if n > 0 then raise exception 'Anonymous users can list completions'; end if; exception when insufficient_privilege then null; end $$; reset role;`);

  // Only the learner can withdraw and restore verification.
  sql(expectError(O, "public.set_world_certificate_verification('data-analyst', false)", "not_found"));
  check(sql(anon(`select count(*) from public.verify_world_certificate('${id}')`)).split("\n").pop() === "1", "Another user withdrew verification");
  sql(asUser(S, "select public.set_world_certificate_verification('data-analyst', false)"));
  check(sql(anon(`select count(*) from public.verify_world_certificate('${id}')`)).split("\n").pop() === "0", "Withdrawn certificate still verifies");
  sql(asUser(S, "select public.set_world_certificate_verification('data-analyst', true)"));
  check(sql(anon(`select count(*) from public.verify_world_certificate('${id}')`)).split("\n").pop() === "1", "Restored certificate does not verify");
  sql(`set role anon; do $$ begin perform public.set_world_certificate_verification('data-analyst', false); raise exception 'expected failure'; exception when insufficient_privilege then null; end $$; reset role;`);

  console.log("Certificate verification checks passed: public lookup by id, certificate fields only, no listing, learner-only withdraw and restore.");
} finally {
  if (started) run("pg_ctl", ["-D", data, "-m", "immediate", "-w", "stop"]);
  fs.rmSync(dir, { recursive: true, force: true });
}
