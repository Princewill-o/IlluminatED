// Checks that classes can be assigned IllumWorld simulations and that only a
// server-verified completion marks them done. Runs on disposable PostgreSQL;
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
];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "illuminated-assign-pg-"));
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
  run("pg_ctl", ["-D", data, "-l", path.join(dir, "server.log"), "-o", `-k ${dir} -p 6549 -c listen_addresses=''`, "-w", "start"]);
  started = true;
  const args = ["-h", dir, "-p", "6549", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-X", "-q", "-A", "-t"];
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

  // Teacher assigns an in-depth simulation and a sector scenario; unknown slugs are refused.
  sql(asUser(T, `select public.learning_assignment_create('${C}','world','data-analyst','Data analyst task')`));
  sql(asUser(T, `select public.learning_assignment_create('${C}','world','career-legal-solicitor','Solicitor')`));
  sql(expectError(T, `public.learning_assignment_create('${C}','world','not-a-role','Bad')`, "invalid_resource"));
  sql(expectError(O, `public.learning_assignment_create('${C}','world','data-analyst','Not my class')`, "not_allowed"));
  const assignment = sql(`select id from public.learning_assignments where resource_slug='data-analyst'`);

  // An outsider cannot see or start it, and their own completion never touches the class.
  if (sql(asUser(O, "select count(*) from public.learning_assignments")).split("\n").pop() !== "0") throw new Error("Outsider can read class assignments");
  sql(expectError(O, `public.learning_assignment_start('${assignment}')`, "assignment_mismatch"));
  sql(asUser(O, `select public.complete_world_course('data-analyst',${ANSWERS},${WORK})`));
  if (sql(`select count(*) from public.learning_assignment_progress where user_id='${O}'`) !== "0") throw new Error("Outsider progress recorded");

  // The pupil opens, fails a check, then completes; the handover reaches the teacher.
  sql(asUser(S, `select public.learning_assignment_start('${assignment}')`));
  if (sql(`select status from public.learning_assignment_progress where user_id='${S}'`) !== "started") throw new Error("Start not recorded");
  sql(expectError(S, `public.complete_world_course('data-analyst','{"clean":[0,0,0],"compare":[2,0,1],"brief":[0,1,2]}'::jsonb,${WORK})`, "Complete all course checks"));
  if (sql(`select status from public.learning_assignment_progress where user_id='${S}'`) !== "started") throw new Error("Wrong answers completed the assignment");
  sql(asUser(S, `select public.complete_world_course('data-analyst',${ANSWERS},${WORK})`));
  if (sql(`select status||':'||(written_response like 'R2 is on hold%') from public.learning_assignment_progress where user_id='${S}' and assignment_id='${assignment}'`) !== "completed:true") throw new Error("Completion or handover not synced");

  // A simulation finished before it was assigned counts when the pupil opens it.
  sql(asUser(T, `select public.learning_assignment_create('${C}','world','data-analyst','Data analyst again')`));
  const again = sql(`select id from public.learning_assignments where title='Data analyst again'`);
  sql(asUser(S, `select public.learning_assignment_start('${again}')`));
  if (sql(`select status from public.learning_assignment_progress where assignment_id='${again}'`) !== "completed") throw new Error("Earlier completion not counted");

  // Teachers read progress through RLS, cannot override automatic completion, and the sync helper is private.
  if (sql(asUser(T, "select count(*) from public.learning_assignment_progress where status='completed'")).split("\n").pop() !== "2") throw new Error("Teacher cannot read class progress");
  sql(expectError(T, `public.learning_review_subject('${assignment}','${S}','changes_requested','Please redo the handover')`, "not_allowed"));
  sql(asUser(S, `do $$ begin perform private.learning_world_sync('data-analyst'); raise exception 'expected failure'; exception when insufficient_privilege then null; end $$`));

  console.log("World assignment checks passed: assigning, visibility, start, verified completion, earlier completion, teacher view and private sync.");
} finally {
  if (started) run("pg_ctl", ["-D", data, "-m", "immediate", "-w", "stop"]);
  fs.rmSync(dir, { recursive: true, force: true });
}
