// Checks career pathways on the server: modules in order with a gap between
// them, correct practice and a passing project, the live simulation, and a
// minimum study period before the certificate; then public verification. Runs on disposable PostgreSQL;
// requires initdb, pg_ctl and psql on PATH (run as a non-root user).
// Never connects to the production database.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { projectData } from "../scripts/lib/project-data.mjs";

import { passingProject } from "./lib/pathway-helpers.mjs";

const { LIVE_SCENARIOS } = projectData("src/lib/illum-world/live/index.ts");
const { allTasks } = projectData("src/lib/illum-world/live/marking.ts");
const { PATHWAYS } = projectData("src/lib/illum-world/pathways/index.ts");


const MIGRATIONS = [
  "20261114113213_learning_school_products",
  "20261114121159_learning_school_private_endpoints",
  "20261115120000_world_course_completions",
  "20261115130000_world_course_practical_work",
  "20261204233000_assign_world_simulations",
  "20261205120000_live_scenarios",
  "20261205120100_live_scenario_keys_data",
  "20261205120200_live_roles_require_live",
  "20261205130000_career_pathways",
  // Every generated keys file, oldest first, so new pathways are tested automatically.
  ...fs.readdirSync("supabase/migrations").filter((f) => f.endsWith("_pathway_keys_data.sql")).sort().map((f) => f.replace(/\.sql$/, "")),
];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "illuminated-pathway-pg-"));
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
  run("pg_ctl", ["-D", data, "-l", path.join(dir, "server.log"), "-o", `-k ${dir} -p 6553 -c listen_addresses=''`, "-w", "start"]);
  started = true;
  const args = ["-h", dir, "-p", "6553", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-X", "-q", "-A", "-t"];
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
  const text = (value) => `'${value.replaceAll("'", "''")}'`;
  const last = (out) => out.split("\n").pop();
  for (const p of PATHWAYS) {
    const live = LIVE_SCENARIOS.find((s) => s.role === p.role);
    const submit = (m, answers, project = passingProject(m.project)) => `public.submit_pathway_module('${p.id}','${m.id}',${json(answers)},${text(project)})`;
    const correct = (m) => Object.fromEntries(m.practice.map((t) => [t.id, t.answer]));
    const [first, second] = p.modules;

    sql(expectError(S, submit(first, correct(first)), "Start the pathway first"));
    sql(asUser(S, `select public.start_pathway('${p.id}')`));
    sql(expectError(S, submit(second, correct(second)), "Finish the previous module first"));
    const wrong = { ...correct(first), [first.practice[0].id]: first.practice[0].kind === "number" ? first.practice[0].answer + 99 : "zz" };
    sql(expectError(S, submit(first, wrong), "Complete every practice task correctly"));
    sql(expectError(S, submit(first, correct(first), "Too short."), "Complete the project"));
    sql(asUser(S, `select ${submit(first, correct(first))}`));
    sql(expectError(S, submit(second, correct(second)), "Next module opens later"));

    // Work through the rest, moving the clock past the gap each time.
    for (const m of p.modules.slice(1)) {
      sql(`update public.world_pathway_modules set completed_at = completed_at - interval '21 hours' where user_id='${S}' and pathway_id='${p.id}'`);
      sql(asUser(S, `select ${submit(m, correct(m))}`));
    }
    check(sql(`select count(*) from public.world_pathway_modules where user_id='${S}' and pathway_id='${p.id}'`) === String(p.modules.length), `${p.id}: not every module saved`);

    // Certificate needs the live simulation and the minimum study period.
    sql(expectError(S, `public.complete_pathway('${p.id}')`, "Complete the live simulation first"));
    const liveAnswers = Object.fromEntries(allTasks(live).map((t) => [t.id, t.kind === "written" ? t.model : t.answer]));
    sql(asUser(S, `select public.complete_world_scenario('${p.role}', ${json(liveAnswers)})`));
    sql(expectError(S, `public.complete_pathway('${p.id}')`, "Minimum study period not reached"));
    sql(`update public.world_pathway_enrolments set started_at = now() - interval '${p.minDays} days 1 hour' where user_id='${S}'`);
    const cert = JSON.parse(last(sql(asUser(S, `select row_to_json(c) from public.complete_pathway('${p.id}') c`))));
    check(cert.hours >= 30 && cert.learner === "pupil", `${p.id}: completion record wrong`);

    // Public verification by id; nobody else's progress is visible.
    const shown = JSON.parse(last(sql(`set role anon; select row_to_json(v) from public.verify_pathway_certificate('${cert.id}') v; reset role;`)));
    check(shown.pathway_id === p.id && Object.keys(shown).sort().join() === "completed_at,hours,learner,pathway_id,started_at", `${p.id}: verification wrong`);
    check(last(sql(asUser(O, `select count(*) from public.world_pathway_modules`))) === "0", "Other users can see module work");
    sql(asUser(S, `select public.set_pathway_certificate_verification('${p.id}', false)`));
    check(last(sql(`set role anon; select count(*) from public.verify_pathway_certificate('${cert.id}'); reset role;`)) === "0", "Hidden certificate still verifies");
  }
  sql(`set role anon; do $$ begin perform public.start_pathway('data-analyst'); raise exception 'expected failure'; exception when insufficient_privilege then null; end $$; reset role;`);

  console.log(`Pathway checks passed for ${PATHWAYS.length} pathway(s): order, gap between modules, marking, live simulation, minimum period, verification and privacy.`);
} finally {
  if (started) run("pg_ctl", ["-D", data, "-m", "immediate", "-w", "stop"]);
  fs.rmSync(dir, { recursive: true, force: true });
}
