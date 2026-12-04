-- IllumWorld demo requests now come from universities and employers too.
alter table public.demo_requests drop constraint if exists demo_requests_organisation_type_check;
alter table public.demo_requests add constraint demo_requests_organisation_type_check
  check (organisation_type in ('individual', 'school', 'college', 'sixth-form', 'university', 'trust', 'employer', 'other'));
