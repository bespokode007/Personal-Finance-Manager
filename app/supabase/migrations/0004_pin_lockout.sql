-- Wrong-PIN lockout, counted in the database so it holds across devices and can't be skipped by the browser.
-- 5 wrong tries lock the PIN screen for 15 minutes; each further 5 doubles it, up to 24 hours.
create table pin_lock (
  id int primary key default 1 check (id = 1),
  failures int not null default 0,
  locked_until timestamptz
);
insert into pin_lock default values;
alter table pin_lock enable row level security; -- no policies: only the functions below touch it
revoke all on pin_lock from anon, authenticated;

-- When the PIN screen is locked, the time it unlocks; otherwise null.
create function pin_locked_until() returns timestamptz
language sql stable security definer set search_path = public as $$
  select locked_until from pin_lock where id = 1 and locked_until > now()
$$;

create function pin_failed() returns timestamptz
language plpgsql security definer set search_path = public as $$
declare f int; until timestamptz;
begin
  update pin_lock set failures = failures + 1 where id = 1 returning failures into f;
  if f % 5 = 0 then
    until := now() + least(interval '15 minutes' * power(2, f / 5 - 1), interval '24 hours');
    update pin_lock set locked_until = until where id = 1;
  end if;
  return until;
end $$;

-- Only a signed-in household member can clear the count.
create function pin_succeeded() returns void
language sql security definer set search_path = public as $$
  update pin_lock set failures = 0, locked_until = null where id = 1 and is_member()
$$;

revoke execute on function pin_locked_until(), pin_failed(), pin_succeeded() from public;
grant execute on function pin_locked_until(), pin_failed() to anon, authenticated;
grant execute on function pin_succeeded() to authenticated;
