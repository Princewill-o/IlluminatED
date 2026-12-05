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
