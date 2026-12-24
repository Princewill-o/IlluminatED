-- Brings the live IlluminatED database up to date (checked against it on 23 December 2026).
-- Paste into Supabase > SQL Editor > New query > Run. It adds tables, columns and functions, deletes no
-- data, and is one transaction: if anything fails, nothing changes. Run it once.
begin;

-- ───── 20261112170000_parody_item_names ─────
-- Display names only: put back the parody brand names the game uses (no real company names).
-- IDs, ownership, prices and unlock requirements are unchanged.
update public.cosmetic_items as item
set name = parody.name
from (values
  ('top-tracksuit', 'Psyke tracksuit'),
  ('hat-hardhat', 'Tesler hard hat'),
  ('hat-chef', 'Gregz chef hat'),
  ('face-shades', 'Netflics shades'),
  ('held-laptop', 'Macrosoft laptop'),
  ('pet-robot', 'Goggle robot'),
  ('pet-dog', 'Barklays pup'),
  ('pet-cow', 'Tescow calf')
) as parody(id, name)
where item.id = parody.id;

-- ───── 20261115023004_cosmetic_display_names ─────
-- Match the game wardrobe catalogue while keeping item IDs and unlock requirements.
update public.cosmetic_items as item
set name = display.name
from (values
  ('top-tracksuit', 'Nike tracksuit'),
  ('hat-hardhat', 'Tesla hard hat'),
  ('hat-chef', 'Greggs chef hat'),
  ('face-shades', 'Netflix shades'),
  ('held-laptop', 'Microsoft laptop'),
  ('pet-robot', 'Google robot'),
  ('pet-dog', 'Barclays pup'),
  ('pet-cow', 'Tesco calf')
) as display(id, name)
where item.id = display.id;

-- ───── 20261118230000_player_bikes ─────
-- Own a bike: one custom bike per player, kept in the garage. Prices match src/game/core/bikes.ts (BIKE_FRAMES).
create table if not exists public.player_bikes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  frame text not null check (frame in ('city', 'bmx', 'road', 'ebike')),
  colour text not null check (colour ~ '^#[0-9a-fA-F]{6}$'),
  updated_at timestamptz not null default now()
);
alter table public.player_bikes enable row level security;
drop policy if exists "read own bike" on public.player_bikes;
create policy "read own bike" on public.player_bikes for select to authenticated using (user_id = (select auth.uid()));

-- Buys a new frame (charged) or repaints the frame you already own (free). Returns the Clout left.
create or replace function public.bike_buy(p_frame text, p_colour text) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  price integer := case p_frame when 'city' then 60 when 'bmx' then 90 when 'road' then 140 when 'ebike' then 220 end;
  current_frame text;
  left_over integer;
begin
  if uid is null or not private.is_active_member() then raise exception 'not_allowed'; end if;
  if price is null or p_colour !~ '^#[0-9a-fA-F]{6}$' then raise exception 'unknown_item'; end if;
  select frame into current_frame from public.player_bikes where user_id = uid;
  if current_frame is distinct from p_frame then perform private.spend_clout(uid, price); end if;
  insert into public.player_bikes (user_id, frame, colour) values (uid, p_frame, p_colour)
  on conflict (user_id) do update set frame = excluded.frame, colour = excluded.colour, updated_at = now();
  select clout into left_over from public.player_stats where user_id = uid;
  return left_over;
end;
$$;
revoke all on function public.bike_buy(text, text) from public, anon;
grant execute on function public.bike_buy(text, text) to authenticated;

-- ───── 20261204230000_demo_requests_universities_employers ─────
-- IllumWorld demo requests now come from universities and employers too.
alter table public.demo_requests drop constraint if exists demo_requests_organisation_type_check;
alter table public.demo_requests add constraint demo_requests_organisation_type_check
  check (organisation_type in ('individual', 'school', 'college', 'sixth-form', 'university', 'trust', 'employer', 'other'));

-- ───── 20261204233000_assign_world_simulations ─────
-- Classes can be assigned any IllumWorld workplace simulation (role contract).
-- A simulation assignment is completed by the server-verified course completion
-- (complete_world_course), never by a score sent from the browser.

create or replace function private.learning_assignment_create(p_class uuid,p_product text,p_slug text,p_title text,p_due timestamptz default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
  if auth.uid() is null or not private.owns_class(p_class) then raise exception 'not_allowed'; end if;
  if not ((p_product='world' and (p_slug='tech-repair-trainee' or exists(select 1 from public.world_course_keys k where k.role_id=p_slug))) or
    (p_product='maths' and p_slug in ('percentages','ratio-proportion','profit-financial-maths')) or
    (p_product='science' and p_slug in ('cells-microscopy','particles-materials','electricity-circuits')) or
    (p_product='english' and p_slug in ('reading-evidence','language-analysis','writing-audience'))) then raise exception 'invalid_resource'; end if;
  if p_title is null or length(trim(p_title)) not between 2 and 120 or (p_due is not null and p_due<=now()) then raise exception 'invalid'; end if;
  if (select count(*) from public.learning_assignments where class_id=p_class and created_at>now()-interval '1 hour')>=30 then raise exception 'rate_limit'; end if;
  insert into public.learning_assignments(class_id,product,resource_slug,title,due_at,created_by)
  values(p_class,p_product,p_slug,trim(p_title),p_due,auth.uid()) returning id into result;
  return result;
end; $$;
revoke all on function private.learning_assignment_create(uuid,text,text,text,timestamptz) from public,anon;
grant execute on function private.learning_assignment_create(uuid,text,text,text,timestamptz) to authenticated;

-- Mark the caller's simulation assignments for a role as completed when they
-- hold a verified completion. Copies the handover note so the teacher can read it.
create function private.learning_world_sync(p_role text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null or p_role is null or p_role='tech-repair-trainee' then return; end if;
  insert into public.learning_assignment_progress(assignment_id,user_id,status,written_response,submitted_at)
  select a.id,auth.uid(),'completed',left(c.work->>'handover',12000),c.completed_at
  from public.learning_assignments a
  join public.world_course_completions c on c.user_id=auth.uid() and c.role_id=a.resource_slug
  where a.product='world' and a.resource_slug=p_role and private.in_class(a.class_id)
  on conflict(assignment_id,user_id) do update set
    status='completed',
    written_response=coalesce(public.learning_assignment_progress.written_response,excluded.written_response),
    submitted_at=coalesce(public.learning_assignment_progress.submitted_at,excluded.submitted_at)
  where public.learning_assignment_progress.status<>'completed';
end; $$;
revoke all on function private.learning_world_sync(text) from public,anon,authenticated;

-- Opening an assignment link records "started"; a simulation finished earlier
-- (before it was assigned) counts straight away.
create or replace function private.learning_assignment_start(p_assignment uuid)
returns void language plpgsql security definer set search_path='' as $$
declare a public.learning_assignments;
begin
  select * into a from public.learning_assignments where id=p_assignment;
  perform private.learning_record_progress(p_assignment,a.product,a.resource_slug,'started',null,null,null);
  if a.product='world' then perform private.learning_world_sync(a.resource_slug); end if;
end; $$;
revoke all on function private.learning_assignment_start(uuid) from public,anon;
grant execute on function private.learning_assignment_start(uuid) to authenticated;

-- Same checks as 20261115130000, plus syncing class assignments on completion.
create or replace function public.complete_world_course(p_role text,p_answers jsonb,p_work jsonb)
returns public.world_course_completions
language plpgsql security definer set search_path='' as $$
declare
 expected jsonb;
 expected_total integer;
 account_name text;
 result public.world_course_completions;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 select answers,work_total into expected,expected_total from public.world_course_keys where role_id=p_role;
 if expected is null or p_answers is distinct from expected then raise exception 'Complete all course checks'; end if;
 if p_work is null or jsonb_typeof(p_work) <> 'object'
 or (p_work->'decisions') is distinct from '{"R1":"accept","R2":"hold","R3":"escalate","R4":"accept"}'::jsonb
 or jsonb_typeof(p_work->'total') is distinct from 'string'
 or (p_work->>'total') !~ '^[0-9]{1,6}$'
 then raise exception 'Complete practical decisions and calculation'; end if;
 if (p_work->>'total')::integer is distinct from expected_total then raise exception 'Check the work total'; end if;
 if jsonb_typeof(p_work->'owner') is distinct from 'string'
 or length(btrim(p_work->>'owner')) < 3 or length(p_work->>'owner') > 100
 or jsonb_typeof(p_work->'handover') is distinct from 'string'
 or length(btrim(p_work->>'handover')) < 80 or length(p_work->>'handover') > 2000
 or (p_work->>'handover') !~* '\mR2\M' or (p_work->>'handover') !~* '\mR3\M'
 then raise exception 'Complete the handover owner and references'; end if;
 select username into account_name from public.profiles where id=auth.uid();
 if account_name is null then raise exception 'Account profile required'; end if;
 insert into public.world_course_completions(user_id,role_id,learner,answers,work)
 values(auth.uid(),p_role,account_name,p_answers,p_work)
 on conflict(user_id,role_id) do update set work = coalesce(public.world_course_completions.work,excluded.work);
 select * into result from public.world_course_completions where user_id=auth.uid() and role_id=p_role;
 perform private.learning_world_sync(p_role);
 return result;
end;
$$;
revoke all on function public.complete_world_course(text,jsonb,jsonb) from public;
grant execute on function public.complete_world_course(text,jsonb,jsonb) to authenticated;

-- ───── 20261204235000_careers_report ─────
-- Careers-leader report.
-- 'classes': a teacher's own classes, per pupil (username, completed simulations
--   by role and date, simulation assignments). Never answers or handover text.
-- 'school':  a principal's whole school, totals only (as school_overview).

create function private.careers_report(p_scope text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare sid uuid; result jsonb;
begin
  if auth.uid() is null then raise exception 'not_allowed'; end if;

  if p_scope = 'school' then
    sid := private.principal_school();
    if sid is null then raise exception 'not_allowed'; end if;
    with pupils as (
      select m.user_id from public.school_memberships m where m.school_id = sid and m.role = 'student'
    ), done as (
      select c.user_id, c.role_id, c.completed_at from public.world_course_completions c
      where c.user_id in (select user_id from pupils)
    ), cls as (
      select c.id, c.name, c.subject from public.classes c
      where c.school_id = sid
         or c.owner_id in (select m.user_id from public.school_memberships m where m.school_id = sid and m.role = 'teacher')
    ), asg as (
      select a.id, a.class_id from public.learning_assignments a
      where a.class_id in (select id from cls) and a.product = 'world' and a.resource_slug <> 'tech-repair-trainee'
    )
    select jsonb_build_object(
      'scope', 'school',
      'school', (select s.name from public.school_licences s where s.id = sid),
      'pupils', (select count(*) from pupils),
      'activePupils', (select count(distinct user_id) from done),
      'completions', (select count(*) from done),
      'completionsLast30', (select count(*) from done where completed_at > now() - interval '30 days'),
      'assignmentsSet', (select count(*) from asg),
      'assignmentsCompleted', (select count(*) from public.learning_assignment_progress p where p.assignment_id in (select id from asg) and p.status = 'completed'),
      'roles', coalesce((select jsonb_agg(jsonb_build_object('role', role_id, 'learners', n) order by n desc, role_id)
        from (select role_id, count(distinct user_id) n from done group by role_id) r), '[]'::jsonb),
      'classes', coalesce((select jsonb_agg(jsonb_build_object(
          'name', cls.name, 'subject', cls.subject,
          'learners', (select count(*) from public.class_members cm where cm.class_id = cls.id),
          'active', (select count(distinct d.user_id) from done d join public.class_members cm on cm.user_id = d.user_id and cm.class_id = cls.id),
          'assigned', (select count(*) from asg where asg.class_id = cls.id),
          'assignedCompleted', (select count(*) from public.learning_assignment_progress p join asg on asg.id = p.assignment_id where asg.class_id = cls.id and p.status = 'completed')
        ) order by cls.name) from cls), '[]'::jsonb)
    ) into result;
    return result;
  end if;

  if p_scope = 'classes' then
    with cls as (
      select c.id, c.name, c.subject from public.classes c
      where c.owner_id = (select auth.uid()) and private.owns_class(c.id)
    ), members as (
      select cm.class_id, cm.user_id, p.username::text as username
      from public.class_members cm join cls on cls.id = cm.class_id
      left join public.profiles p on p.id = cm.user_id
    ), done as (
      select c.user_id, c.role_id, c.completed_at from public.world_course_completions c
      where c.user_id in (select user_id from members)
    ), asg as (
      select a.id, a.class_id from public.learning_assignments a
      where a.class_id in (select id from cls) and a.product = 'world' and a.resource_slug <> 'tech-repair-trainee'
    )
    select jsonb_build_object(
      'scope', 'classes',
      'classes', coalesce((select jsonb_agg(jsonb_build_object(
          'id', cls.id, 'name', cls.name, 'subject', cls.subject,
          'learners', (select count(*) from members m where m.class_id = cls.id),
          'assigned', (select count(*) from asg where asg.class_id = cls.id)
        ) order by cls.name) from cls), '[]'::jsonb),
      'pupils', coalesce((select jsonb_agg(jsonb_build_object(
          'classId', m.class_id,
          'username', coalesce(m.username, 'pupil'),
          'completions', coalesce((select jsonb_agg(jsonb_build_object('role', d.role_id, 'at', d.completed_at) order by d.completed_at)
              from done d where d.user_id = m.user_id), '[]'::jsonb),
          'assignedCompleted', (select count(*) from public.learning_assignment_progress p join asg on asg.id = p.assignment_id
              where asg.class_id = m.class_id and p.user_id = m.user_id and p.status = 'completed'),
          'assignedStarted', (select count(*) from public.learning_assignment_progress p join asg on asg.id = p.assignment_id
              where asg.class_id = m.class_id and p.user_id = m.user_id and p.status = 'started')
        ) order by m.username) from members m), '[]'::jsonb)
    ) into result;
    return result;
  end if;

  raise exception 'invalid_scope';
end; $$;
revoke all on function private.careers_report(text) from public, anon;
grant execute on function private.careers_report(text) to authenticated;

create function public.careers_report(p_scope text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select private.careers_report(p_scope);
$$;
revoke all on function public.careers_report(text) from public, anon;
grant execute on function public.careers_report(text) to authenticated;

-- ───── 20261205110000_verify_world_certificates ─────
-- Public verification of IllumWorld simulation certificates (IW-<completion id>).
-- Returns only what is printed on the certificate: name shown, simulation and
-- completion date. Lookup is by the unguessable completion id, so records
-- cannot be listed or searched. Learners can withdraw verification.

alter table public.world_course_completions
  add column if not exists verification_hidden_at timestamptz;

create function private.verify_world_certificate(p_id uuid)
returns table(role_id text, learner text, completed_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.role_id, c.learner, c.completed_at
  from public.world_course_completions c
  where c.id = p_id and c.verification_hidden_at is null;
$$;
revoke all on function private.verify_world_certificate(uuid) from public;
grant execute on function private.verify_world_certificate(uuid) to anon, authenticated;

create function public.verify_world_certificate(p_id uuid)
returns table(role_id text, learner text, completed_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  select * from private.verify_world_certificate(p_id);
$$;
revoke all on function public.verify_world_certificate(uuid) from public;
grant execute on function public.verify_world_certificate(uuid) to anon, authenticated;

-- The learner can turn public verification of their own certificate off and on.
create function private.set_world_certificate_verification(p_role text, p_public boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_allowed'; end if;
  update public.world_course_completions
     set verification_hidden_at = case when p_public then null else now() end
   where user_id = auth.uid() and role_id = p_role;
  if not found then raise exception 'not_found'; end if;
end; $$;
revoke all on function private.set_world_certificate_verification(text, boolean) from public, anon;
grant execute on function private.set_world_certificate_verification(text, boolean) to authenticated;

create function public.set_world_certificate_verification(p_role text, p_public boolean)
returns void language sql security invoker set search_path = '' as $$
  select private.set_world_certificate_verification(p_role, p_public);
$$;
revoke all on function public.set_world_certificate_verification(text, boolean) from public, anon;
grant execute on function public.set_world_certificate_verification(text, boolean) to authenticated;

-- ───── 20261205120000_live_scenarios ─────
-- Live workplace simulations: the server keeps its own key and decides
-- completion. Structured answers must match exactly; numbers within a
-- tolerance; written work must meet length and content checks.

create table public.world_scenario_keys (
  role_id text primary key references public.world_course_keys(role_id),
  key jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.world_scenario_keys enable row level security;
revoke all on public.world_scenario_keys from anon, authenticated;

create function private.complete_world_scenario(p_role text, p_answers jsonb)
returns public.world_course_completions
language plpgsql security definer set search_path = '' as $$
declare
  k jsonb;
  item record;
  answer text;
  pattern text;
  account_name text;
  result public.world_course_completions;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  select key into k from public.world_scenario_keys where role_id = p_role;
  if k is null then raise exception 'No live simulation for this role'; end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' or length(p_answers::text) > 40000 then raise exception 'Invalid answers'; end if;

  for item in select * from jsonb_each(k->'exact') loop
    if (p_answers -> item.key) is distinct from item.value then raise exception 'Complete every task correctly'; end if;
  end loop;

  for item in select * from jsonb_each(k->'numbers') loop
    if jsonb_typeof(p_answers -> item.key) is distinct from 'number'
       or abs((p_answers ->> item.key)::numeric - (item.value ->> 'answer')::numeric) > (item.value ->> 'tolerance')::numeric + 0.000000001
    then raise exception 'Complete every task correctly'; end if;
  end loop;

  for item in select * from jsonb_each(k->'written') loop
    if jsonb_typeof(p_answers -> item.key) is distinct from 'string' then raise exception 'Complete the written work'; end if;
    answer := btrim(p_answers ->> item.key);
    if length(answer) > 4000
       or coalesce(array_length(regexp_split_to_array(answer, '\s+'), 1), 0) < (item.value ->> 'min_words')::int
    then raise exception 'Complete the written work'; end if;
    for pattern in select jsonb_array_elements_text(item.value -> 'patterns') loop
      if answer !~* pattern then raise exception 'Complete the written work'; end if;
    end loop;
  end loop;

  select username into account_name from public.profiles where id = auth.uid();
  if account_name is null then raise exception 'Account profile required'; end if;

  insert into public.world_course_completions(user_id, role_id, learner, answers, work)
  values (auth.uid(), p_role, account_name, p_answers,
          jsonb_build_object('mode', 'live', 'version', k -> 'version', 'handover', left(p_answers ->> (k ->> 'deliverable'), 2000)))
  on conflict (user_id, role_id) do update set work = coalesce(public.world_course_completions.work, excluded.work);

  select * into result from public.world_course_completions where user_id = auth.uid() and role_id = p_role;
  perform private.learning_world_sync(p_role);
  return result;
end; $$;
revoke all on function private.complete_world_scenario(text, jsonb) from public, anon;
grant execute on function private.complete_world_scenario(text, jsonb) to authenticated;

create function public.complete_world_scenario(p_role text, p_answers jsonb)
returns public.world_course_completions
language sql security invoker set search_path = '' as $$
  select private.complete_world_scenario(p_role, p_answers);
$$;
revoke all on function public.complete_world_scenario(text, jsonb) from public, anon;
grant execute on function public.complete_world_scenario(text, jsonb) to authenticated;

-- ───── 20261205120100_live_scenario_keys_data ─────
-- Generated by scripts/generate-live-keys.ts. Do not edit by hand.
insert into public.world_scenario_keys(role_id, key) values
  ('software-engineer', $key${"version":1,"exact":{"se-rank-tickets":["checkout","search","icon","typo"],"se-faulty-line":["7"],"se-fix":"a","se-tests":["boundary","no-code","with-code"],"se-review":"pence","se-release":"train"},"numbers":{"se-expected-total":{"answer":36,"tolerance":0.001}},"written":{"se-update":{"min_words":45,"patterns":["deliver","(fix|releas|live|deployed)","test","(affected|order|refund|customer)"]}},"deliverable":"se-update"}$key$::jsonb),
  ('data-analyst', $key${"version":1,"exact":{"da-clarify":"metric","da-bad-rows":["r14","r15","r7"],"da-rank-stores":["station","riverside","high-street"],"da-chart":"bar","da-pushback":"explain"},"numbers":{"da-station-rate":{"answer":17.9,"tolerance":0.05}},"written":{"da-recommendation":{"min_words":40,"patterns":["station","(17\\.9|per staff hour)","(two weekends|only|limited|caveat|removed|excluded|duplicate)"]}},"deliverable":"da-recommendation"}$key$::jsonb),
  ('cybersecurity-analyst', $key${"version":1,"exact":{"cy-linked":["a1","a2","a3"],"cy-indicators":["1","2","5","6"],"cy-contain":["block","purge","rule","sessions"],"cy-escalate":"notify"},"numbers":{},"written":{"cy-summary":{"min_words":50,"patterns":["phish","(reset|revok)","forward","(block|purg|remov)","(dpo|data protection|incident manager|escalat)"]}},"deliverable":"cy-summary"}$key$::jsonb),
  ('career-healthcare-nurse', $key${"version":1,"exact":{"nu-rank":["hughes","khan","carter","price"],"nu-escalate":"emergency","nu-allergy":"stop"},"numbers":{"nu-score":{"answer":9,"tolerance":0}},"written":{"nu-sbar":{"min_words":45,"patterns":["(news|score)","confus","(pulse|heart rate|112|resp|22|temperature|38)","(hip|surgery|operation|post-op)","(review|come|attend|see him|assess)"]}},"deliverable":"nu-sbar"}$key$::jsonb)
on conflict(role_id) do update set key = excluded.key, updated_at = now();

-- ───── 20261205120200_live_roles_require_live ─────
-- Roles with a live simulation award certificates only through it
-- (complete_world_scenario). Same checks as 20261204233000 otherwise.
create or replace function public.complete_world_course(p_role text,p_answers jsonb,p_work jsonb)
returns public.world_course_completions
language plpgsql security definer set search_path='' as $$
declare
 expected jsonb;
 expected_total integer;
 account_name text;
 result public.world_course_completions;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 if exists(select 1 from public.world_scenario_keys k where k.role_id = p_role) then raise exception 'Use the live simulation for this role'; end if;
 select answers,work_total into expected,expected_total from public.world_course_keys where role_id=p_role;
 if expected is null or p_answers is distinct from expected then raise exception 'Complete all course checks'; end if;
 if p_work is null or jsonb_typeof(p_work) <> 'object'
 or (p_work->'decisions') is distinct from '{"R1":"accept","R2":"hold","R3":"escalate","R4":"accept"}'::jsonb
 or jsonb_typeof(p_work->'total') is distinct from 'string'
 or (p_work->>'total') !~ '^[0-9]{1,6}$'
 then raise exception 'Complete practical decisions and calculation'; end if;
 if (p_work->>'total')::integer is distinct from expected_total then raise exception 'Check the work total'; end if;
 if jsonb_typeof(p_work->'owner') is distinct from 'string'
 or length(btrim(p_work->>'owner')) < 3 or length(p_work->>'owner') > 100
 or jsonb_typeof(p_work->'handover') is distinct from 'string'
 or length(btrim(p_work->>'handover')) < 80 or length(p_work->>'handover') > 2000
 or (p_work->>'handover') !~* '\mR2\M' or (p_work->>'handover') !~* '\mR3\M'
 then raise exception 'Complete the handover owner and references'; end if;
 select username into account_name from public.profiles where id=auth.uid();
 if account_name is null then raise exception 'Account profile required'; end if;
 insert into public.world_course_completions(user_id,role_id,learner,answers,work)
 values(auth.uid(),p_role,account_name,p_answers,p_work)
 on conflict(user_id,role_id) do update set work = coalesce(public.world_course_completions.work,excluded.work);
 select * into result from public.world_course_completions where user_id=auth.uid() and role_id=p_role;
 perform private.learning_world_sync(p_role);
 return result;
end;
$$;
revoke all on function public.complete_world_course(text,jsonb,jsonb) from public;
grant execute on function public.complete_world_course(text,jsonb,jsonb) to authenticated;

-- ───── 20261205130000_career_pathways ─────
-- Career pathways: multi-week programmes. The server decides everything that
-- makes the certificate meaningful: each module's practice and project pass,
-- modules are done in order with at least `gap_hours` between them, the role's
-- live simulation is complete, and at least `min_days` have passed since
-- enrolment.

create table public.world_pathway_keys (
  pathway_id text primary key,
  key jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.world_pathway_keys enable row level security;
revoke all on public.world_pathway_keys from anon, authenticated;

create table public.world_pathway_enrolments (
  user_id uuid not null references auth.users(id) on delete cascade,
  pathway_id text not null references public.world_pathway_keys(pathway_id),
  started_at timestamptz not null default now(),
  primary key (user_id, pathway_id)
);
alter table public.world_pathway_enrolments enable row level security;
revoke all on public.world_pathway_enrolments from anon, authenticated;
grant select on public.world_pathway_enrolments to authenticated;
create policy own_enrolments on public.world_pathway_enrolments for select to authenticated using (user_id = (select auth.uid()));

create table public.world_pathway_modules (
  user_id uuid not null references auth.users(id) on delete cascade,
  pathway_id text not null,
  module_id text not null,
  answers jsonb not null,
  project text not null,
  evidence_url text,
  completed_at timestamptz not null default now(),
  primary key (user_id, pathway_id, module_id),
  foreign key (user_id, pathway_id) references public.world_pathway_enrolments(user_id, pathway_id) on delete cascade
);
alter table public.world_pathway_modules enable row level security;
revoke all on public.world_pathway_modules from anon, authenticated;
grant select on public.world_pathway_modules to authenticated;
create policy own_modules on public.world_pathway_modules for select to authenticated using (user_id = (select auth.uid()));

create table public.world_pathway_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pathway_id text not null references public.world_pathway_keys(pathway_id),
  learner text not null,
  started_at timestamptz not null,
  completed_at timestamptz not null default now(),
  hours integer not null,
  verification_hidden_at timestamptz,
  unique (user_id, pathway_id)
);
alter table public.world_pathway_completions enable row level security;
revoke all on public.world_pathway_completions from anon, authenticated;
grant select on public.world_pathway_completions to authenticated;
create policy own_pathway_completions on public.world_pathway_completions for select to authenticated using (user_id = (select auth.uid()));

-- Checks structured answers and written work against a key of the shape
-- {exact, numbers, project:{min_words, patterns}}. Raises on failure.
create function private.check_pathway_module(k jsonb, p_answers jsonb, p_project text)
returns void language plpgsql immutable set search_path = '' as $$
declare item record; pattern text; body text := btrim(coalesce(p_project, ''));
begin
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' or length(p_answers::text) > 20000 then raise exception 'Invalid answers'; end if;
  for item in select * from jsonb_each(k->'exact') loop
    if (p_answers -> item.key) is distinct from item.value then raise exception 'Complete every practice task correctly'; end if;
  end loop;
  for item in select * from jsonb_each(k->'numbers') loop
    if jsonb_typeof(p_answers -> item.key) is distinct from 'number'
       or abs((p_answers ->> item.key)::numeric - (item.value ->> 'answer')::numeric) > (item.value ->> 'tolerance')::numeric + 0.000000001
    then raise exception 'Complete every practice task correctly'; end if;
  end loop;
  if length(body) > 12000 or coalesce(array_length(regexp_split_to_array(body, '\s+'), 1), 0) < (k #>> '{project,min_words}')::int
  then raise exception 'Complete the project'; end if;
  for pattern in select jsonb_array_elements_text(k #> '{project,patterns}') loop
    if body !~* pattern then raise exception 'Complete the project'; end if;
  end loop;
end; $$;
revoke all on function private.check_pathway_module(jsonb, jsonb, text) from public, anon, authenticated;

create function private.start_pathway(p_pathway text)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare started timestamptz;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  if not exists (select 1 from public.world_pathway_keys where pathway_id = p_pathway) then raise exception 'Unknown pathway'; end if;
  insert into public.world_pathway_enrolments(user_id, pathway_id) values (auth.uid(), p_pathway) on conflict do nothing;
  select started_at into started from public.world_pathway_enrolments where user_id = auth.uid() and pathway_id = p_pathway;
  return started;
end; $$;

create function private.submit_pathway_module(p_pathway text, p_module text, p_answers jsonb, p_project text, p_evidence text)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare k jsonb; idx int; previous text; last_done timestamptz; done timestamptz;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  select key into k from public.world_pathway_keys where pathway_id = p_pathway;
  if k is null then raise exception 'Unknown pathway'; end if;
  if not exists (select 1 from public.world_pathway_enrolments where user_id = auth.uid() and pathway_id = p_pathway) then raise exception 'Start the pathway first'; end if;
  select ord - 1 into idx from jsonb_array_elements_text(k->'order') with ordinality as o(m, ord) where m = p_module;
  if idx is null then raise exception 'Unknown module'; end if;
  if exists (select 1 from public.world_pathway_modules where user_id = auth.uid() and pathway_id = p_pathway and module_id = p_module) then
    select completed_at into done from public.world_pathway_modules where user_id = auth.uid() and pathway_id = p_pathway and module_id = p_module;
    return done;
  end if;
  if idx > 0 then
    previous := k->'order'->>(idx - 1);
    select completed_at into last_done from public.world_pathway_modules where user_id = auth.uid() and pathway_id = p_pathway and module_id = previous;
    if last_done is null then raise exception 'Finish the previous module first'; end if;
    if now() < last_done + make_interval(hours => (k->>'gap_hours')::int) then raise exception 'Next module opens later'; end if;
  end if;
  if p_evidence is not null and (length(p_evidence) > 500 or p_evidence !~ '^https://') then raise exception 'Evidence must be an https link'; end if;
  perform private.check_pathway_module(k->'modules'->p_module, p_answers, p_project);
  insert into public.world_pathway_modules(user_id, pathway_id, module_id, answers, project, evidence_url)
  values (auth.uid(), p_pathway, p_module, p_answers, btrim(p_project), nullif(btrim(coalesce(p_evidence, '')), ''))
  returning completed_at into done;
  return done;
end; $$;

create function private.complete_pathway(p_pathway text)
returns public.world_pathway_completions language plpgsql security definer set search_path = '' as $$
declare k jsonb; started timestamptz; account_name text; result public.world_pathway_completions;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  select key into k from public.world_pathway_keys where pathway_id = p_pathway;
  if k is null then raise exception 'Unknown pathway'; end if;
  select * into result from public.world_pathway_completions where user_id = auth.uid() and pathway_id = p_pathway;
  if found then return result; end if;
  select started_at into started from public.world_pathway_enrolments where user_id = auth.uid() and pathway_id = p_pathway;
  if started is null then raise exception 'Start the pathway first'; end if;
  if (select count(*) from public.world_pathway_modules m where m.user_id = auth.uid() and m.pathway_id = p_pathway
      and m.module_id in (select jsonb_array_elements_text(k->'order'))) < jsonb_array_length(k->'order')
  then raise exception 'Finish every module first'; end if;
  if not exists (select 1 from public.world_course_completions c where c.user_id = auth.uid() and c.role_id = k->>'role' and c.work->>'mode' = 'live')
  then raise exception 'Complete the live simulation first'; end if;
  if now() < started + make_interval(days => (k->>'min_days')::int) then raise exception 'Minimum study period not reached'; end if;
  select username into account_name from public.profiles where id = auth.uid();
  if account_name is null then raise exception 'Account profile required'; end if;
  insert into public.world_pathway_completions(user_id, pathway_id, learner, started_at, hours)
  values (auth.uid(), p_pathway, account_name, started, (k->>'hours')::int)
  returning * into result;
  return result;
end; $$;

create function private.verify_pathway_certificate(p_id uuid)
returns table(pathway_id text, learner text, started_at timestamptz, completed_at timestamptz, hours integer)
language sql stable security definer set search_path = '' as $$
  select c.pathway_id, c.learner, c.started_at, c.completed_at, c.hours
  from public.world_pathway_completions c where c.id = p_id and c.verification_hidden_at is null;
$$;

create function private.set_pathway_certificate_verification(p_pathway text, p_public boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_allowed'; end if;
  update public.world_pathway_completions set verification_hidden_at = case when p_public then null else now() end
   where user_id = auth.uid() and pathway_id = p_pathway;
  if not found then raise exception 'not_found'; end if;
end; $$;

revoke all on function private.start_pathway(text) from public, anon;
revoke all on function private.submit_pathway_module(text, text, jsonb, text, text) from public, anon;
revoke all on function private.complete_pathway(text) from public, anon;
revoke all on function private.verify_pathway_certificate(uuid) from public;
revoke all on function private.set_pathway_certificate_verification(text, boolean) from public, anon;
grant execute on function private.start_pathway(text) to authenticated;
grant execute on function private.submit_pathway_module(text, text, jsonb, text, text) to authenticated;
grant execute on function private.complete_pathway(text) to authenticated;
grant execute on function private.verify_pathway_certificate(uuid) to anon, authenticated;
grant execute on function private.set_pathway_certificate_verification(text, boolean) to authenticated;

create function public.start_pathway(p_pathway text) returns timestamptz language sql security invoker set search_path = '' as $$ select private.start_pathway(p_pathway); $$;
create function public.submit_pathway_module(p_pathway text, p_module text, p_answers jsonb, p_project text, p_evidence text default null) returns timestamptz language sql security invoker set search_path = '' as $$ select private.submit_pathway_module(p_pathway, p_module, p_answers, p_project, p_evidence); $$;
create function public.complete_pathway(p_pathway text) returns public.world_pathway_completions language sql security invoker set search_path = '' as $$ select private.complete_pathway(p_pathway); $$;
create function public.verify_pathway_certificate(p_id uuid) returns table(pathway_id text, learner text, started_at timestamptz, completed_at timestamptz, hours integer) language sql stable security invoker set search_path = '' as $$ select * from private.verify_pathway_certificate(p_id); $$;
create function public.set_pathway_certificate_verification(p_pathway text, p_public boolean) returns void language sql security invoker set search_path = '' as $$ select private.set_pathway_certificate_verification(p_pathway, p_public); $$;

revoke all on function public.start_pathway(text) from public, anon;
revoke all on function public.submit_pathway_module(text, text, jsonb, text, text) from public, anon;
revoke all on function public.complete_pathway(text) from public, anon;
revoke all on function public.verify_pathway_certificate(uuid) from public;
revoke all on function public.set_pathway_certificate_verification(text, boolean) from public, anon;
grant execute on function public.start_pathway(text) to authenticated;
grant execute on function public.submit_pathway_module(text, text, jsonb, text, text) to authenticated;
grant execute on function public.complete_pathway(text) to authenticated;
grant execute on function public.verify_pathway_certificate(uuid) to anon, authenticated;
grant execute on function public.set_pathway_certificate_verification(text, boolean) to authenticated;

-- ───── 20261205160000_pathway_keys_data ─────
-- Generated by scripts/generate-pathway-keys.ts. Do not edit by hand.
insert into public.world_pathway_keys(pathway_id, key) values
  ('data-analyst', $key${"version":1,"role":"data-analyst","min_days":35,"gap_hours":20,"order":["da-1-question","da-2-spreadsheets","da-3-cleaning","da-4-statistics","da-5-sql","da-6-visualisation","da-7-communicating","da-8-capstone"],"hours":43,"modules":{"da-1-question":{"exact":{"da1-question":"a","da1-metrics":["basket","complaints","revenue"],"da1-stages":["ask","prepare","process","analyse","share","act"]},"numbers":{},"project":{"min_words":120,"patterns":["(decision|decide)","question","(metric|measure)","data","(week|month|year|period|saturday)"]}},"da-2-spreadsheets":{"exact":{"da2-countif":"a","da2-absolute":"a"},"numbers":{"da2-revenue":{"answer":4250,"tolerance":0},"da2-average":{"answer":140,"tolerance":0}},"project":{"min_words":100,"patterns":["sum","average","countif","sumif","(found|finding|shows|noticed|learned|learnt)"]}},"da-3-cleaning":{"exact":{"da3-fix":["age","case","dup"],"da3-missing":"a"},"numbers":{"da3-rows":{"answer":1150,"tolerance":0}},"project":{"min_words":120,"patterns":["duplicat","(missing|blank|empty)","row","(because|reason|so that)"]}},"da-4-statistics":{"exact":{"da4-typical":"median","da4-points":"a"},"numbers":{"da4-median":{"answer":4.5,"tolerance":0},"da4-mean":{"answer":10.3,"tolerance":0.05},"da4-change":{"answer":25,"tolerance":0}},"project":{"min_words":90,"patterns":["mean","median","9\\.2","(outlier|30)"]}},"da-5-sql":{"exact":{"da5-order":["select","from","where","group","having","order"],"da5-count":"a","da5-having":"having"},"numbers":{"da5-sum":{"answer":870,"tolerance":0}},"project":{"min_words":50,"patterns":["select","group by","having","order by","limit"]}},"da-6-visualisation":{"exact":{"da6-time":"line","da6-relationship":"scatter","da6-problems":["3d","axis","title"]},"numbers":{},"project":{"min_words":150,"patterns":["(bar|line|scatter|histogram)","(axis|axes)","title","(colour|color)","(access|contrast|alt text|screen reader)"]}},"da-7-communicating":{"exact":{"da7-headline":"a","da7-structure":["headline","evidence","caveats","next"]},"numbers":{"da7-percent":{"answer":28,"tolerance":0.5}},"project":{"min_words":150,"patterns":["recommend","(15|29|34)","(caveat|limitation|only|excluded|roadworks)","(next|monitor|review)"]}},"da-8-capstone":{"exact":{"da8-personal":["customer-id","email","photo"],"da8-pseudo":"personal","da8-small":"suppress"},"numbers":{},"project":{"min_words":300,"patterns":["question","(source|data\\.gov|ons|dataset)","(clean|removed|duplicat|missing)","(chart|graph|visual)","(caveat|limitation|missing)","recommend"]}}}}$key$::jsonb),
  ('cybersecurity-analyst', $key${"version":1,"role":"cybersecurity-analyst","min_days":35,"gap_hours":20,"order":["cy-1-risk","cy-2-accounts","cy-3-networks","cy-4-phishing","cy-5-logs","cy-6-incident","cy-7-law","cy-8-capstone"],"hours":42,"modules":{"cy-1-risk":{"exact":{"cy1-cia":"a","cy1-vuln":["patch","port","reuse"]},"numbers":{"cy1-score":{"answer":20,"tolerance":0}},"project":{"min_words":150,"patterns":["asset","threat","vulnerab","(risk|likelihood|impact)","(control|mfa|update|backup|training)"]}},"cy-2-accounts":{"exact":{"cy2-best":"a","cy2-call":"a"},"numbers":{"cy2-pin":{"answer":10000,"tolerance":0}},"project":{"min_words":140,"patterns":["(email|first|priority)","password manager","(mfa|multi-factor|two-step|2fa|authenticator)","(reuse|unique)"]}},"cy-3-networks":{"exact":{"cy3-port":"443","cy3-private":["a","b","d"],"cy3-steps":["dns","tcp","tls","http","page"]},"numbers":{},"project":{"min_words":160,"patterns":["dns","ip","443","(https|encrypt)","(padlock|phishing|doesn)"]}},"cy-4-phishing":{"exact":{"cy4-indicators":["dmarc","domain","link","urgent"],"cy4-ransom":"r","cy4-click":["report","reset","watch"]},"numbers":{},"project":{"min_words":160,"patterns":["(sender|domain|from)","link","(urgen|pressure|threat|reward)","(report|delete|block)"]}},"cy-5-logs":{"exact":{"cy5-fp":"scan","cy5-pattern":"spray"},"numbers":{"cy5-fails":{"answer":4,"tolerance":0}},"project":{"min_words":160,"patterns":["brute","(false positive|scan)","(sever|priority|serious|critical|high)","(escalat|reset|block|investigat)"]}},"cy-6-incident":{"exact":{"cy6-order":["prep","detect","contain","post"],"cy6-first":"isolate","cy6-report":["actions","lessons","notified","timeline"]},"numbers":{},"project":{"min_words":180,"patterns":["(09:50|10:05|10:12|timeline)","(disconnect|isolat|contain)","(backup|restor|recover)","(attachment|email|root cause|cause)","(lesson|improve|training|prevent)"]}},"cy-7-law":{"exact":{"cy7-cma":"offence","cy7-ethical":["detail","report","stop"]},"numbers":{"cy7-ico":{"answer":72,"tolerance":0}},"project":{"min_words":140,"patterns":["(vulnerab|issue|problem)","(did not|didn’t|have not|haven’t)","(impact|risk|data)","(fix|resolve|patch)"]}},"cy-8-capstone":{"exact":{"cy8-controls":["access","config","fw","malware","updates"],"cy8-admin":"least"},"numbers":{"cy8-days":{"answer":14,"tolerance":0}},"project":{"min_words":300,"patterns":["risk","firewall","update","(access|mfa|admin)","malware","training"]}}}}$key$::jsonb),
  ('software-engineer', $key${"version":1,"role":"software-engineer","min_days":49,"gap_hours":20,"order":["se-1-stories","se-2-python","se-3-functions","se-4-data","se-5-git","se-6-testing","se-7-web","se-8-sql","se-9-review","se-10-capstone"],"hours":55,"modules":{"se-1-stories":{"exact":{"se1-order":["plan","design","build","test","release","maintain"],"se1-story":"a","se1-criteria":["balance","email","min"]},"numbers":{},"project":{"min_words":180,"patterns":["as a","(given|criteria|accept)","(priorit|first)","(because|so that)"]}},"se-2-python":{"exact":{"se2-input":"str","se2-ticket":"teen"},"numbers":{"se2-ops":{"answer":3,"tolerance":0}},"project":{"min_words":120,"patterns":["input","(int|float)","if ","test"]}},"se-3-functions":{"exact":{"se3-kind":"obo","se3-steps":["repro","read","hyp","check","fix"]},"numbers":{"se3-total":{"answer":16,"tolerance":0}},"project":{"min_words":180,"patterns":["off-by-one","type","hypothes","(fix|test|check)"]}},"se-4-data":{"exact":{"se4-choose":"dict","se4-match":["queue","steps"]},"numbers":{"se4-dict":{"answer":11,"tolerance":0}},"project":{"min_words":150,"patterns":["csv","(dict|list)","(total|highest|most|filter|average)","(because|chose)"]}},"se-5-git":{"exact":{"se5-loop":["edit","add","commit","push"],"se5-secrets":["env","pw"],"se5-leak":"revoke"},"numbers":{},"project":{"min_words":120,"patterns":["readme","commit","(pull request|branch)","gitignore"]}},"se-6-testing":{"exact":{"se6-boundary":["11","12","17","18"],"se6-why":"regress"},"numbers":{"se6-price":{"answer":5,"tolerance":0}},"project":{"min_words":140,"patterns":["pytest","boundar","(invalid|error|raise)","assert"]}},"se-7-web":{"exact":{"se7-blame":"server","se7-a11y":["alt","headings","label"]},"numbers":{"se7-404":{"answer":404,"tolerance":0}},"project":{"min_words":140,"patterns":["html","css","(alt|label|accessib)","404"]}},"se-8-sql":{"exact":{"se8-group":"group","se8-inject":"param"},"numbers":{"se8-count":{"answer":3,"tolerance":0}},"project":{"min_words":150,"patterns":["create table","join","group by","(parameter|placeholder|injection)"]}},"se-9-review":{"exact":{"se9-issues":["access","inject","missing"],"se9-comment":"good","se9-access":"access"},"numbers":{},"project":{"min_words":160,"patterns":["must","suggest","(security|injection|access)","(fixed|changed|updated)"]}},"se-10-capstone":{"exact":{"se10-readme":["next","run","tests","what"],"se10-scope":"cut","se10-order":["stories","build","test","ship"]},"numbers":{},"project":{"min_words":300,"patterns":["(user stor|as a)","test","(github|commit)","(security|injection|secret)","(learn|next|improve|wrong)"]}}}}$key$::jsonb),
  ('nursing-foundations', $key${"version":1,"role":"career-healthcare-nurse","min_days":35,"gap_hours":20,"order":["nf-1-nursing","nf-2-communication","nf-3-infection","nf-4-news2","nf-5-sbar","nf-6-medicines","nf-7-safeguarding","nf-8-capstone"],"hours":41,"modules":{"nf-1-nursing":{"exact":{"nf1-fields":["adult","children","ld","mh"],"nf1-code":"safety"},"numbers":{"nf1-hours":{"answer":2300,"tolerance":0}},"project":{"min_words":180,"patterns":["(adult|children|learning disab|mental health)","(degree|apprentice|associate)","(code|nmc)","(because|why|interest)"]}},"nf-2-communication":{"exact":{"nf2-open":"open","nf2-gibbs":["description","feelings","evaluation","analysis","conclusion","action"],"nf2-adjust":["interp","name","plain"]},"numbers":{},"project":{"min_words":200,"patterns":["(happened|description)","(felt|feel)","(analys|because|why)","(next time|action plan|in future|will)"]}},"nf-3-infection":{"exact":{"nf3-moments":["after","aseptic","before","fluid","surround"],"nf3-cdiff":"soap","nf3-chain":"travel"},"numbers":{},"project":{"min_words":150,"patterns":["(5 moments|five moments)","soap","bare below","chain"]}},"nf-4-news2":{"exact":{"nf4-response":"emergency"},"numbers":{"nf4-a":{"answer":1,"tolerance":0},"nf4-b":{"answer":9,"tolerance":0}},"project":{"min_words":160,"patterns":["6","hour","(urgent|escalat|inform)","(sepsis|infection|worse|deteriorat)"]}},"nf-5-sbar":{"exact":{"nf5-order":["s","b","a","r"],"nf5-rec":"clear","nf5-sepsis":["breathing","confusion","skin","urine"]},"numbers":{},"project":{"min_words":160,"patterns":["situation","background","(assessment|news2)","recommend"]}},"nf-6-medicines":{"exact":{"nf6-error":["safe","tell","report"]},"numbers":{"nf6-tabs":{"answer":2,"tolerance":0},"nf6-liquid":{"answer":7.5,"tolerance":0}},"project":{"min_words":150,"patterns":["(÷|divid|×|multipl)","(microgram|1000|1,000)","ml","(allerg|check|identity|id band)"]}},"nf-7-safeguarding":{"exact":{"nf7-unwise":"respect","nf7-principles":["assume","best","least","support","unwise"],"nf7-disclose":"report"},"numbers":{},"project":{"min_words":200,"patterns":["safeguard","consent","capacity","(report|lead|tell|escalat)"]}},"nf-8-capstone":{"exact":{"nf8-show":"show","nf8-prioritise":["news7","dis","tea"],"nf8-limits":"show"},"numbers":{},"project":{"min_words":350,"patterns":["(adult|children|learning disab|mental health)","(volunteer|experience|work|placement)","(learn|news2|sbar|simulation)","(compassion|courage|communicat|care)","(reflect|realis|taught me)"]}}}}$key$::jsonb)
on conflict(pathway_id) do update set key = excluded.key, updated_at = now();

-- ───── 20261223210000_character_saving_repair ─────
-- Character saving failed for every account on the live site: the app sends 'cape' and 'body',
-- which the live game_set_avatar and slot check did not know. Accept every slot the app uses,
-- keep the older 'back' items, and add the free pieces the live catalogue is missing.
alter table public.cosmetic_items drop constraint if exists cosmetic_items_slot_check;
alter table public.cosmetic_items add constraint cosmetic_items_slot_check check (slot in
  ('body','skin','head','eyes','brows','mouth','extras','hair','hairColor','top','bottom','shoes',
   'topColor','bottomColor','shoesColor','hat','face','held','pet','brand','cape','back'));

insert into public.cosmetic_items (id, slot, name, price, unlock, sort, rarity, set_id) values
  ('body-1', 'body', 'Straight build', 0, null, 1, 'common', null),
  ('body-2', 'body', 'Curvy build', 0, null, 2, 'common', null),
  ('top-dress', 'top', 'Summer dress', 0, null, 139, 'common', null),
  ('cape-none', 'cape', 'No cape', 0, null, 520, 'common', null),
  ('cape-sky', 'cape', 'Skyline cape', 0, null, 521, 'common', 'heroes'),
  ('cape-crimson', 'cape', 'Crimson cape', 0, null, 522, 'common', 'royal'),
  ('cape-emerald', 'cape', 'Emerald cape', 0, null, 523, 'common', 'heroes'),
  ('cape-sunrise', 'cape', 'Sunrise cape', 0, null, 524, 'common', 'heroes')
on conflict (id) do nothing;

create or replace function public.game_set_avatar(p_avatar jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  k text;
  v text;
begin
  if uid is null or not private.is_active_member() then raise exception 'not_allowed'; end if;
  if p_avatar is null or jsonb_typeof(p_avatar) <> 'object' or octet_length(p_avatar::text) > 2000 then
    raise exception 'invalid_avatar';
  end if;
  for k, v in select key, value from jsonb_each_text(p_avatar) loop
    if k not in ('body','skin','head','eyes','brows','mouth','extras','hair','hairColor','top','bottom','shoes',
                 'topColor','bottomColor','shoesColor','hat','face','held','pet','brand','cape','back') then
      raise exception 'invalid_avatar';
    end if;
    if not exists (
      select 1 from public.cosmetic_items i
      where i.id = v and i.slot = k and (
        (i.price = 0 and i.unlock is null)
        or exists (select 1 from public.player_items p where p.user_id = uid and p.item_id = i.id))
    ) then
      raise exception 'not_owned';
    end if;
  end loop;
  insert into public.player_stats (user_id, avatar) values (uid, p_avatar)
  on conflict (user_id) do update set avatar = excluded.avatar, updated_at = now();
end;
$$;
revoke all on function public.game_set_avatar(jsonb) from public, anon;
grant execute on function public.game_set_avatar(jsonb) to authenticated;

-- Record them as applied.
-- ───── 20261224020000_big_wardrobe ─────
-- The new wardrobe: hats, hairstyles, beards, eyewear, clothes, things to carry and to wear on your back.
-- Mirrors src/game/core/cosmetics.ts (tests/game-core.test.mjs compares the two).
insert into public.cosmetic_items (id, slot, name, price, unlock, sort, rarity, set_id) values
  ('extras-beard', 'extras', 'Full beard', 0, null, 600, 'common', null),
  ('extras-goatee', 'extras', 'Goatee', 0, null, 601, 'common', null),
  ('extras-moustache', 'extras', 'Moustache', 0, null, 602, 'common', null),
  ('extras-handlebar', 'extras', 'Handlebar moustache', 0, null, 603, 'common', null),
  ('hair-swoop', 'hair', 'Side sweep', 0, null, 604, 'common', null),
  ('hair-waves', 'hair', 'Long waves', 0, null, 605, 'common', null),
  ('hair-pigtails', 'hair', 'Pigtails', 0, null, 606, 'common', null),
  ('hair-topknot', 'hair', 'Topknot', 0, null, 607, 'common', null),
  ('hair-locs', 'hair', 'Locs', 0, null, 608, 'common', null),
  ('hair-receding', 'hair', 'Thin on top', 0, null, 609, 'common', null),
  ('hair-flattop', 'hair', 'Flat top', 120, null, 610, 'common', null),
  ('top-shirt', 'top', 'Rolled-sleeve shirt', 0, null, 611, 'common', null),
  ('top-bowtie', 'top', 'Shirt and bow tie', 0, null, 612, 'common', null),
  ('top-dungarees', 'top', 'Dungarees', 0, null, 613, 'common', null),
  ('top-leather', 'top', 'Biker jacket', 300, null, 614, 'rare', null),
  ('cape-backpack', 'cape', 'Backpack', 0, null, 615, 'common', null),
  ('cape-scarf', 'cape', 'Chunky scarf', 0, null, 616, 'common', null),
  ('cape-neckerchief', 'cape', 'Neckerchief', 0, null, 617, 'common', null),
  ('cape-wings', 'cape', 'Paper wings', 1500, null, 618, 'legendary', null),
  ('bottom-ripped', 'bottom', 'Ripped jeans', 0, null, 619, 'common', null),
  ('bottom-sport', 'bottom', 'Running shorts', 0, null, 620, 'common', 'sporty'),
  ('shoes-pumps', 'shoes', 'Pumps', 0, null, 621, 'common', null),
  ('topcol-auto', 'topColor', 'Original', 0, null, 622, 'common', null),
  ('topcol-navy', 'topColor', 'Navy', 0, null, 623, 'common', null),
  ('topcol-blue', 'topColor', 'Blue', 0, null, 624, 'common', null),
  ('topcol-sky', 'topColor', 'Sky', 0, null, 625, 'common', null),
  ('topcol-teal', 'topColor', 'Teal', 0, null, 626, 'common', null),
  ('topcol-green', 'topColor', 'Green', 0, null, 627, 'common', null),
  ('topcol-yellow', 'topColor', 'Yellow', 0, null, 628, 'common', null),
  ('topcol-orange', 'topColor', 'Orange', 0, null, 629, 'common', null),
  ('topcol-red', 'topColor', 'Red', 0, null, 630, 'common', null),
  ('topcol-pink', 'topColor', 'Pink', 0, null, 631, 'common', null),
  ('topcol-purple', 'topColor', 'Purple', 0, null, 632, 'common', null),
  ('topcol-white', 'topColor', 'White', 0, null, 633, 'common', null),
  ('topcol-grey', 'topColor', 'Grey', 0, null, 634, 'common', null),
  ('topcol-black', 'topColor', 'Black', 0, null, 635, 'common', null),
  ('topcol-beige', 'topColor', 'Beige', 0, null, 636, 'common', null),
  ('topcol-brown', 'topColor', 'Brown', 0, null, 637, 'common', null),
  ('botcol-auto', 'bottomColor', 'Original', 0, null, 638, 'common', null),
  ('botcol-navy', 'bottomColor', 'Navy', 0, null, 639, 'common', null),
  ('botcol-blue', 'bottomColor', 'Blue', 0, null, 640, 'common', null),
  ('botcol-sky', 'bottomColor', 'Sky', 0, null, 641, 'common', null),
  ('botcol-teal', 'bottomColor', 'Teal', 0, null, 642, 'common', null),
  ('botcol-green', 'bottomColor', 'Green', 0, null, 643, 'common', null),
  ('botcol-yellow', 'bottomColor', 'Yellow', 0, null, 644, 'common', null),
  ('botcol-orange', 'bottomColor', 'Orange', 0, null, 645, 'common', null),
  ('botcol-red', 'bottomColor', 'Red', 0, null, 646, 'common', null),
  ('botcol-pink', 'bottomColor', 'Pink', 0, null, 647, 'common', null),
  ('botcol-purple', 'bottomColor', 'Purple', 0, null, 648, 'common', null),
  ('botcol-white', 'bottomColor', 'White', 0, null, 649, 'common', null),
  ('botcol-grey', 'bottomColor', 'Grey', 0, null, 650, 'common', null),
  ('botcol-black', 'bottomColor', 'Black', 0, null, 651, 'common', null),
  ('botcol-beige', 'bottomColor', 'Beige', 0, null, 652, 'common', null),
  ('botcol-brown', 'bottomColor', 'Brown', 0, null, 653, 'common', null),
  ('shoecol-auto', 'shoesColor', 'Original', 0, null, 654, 'common', null),
  ('shoecol-navy', 'shoesColor', 'Navy', 0, null, 655, 'common', null),
  ('shoecol-blue', 'shoesColor', 'Blue', 0, null, 656, 'common', null),
  ('shoecol-sky', 'shoesColor', 'Sky', 0, null, 657, 'common', null),
  ('shoecol-teal', 'shoesColor', 'Teal', 0, null, 658, 'common', null),
  ('shoecol-green', 'shoesColor', 'Green', 0, null, 659, 'common', null),
  ('shoecol-yellow', 'shoesColor', 'Yellow', 0, null, 660, 'common', null),
  ('shoecol-orange', 'shoesColor', 'Orange', 0, null, 661, 'common', null),
  ('shoecol-red', 'shoesColor', 'Red', 0, null, 662, 'common', null),
  ('shoecol-pink', 'shoesColor', 'Pink', 0, null, 663, 'common', null),
  ('shoecol-purple', 'shoesColor', 'Purple', 0, null, 664, 'common', null),
  ('shoecol-white', 'shoesColor', 'White', 0, null, 665, 'common', null),
  ('shoecol-grey', 'shoesColor', 'Grey', 0, null, 666, 'common', null),
  ('shoecol-black', 'shoesColor', 'Black', 0, null, 667, 'common', null),
  ('shoecol-beige', 'shoesColor', 'Beige', 0, null, 668, 'common', null),
  ('shoecol-brown', 'shoesColor', 'Brown', 0, null, 669, 'common', null),
  ('hat-straw', 'hat', 'Straw hat', 0, null, 670, 'common', null),
  ('hat-bucket', 'hat', 'Bucket hat', 0, null, 671, 'common', null),
  ('hat-headband', 'hat', 'Sweatband', 0, null, 672, 'common', 'sporty'),
  ('hat-beret', 'hat', 'Beret', 100, null, 673, 'common', null),
  ('hat-bandana', 'hat', 'Bandana', 100, null, 674, 'common', null),
  ('hat-flowers', 'hat', 'Flower crown', 150, null, 675, 'common', null),
  ('hat-cowboy', 'hat', 'Cowboy hat', 200, null, 676, 'rare', null),
  ('hat-helmet', 'hat', 'Astronaut helmet', 900, null, 677, 'epic', 'space'),
  ('face-square', 'face', 'Square glasses', 0, null, 678, 'common', null),
  ('face-mask', 'face', 'Face covering', 0, null, 679, 'common', null),
  ('face-goggles', 'face', 'Workshop goggles', 200, null, 680, 'rare', null),
  ('held-book', 'held', 'Library book', 0, null, 681, 'common', null),
  ('held-football', 'held', 'Football', 0, null, 682, 'common', 'sporty'),
  ('held-spanner', 'held', 'Spanner', 0, null, 683, 'common', null),
  ('held-umbrella', 'held', 'Umbrella', 120, null, 684, 'common', null)
on conflict (id) do nothing;

insert into supabase_migrations.schema_migrations (version, name) values
  ('20261112170000', 'parody_item_names'),
  ('20261115023004', 'cosmetic_display_names'),
  ('20261118230000', 'player_bikes'),
  ('20261204230000', 'demo_requests_universities_employers'),
  ('20261204233000', 'assign_world_simulations'),
  ('20261204235000', 'careers_report'),
  ('20261205110000', 'verify_world_certificates'),
  ('20261205120000', 'live_scenarios'),
  ('20261205120100', 'live_scenario_keys_data'),
  ('20261205120200', 'live_roles_require_live'),
  ('20261205130000', 'career_pathways'),
  ('20261205130100', 'pathway_keys_data'),
  ('20261205140000', 'pathway_keys_data'),
  ('20261205150000', 'pathway_keys_data'),
  ('20261205160000', 'pathway_keys_data'),
  ('20261223210000', 'character_saving_repair'),
  ('20261224020000', 'big_wardrobe')
on conflict do nothing;
commit;
