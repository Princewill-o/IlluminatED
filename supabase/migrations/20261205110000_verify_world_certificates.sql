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
