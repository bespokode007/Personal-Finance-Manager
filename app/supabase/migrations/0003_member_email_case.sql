-- Sign-in emails arrive lowercase; stored ones may not be. Compare without case.
update household_members set email = lower(email);

create or replace function is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from household_members where lower(email) = lower(auth.jwt() ->> 'email'))
$$;
