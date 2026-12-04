-- This project doesn't auto-grant table access; signed-in users need it (row-level security still limits them to household members).
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function is_member() to authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
