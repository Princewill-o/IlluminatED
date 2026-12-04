// Checks the careers-leader report: teachers see pupils in their own classes,
// principals see whole-school totals, and nobody else sees either. Runs on disposable PostgreSQL;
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
  "20261204235000_careers_report",
];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "illuminated-careers-pg-"));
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
const P = "00000000-0000-0000-0000-00000000000d"; // principal
const S2 = "00000000-0000-0000-0000-00000000000e"; // pupil in the school, not in the class
const SCH = "22222222-2222-2222-2222-222222222222";
const ANSWERS = `'{"clean":[1,2,0],"compare":[2,0,1],"brief":[0,1,2]}'::jsonb`;
const WORK = `'{"decisions":{"R1":"accept","R2":"hold","R3":"escalate","R4":"accept"},"total":"11","owner":"Sam Lee","handover":"R2 is on hold until the supplier confirms the missing identifier; R3 is escalated to the manager because it repeats a reference."}'::jsonb`;
const asUser = (uid, body) => `set role authenticated; set request.jwt.claim.sub='${uid}'; ${body}; reset role;`;
const expectError = (uid, call, message) => asUser(uid, `do $$ begin perform ${call}; raise exception 'expected failure'; exception when others then if sqlerrm <> '${message}' then raise; end if; end $$`);

let started = false;
try {
  run("initdb", ["-D", data, "-A", "trust", "--no-locale", "-U", "postgres"]);
  run("pg_ctl", ["-D", data, "-l", path.join(dir, "server.log"), "-o", `-k ${dir} -p 6550 -c listen_addresses=''`, "-w", "start"]);
  started = true;
  const args = ["-h", dir, "-p", "6550", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-X", "-q", "-A", "-t"];
  const sql = (input) => run("psql", args, input).trim();
  sql(`
    create extension if not exists pgcrypto;
    create role anon; create role authenticated;
    create schema auth; create schema private;
    grant usage on schema auth,private to authenticated,anon; grant usage on schema public to authenticated;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    create table public.profiles(id uuid primary key references auth.users, username text);
    create table public.classes(id uuid primary key default gen_random_uuid(), owner_id uuid references auth.users, school_id uuid, name text default 'Year 10 Careers', subject text default 'Careers');
    create table public.class_members(class_id uuid references public.classes, user_id uuid references auth.users, primary key(class_id,user_id));
    create function private.owns_class(c uuid) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.classes where id=c and owner_id=(select auth.uid())) $$;
    create function private.in_class(c uuid) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.class_members where class_id=c and user_id=(select auth.uid())) $$;
    create function private.is_active_member() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.profiles where id=auth.uid()) $$;
    create function private.is_platform_admin() returns boolean language sql stable as $$ select false $$;
    create table public.school_licences(id uuid primary key, name text, status text, payment_approved_at timestamptz, expires_at timestamptz);
    create table public.school_memberships(user_id uuid primary key references auth.users, school_id uuid references public.school_licences, role text);
    create table public.school_principals(user_id uuid references auth.users, school_id uuid references public.school_licences);
    create function private.principal_school() returns uuid language sql stable security definer set search_path = '' as $$
      select m.school_id from public.school_principals sp
      join public.school_memberships m on m.user_id = sp.user_id and m.school_id = sp.school_id and m.role = 'teacher'
      join public.school_licences s on s.id = m.school_id
      where sp.user_id = (select auth.uid()) and s.status = 'active' and s.payment_approved_at is not null and s.expires_at > now();
    $$;
    grant execute on all functions in schema private to authenticated;`);
  for (const name of MIGRATIONS) run("psql", [...args, "-f", path.join("supabase/migrations", `${name}.sql`)]);
  sql(`
    insert into auth.users values ('${T}'),('${S}'),('${O}');
    insert into public.profiles values ('${T}','teacher'),('${S}','pupil'),('${O}','outsider');
    insert into public.classes(id,owner_id) values ('${C}','${T}');
    insert into public.class_members values ('${C}','${S}');
    insert into auth.users values ('${P}'),('${S2}');
    insert into public.profiles values ('${P}','principal'),('${S2}','pupil2');
    insert into public.school_licences values ('${SCH}','Kingston Academy','active',now(),now()+interval '1 year');
    insert into public.school_memberships values ('${P}','${SCH}','teacher'),('${T}','${SCH}','teacher'),('${S}','${SCH}','student'),('${S2}','${SCH}','student');
    insert into public.school_principals values ('${P}','${SCH}');
    update public.classes set school_id='${SCH}';`);

  const report = (uid, scope) => JSON.parse(sql(asUser(uid, `select public.careers_report('${scope}')`)).split("\n").pop());
  const check = (ok, message) => { if (!ok) throw new Error(message); };

  // Setup: a simulation assignment, one completed by the class pupil, one sector scenario by a pupil outside the class.
  sql(asUser(T, `select public.learning_assignment_create('${C}','world','data-analyst','Data analyst task')`));
  const assignment = sql(`select id from public.learning_assignments where resource_slug='data-analyst'`);
  sql(asUser(S, `select public.learning_assignment_start('${assignment}')`));
  sql(asUser(S, `select public.complete_world_course('data-analyst',${ANSWERS},${WORK})`));
  sql(asUser(S2, `select public.complete_world_course('data-analyst',${ANSWERS},${WORK})`));

  // Teacher: own classes, per pupil, without answers or handover text.
  const mine = report(T, "classes");
  check(mine.classes.length === 1 && mine.classes[0].learners === 1 && mine.classes[0].assigned === 1, "Teacher class summary wrong");
  check(mine.pupils.length === 1 && mine.pupils[0].username === "pupil", "Teacher sees pupils outside their class");
  check(mine.pupils[0].completions.length === 1 && mine.pupils[0].completions[0].role === "data-analyst" && mine.pupils[0].assignedCompleted === 1, "Pupil completions wrong");
  const raw = JSON.stringify(mine);
  check(!raw.includes("R2 is on hold") && !raw.includes('"clean"'), "Report leaks answers or handover text");

  // Principal: whole school, totals only, including pupils outside any class.
  const school = report(P, "school");
  check(school.school === "Kingston Academy" && school.pupils === 2 && school.activePupils === 2 && school.completions === 2, "School totals wrong");
  check(school.assignmentsSet === 1 && school.assignmentsCompleted === 1, "School assignment totals wrong");
  check(school.roles.length === 1 && school.roles[0].learners === 2, "School role totals wrong");
  check(!/"pupil2?"/.test(JSON.stringify(school)) && !JSON.stringify(school).includes("username"), "School report names pupils");

  // A plain teacher cannot see the whole school; pupils and outsiders see nothing; unknown scopes fail.
  sql(expectError(T, "public.careers_report('school')", "not_allowed"));
  sql(expectError(S, "public.careers_report('school')", "not_allowed"));
  check(report(S, "classes").classes.length === 0 && report(O, "classes").pupils.length === 0, "Non-teachers see class data");
  sql(expectError(T, "public.careers_report('everything')", "invalid_scope"));

  console.log("Careers report checks passed: teacher per-pupil view, principal totals, no answers leaked, access refused to others.");
} finally {
  if (started) run("pg_ctl", ["-D", data, "-m", "immediate", "-w", "stop"]);
  fs.rmSync(dir, { recursive: true, force: true });
}
