-- Sowing Team gets full use of Propagation, so it signs in with a password again (Loise sets it).
-- 1. Its old fixed password is in the app's public code, so replace it with a random one nobody
--    knows: the Sowing Team can sign in once Loise has set a new password in Settings.
-- 2. Loise may set the Sowing Team's password.
-- 3. Sowing may read and change propagation jobs, propagation clients and propagation payments,
--    and nothing else beyond what it had (sowing, stock, catalogue, bookings, settings).

update auth.users
   set encrypted_password = extensions.crypt(encode(extensions.gen_random_bytes(24), 'hex'), extensions.gen_salt('bf')),
       raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"must_change": false}'::jsonb,
       updated_at = now()
 where raw_app_meta_data ->> 'role' = 'sowing';

create or replace function public.set_role_password(target_role text, new_password text) returns void
language plpgsql security definer set search_path = '' as $$
declare caller text := public.app_role();
begin
  if caller = '' then raise exception 'Not signed in'; end if;
  if target_role = 'sowing' and caller <> 'loise' then raise exception 'Only Loise sets the Sowing Team password'; end if;
  if caller <> 'loise' and caller <> target_role then raise exception 'Not allowed'; end if;
  if length(coalesce(new_password, '')) < 6 then raise exception 'Password must be at least 6 characters'; end if;
  update auth.users
     set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')),
         raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"must_change": false}'::jsonb,
         updated_at = now()
   where raw_app_meta_data ->> 'role' = target_role;
  if not found then raise exception 'Unknown role'; end if;
end $$;

-- A customer is a propagation client if marked so, or if a propagation job belongs to them
create or replace function public.is_prop_client(cust_id text, cust jsonb) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(cust ->> 'custType', '') = 'Propagates own seeds'
      or exists (select 1 from public.records p
                  where p.coll = 'prop' and not p.deleted and p.data ->> 'custId' = cust_id);
$$;
revoke all on function public.is_prop_client(text, jsonb) from public;
grant execute on function public.is_prop_client(text, jsonb) to authenticated;

alter policy records_select on public.records using (
  (select public.app_role()) = 'loise'
  or ((select public.app_role()) = 'sales' and coll <> 'exp')
  or ((select public.app_role()) = 'sowing' and (
    coll in ('sowing', 'inv', 'cat', 'bookings', 'prop', '_meta')
    or (coll = 'audit' and updated_by = (select auth.uid()))
    or (coll = 'cust' and public.is_prop_client(id, data))
    or (coll = 'income' and coalesce(data ->> 'src', '') like 'Propagation %')))
);

alter policy records_insert on public.records with check (
  (select public.app_role()) in ('loise', 'sales')
  or ((select public.app_role()) = 'sowing' and (
    coll in ('sowing', 'audit', 'prop')
    or (coll = 'cust' and (deleted or public.is_prop_client(id, data)))
    or (coll = 'income' and (deleted or coalesce(data ->> 'src', '') like 'Propagation %'))))
);

alter policy records_update on public.records
  using (
    (select public.app_role()) in ('loise', 'sales')
    or ((select public.app_role()) = 'sowing' and (
      coll in ('sowing', 'audit', 'prop')
      or (coll = 'cust' and public.is_prop_client(id, data))
      or (coll = 'income' and coalesce(data ->> 'src', '') like 'Propagation %')))
  )
  with check (
    (select public.app_role()) in ('loise', 'sales')
    or ((select public.app_role()) = 'sowing' and (
      coll in ('sowing', 'audit', 'prop')
      or (coll = 'cust' and (deleted or public.is_prop_client(id, data)))
      or (coll = 'income' and (deleted or coalesce(data ->> 'src', '') like 'Propagation %'))))
  );

-- Propagation job numbers (PRP-...) for the Sowing Team too
create or replace function public.next_counter(p_name text, p_min integer default 1) returns integer
language plpgsql security definer set search_path = '' as $$
declare v integer;
begin
  if not (public.app_role() in ('loise', 'sales') or (public.app_role() = 'sowing' and p_name = 'PRP')) then
    raise exception 'Not allowed';
  end if;
  if p_name !~ '^[A-Z]{2,5}$' then raise exception 'Bad counter name'; end if;
  insert into public.counters as c (name, value) values (p_name, greatest(coalesce(p_min, 1), 1))
  on conflict (name) do update set value = greatest(c.value, coalesce(p_min, 1) - 1) + 1
  returning c.value into v;
  return v;
end $$;
