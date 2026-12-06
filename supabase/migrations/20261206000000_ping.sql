-- Tiny health check used by .github/workflows/keepalive.yml every 3 hours so the free
-- Supabase project gets traffic and does not pause. Safe to run again.
create or replace function public.ping()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object('ok', true, 'at', now());
$$;

grant execute on function public.ping() to anon, authenticated;
