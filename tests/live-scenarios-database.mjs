// Checks live workplace simulations on the server: only fully correct work,
// including written work that meets its checks, earns a completion, and
// completing one marks the class assignment done. Runs on disposable PostgreSQL;
// requires initdb, pg_ctl and psql on PATH (run as a non-root user).
// Never connects to the production database.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { projectData } from "../scripts/lib/project-data.mjs";

const { LIVE_SCENARIOS } = projectData("src/lib/illum-world/live/index.ts");
const { allTasks } = projectData("src/lib/illum-world/live/marking.ts");

const MIGRATIONS = [
  "20261114113213_learning_school_products",
  "20261114121159_learning_school_private_endpoints",
  "20261115120000_world_course_completions",
  "20261115130000_world_course_practical_work",
  "20261204233000_assign_world_simulations",
  "20261205120000_live_scenarios",
  "20261205120100_live_scenario_keys_data",
  "20261205120200_live_roles_require_live",
];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "illuminated-live-pg-"));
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
  run("pg_ctl", ["-D", data, "-l", path.join(dir, "server.log"), "-o", `-k ${dir} -p 6552 -c listen_addresses=''`, "-w", "start"]);
  started = true;
  const args = ["-h", dir, "-p", "6552", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-X", "-q", "-A", "-t"];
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
  const json = (value) => `'${JSON.stringify(value).replaceAll("'", "''")}'::jsonb`;
  for (const scenario of LIVE_SCENARIOS) {
    const answers = Object.fromEntries(allTasks(scenario).map((t) => [t.id, t.kind === "written" ? t.model : t.answer]));
    if (!sql(`select count(*) from public.world_course_keys where role_id='${scenario.role}'`).endsWith("1")) sql(`insert into public.world_course_keys(role_id,answers,work_total) values ('${scenario.role}','{}'::jsonb,0)`);
    // A class assignment for this simulation, opened by the pupil.
    sql(asUser(T, `select public.learning_assignment_create('${C}','world','${scenario.role}','${scenario.role} task')`));
    const assignment = sql(`select id from public.learning_assignments where resource_slug='${scenario.role}'`);
    sql(asUser(S, `select public.learning_assignment_start('${assignment}')`));

    // Wrong structured answer, wrong number and weak written work are all refused.
    const first = allTasks(scenario).find((t) => t.kind !== "written" && t.kind !== "number");
    const wrongValue = first.kind === "choice" ? first.options.find((o) => o.id !== first.answer).id : [...first.answer].reverse().concat(first.kind === "select" ? ["zz"] : []);
    sql(expectError(S, `public.complete_world_scenario('${scenario.role}', ${json({ ...answers, [first.id]: wrongValue })})`, "Complete every task correctly"));
    const num = allTasks(scenario).find((t) => t.kind === "number");
    if (num) {
      sql(expectError(S, `public.complete_world_scenario('${scenario.role}', ${json({ ...answers, [num.id]: num.answer + num.tolerance + 1 })})`, "Complete every task correctly"));
      sql(expectError(S, `public.complete_world_scenario('${scenario.role}', ${json({ ...answers, [num.id]: String(num.answer) })})`, "Complete every task correctly"));
    }
    const written = allTasks(scenario).filter((t) => t.kind === "written").at(-1);
    sql(expectError(S, `public.complete_world_scenario('${scenario.role}', ${json({ ...answers, [written.id]: "Done. ".repeat(80) })})`, "Complete the written work"));
    sql(expectError(S, `public.complete_world_scenario('${scenario.role}', ${json({ ...answers, [written.id]: written.model.split(" ").slice(0, 10).join(" ") })})`, "Complete the written work"));
    check(sql(`select count(*) from public.world_course_completions where role_id='${scenario.role}'`) === "0", `${scenario.role}: refused attempts saved a completion`);

    // The model answers complete it, record the deliverable and finish the assignment.
    sql(asUser(S, `select public.complete_world_scenario('${scenario.role}', ${json(answers)})`));
    check(sql(`select work->>'mode' from public.world_course_completions where user_id='${S}' and role_id='${scenario.role}'`) === "live", `${scenario.role}: completion not saved as live`);
    check(sql(`select status from public.learning_assignment_progress where assignment_id='${assignment}' and user_id='${S}'`) === "completed", `${scenario.role}: assignment not completed`);
    check(sql(`select written_response is not null from public.learning_assignment_progress where assignment_id='${assignment}'`) === "t", `${scenario.role}: deliverable not shared with teacher`);
  }
  // The old quiz route can no longer award a certificate for a live role.
  sql(expectError(O, `public.complete_world_course('data-analyst','{"clean":[1,2,0],"compare":[2,0,1],"brief":[0,1,2]}'::jsonb,'{}'::jsonb)`, "Use the live simulation for this role"));
  // Signed-out users and roles without a live simulation are refused.
  sql(`set role anon; do $$ begin perform public.complete_world_scenario('data-analyst','{}'::jsonb); raise exception 'expected failure'; exception when insufficient_privilege then null; end $$; reset role;`);
  sql(expectError(S, "public.complete_world_scenario('career-legal-solicitor','{}'::jsonb)", "No live simulation for this role"));
  check(sql("select count(*) from public.world_scenario_keys") === String(LIVE_SCENARIOS.length), "Keys table incomplete");

  console.log(`Live simulation checks passed for ${LIVE_SCENARIOS.length} roles: wrong, inexact and weak answers refused; correct work completes and syncs to assignments.`);
} finally {
  if (started) run("pg_ctl", ["-D", data, "-m", "immediate", "-w", "stop"]);
  fs.rmSync(dir, { recursive: true, force: true });
}
