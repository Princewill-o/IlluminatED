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
