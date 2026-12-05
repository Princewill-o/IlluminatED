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
