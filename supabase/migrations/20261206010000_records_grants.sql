-- Earlier migrations assumed Supabase's default table privileges for the `authenticated`
-- role, but this project did not apply them: signed-in users could run the RPCs and sign
-- in yet every read or write of public.records failed with 42501. Row level security
-- policies above still decide which rows each role may touch; this only restores access.
grant select, insert, update on public.records to authenticated;
