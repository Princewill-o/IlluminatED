-- Weekly tasks (IllumMaths / IllumScience / IllumEnglish) and school join codes.

create table if not exists public.illum_task_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  product text not null check (product in ('maths','science','english','reader')),
  year smallint not null check (year between 7 and 11),
  week text not null check (week ~ '^\d{4}-W\d{2}$'),
  state jsonb not null default '{}'::jsonb check (pg_column_size(state) < 65536),
  xp integer not null default 0 check (xp between 0 and 100000),
  done integer not null default 0 check (done >= 0),
  total integer not null default 0 check (total >= 0),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, product, year, week)
);
alter table public.illum_task_progress enable row level security;
drop policy if exists "own task progress read" on public.illum_task_progress;
create policy "own task progress read" on public.illum_task_progress for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "own task progress insert" on public.illum_task_progress;
create policy "own task progress insert" on public.illum_task_progress for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "own task progress update" on public.illum_task_progress;
create policy "own task progress update" on public.illum_task_progress for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- A short code students type to join their school's licence (no email invite needed).
alter table public.school_licences add column if not exists join_code text unique;

create or replace function public.school_join_code(p_reset boolean default false)
returns text language plpgsql security definer set search_path = '' as $$
declare sid uuid; code text;
begin
  select m.school_id into sid from public.school_memberships m
   where m.user_id = (select auth.uid()) and m.role = 'teacher' and private.school_access_ok(m.school_id, 'teacher');
  if sid is null then raise exception 'not_allowed'; end if;
  select s.join_code into code from public.school_licences s where s.id = sid;
  if code is null or p_reset then
    loop
      code := upper(substr(translate(encode(extensions.gen_random_bytes(8), 'base64'), '+/=0O1Il', ''), 1, 8));
      exit when length(code) = 8 and not exists (select 1 from public.school_licences where join_code = code);
    end loop;
    update public.school_licences set join_code = code where id = sid;
  end if;
  return code;
end $$;

create or replace function public.school_join(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := (select auth.uid()); s public.school_licences; used integer;
begin
  if u is null then raise exception 'sign_in'; end if;
  if exists (select 1 from public.school_memberships where user_id = u) then raise exception 'already_member'; end if;
  select * into s from public.school_licences where join_code = upper(trim(p_code)) for update;
  if s.id is null then raise exception 'invalid_code'; end if;
  if s.status <> 'active' or s.payment_approved_at is null or s.expires_at <= now() then raise exception 'inactive'; end if;
  select count(*) into used from public.school_memberships where school_id = s.id and role = 'student';
  if used >= s.seats then raise exception 'no_seats'; end if;
  insert into public.school_memberships (user_id, school_id, role) values (u, s.id, 'student');
  insert into public.private_school (user_id, school_name, updated_at) values (u, s.name, now())
    on conflict (user_id) do update set school_name = excluded.school_name, updated_at = excluded.updated_at;
  return jsonb_build_object('school', s.name);
end $$;

-- Can the signed-in user open the subject products? Active school members and platform admins.
create or replace function public.learning_product_access()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select public.platform_admin_status()), false)
      or exists (select 1 from public.school_memberships m where m.user_id = (select auth.uid()) and private.school_access_ok(m.school_id, m.role));
$$;

-- Teachers see weekly task results for students at their own school.
create or replace function public.school_task_report(p_week text)
returns table (user_id uuid, username text, product text, year smallint, xp integer, done integer, total integer, completed_at timestamptz, updated_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
declare sid uuid;
begin
  select m.school_id into sid from public.school_memberships m
   where m.user_id = (select auth.uid()) and m.role = 'teacher' and private.school_access_ok(m.school_id, 'teacher');
  if sid is null then raise exception 'not_allowed'; end if;
  return query
    select m.user_id, p.username::text, t.product, t.year, t.xp, t.done, t.total, t.completed_at, t.updated_at
      from public.school_memberships m
      left join public.profiles p on p.id = m.user_id
      left join public.illum_task_progress t on t.user_id = m.user_id and t.week = p_week
     where m.school_id = sid and m.role = 'student'
     order by p.username nulls last, t.product;
end $$;

revoke all on function public.school_join_code(boolean) from public, anon;
revoke all on function public.school_join(text) from public, anon;
revoke all on function public.learning_product_access() from public, anon;
revoke all on function public.school_task_report(text) from public, anon;
grant execute on function public.school_join_code(boolean) to authenticated;
grant execute on function public.school_join(text) to authenticated;
grant execute on function public.learning_product_access() to authenticated;
grant execute on function public.school_task_report(text) to authenticated;
