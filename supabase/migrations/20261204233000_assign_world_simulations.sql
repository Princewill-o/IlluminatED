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
