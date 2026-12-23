-- Two new sign-ins, both with a password only Loise sets (Settings -> Password):
--   management  everything Sales can reach, plus receipts, settings and M-Pesa details; no expenses
--   inventory   stock and the Sowing Book; the catalogue and bookings to look at only
-- The accounts start with a random password nobody knows, so neither can be used until Loise has
-- set one. No password belongs in this file: the repository is public.
-- Loise, Sales and the Sowing Team keep exactly the access they had.

do $$
declare r text; uid uuid;
begin
  foreach r in array array['management', 'inventory'] loop
    if exists (select 1 from auth.users where email = r || '@mkulima.example.com') then continue; end if;
    uid := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token,
      email_change_token_new, email_change, email_change_token_current, phone_change, phone_change_token,
      reauthentication_token)
    values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated',
      r || '@mkulima.example.com',
      extensions.crypt(encode(extensions.gen_random_bytes(24), 'hex'), extensions.gen_salt('bf')), now(),
      jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'role', r),
      '{"must_change": false}'::jsonb, now(), now(), '', '', '', '', '', '', '', '');
    insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), uid::text, uid,
      jsonb_build_object('sub', uid::text, 'email', r || '@mkulima.example.com', 'email_verified', true, 'phone_verified', false),
      'email', now(), now(), now());
  end loop;
end $$;

-- Only Loise sets these teams' passwords; Loise and Sales can still change their own
create or replace function public.set_role_password(target_role text, new_password text) returns void
language plpgsql security definer set search_path = '' as $$
declare caller text := public.app_role();
begin
  if caller = '' then raise exception 'Not signed in'; end if;
  if target_role in ('sowing', 'management', 'inventory') and caller <> 'loise' then
    raise exception 'Only Loise sets this password';
  end if;
  if caller <> 'loise' and caller <> target_role then raise exception 'Not allowed'; end if;
  if length(coalesce(new_password, '')) < 6 then raise exception 'Password must be at least 6 characters'; end if;
  update auth.users
     set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')),
         raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"must_change": false}'::jsonb,
         updated_at = now()
   where raw_app_meta_data ->> 'role' = target_role;
  if not found then raise exception 'Unknown role'; end if;
end $$;

-- Added next to the existing rules, which stay as they are
drop policy if exists records_select_teams on public.records;
create policy records_select_teams on public.records for select to authenticated using (
  ((select public.app_role()) = 'management' and coll <> 'exp')
  or ((select public.app_role()) = 'inventory' and (
    coll in ('inv', 'cat', 'sowing', 'bookings', '_meta')
    or (coll = 'audit' and updated_by = (select auth.uid()))))
);
drop policy if exists records_insert_teams on public.records;
create policy records_insert_teams on public.records for insert to authenticated with check (
  ((select public.app_role()) = 'management' and coll <> 'exp')
  or ((select public.app_role()) = 'inventory' and coll in ('inv', 'sowing', 'audit'))
);
drop policy if exists records_update_teams on public.records;
create policy records_update_teams on public.records for update to authenticated using (
  ((select public.app_role()) = 'management' and coll <> 'exp')
  or ((select public.app_role()) = 'inventory' and (
    coll in ('inv', 'sowing') or (coll = 'audit' and updated_by = (select auth.uid()))))
) with check (
  ((select public.app_role()) = 'management' and coll <> 'exp')
  or ((select public.app_role()) = 'inventory' and coll in ('inv', 'sowing', 'audit'))
);
drop policy if exists mpesa_payments_select_management on public.mpesa_payments;
create policy mpesa_payments_select_management on public.mpesa_payments for select to authenticated
  using ((select public.app_role()) = 'management');

create or replace function public.next_counter(p_name text, p_min integer default 1) returns integer
language plpgsql security definer set search_path = '' as $$
declare v integer;
begin
  if not (public.app_role() in ('loise', 'management', 'sales') or (public.app_role() = 'sowing' and p_name = 'PRP')) then
    raise exception 'Not allowed';
  end if;
  if p_name !~ '^[A-Z]{2,5}$' then raise exception 'Bad counter name'; end if;
  insert into public.counters as c (name, value) values (p_name, greatest(coalesce(p_min, 1), 1))
  on conflict (name) do update set value = greatest(c.value, coalesce(p_min, 1) - 1) + 1
  returning c.value into v;
  return v;
end $$;

create or replace function public.mpesa_status() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when public.app_role() not in ('loise', 'management', 'sales') then null else coalesce((
    select jsonb_build_object(
      -- test mode falls back to Safaricom's public sandbox shortcode and passkey
      'configured', consumer_key is not null and consumer_secret is not null
                    and (env = 'sandbox' or (shortcode is not null and passkey is not null))
                    and (type = 'paybill' or till is not null),
      'env', env, 'type', type, 'shortcode', shortcode, 'till', till,
      'has_key', consumer_key is not null, 'has_secret', consumer_secret is not null, 'has_passkey', passkey is not null,
      'updated_at', updated_at)
    from public.mpesa_config where id = 1), '{"configured": false}'::jsonb) end
$$;

create or replace function public.set_mpesa_config(p_env text, p_type text, p_shortcode text, p_till text,
  p_consumer_key text, p_consumer_secret text, p_passkey text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.app_role() not in ('loise', 'management') then
    raise exception 'Only Loise and Management can change M-Pesa settings';
  end if;
  insert into public.mpesa_config (id) values (1) on conflict (id) do nothing;
  update public.mpesa_config set
    env = coalesce(nullif(p_env, ''), env),
    type = coalesce(nullif(p_type, ''), type),
    shortcode = coalesce(nullif(trim(p_shortcode), ''), shortcode),
    till = case when p_type = 'paybill' then null else coalesce(nullif(trim(p_till), ''), till) end,
    consumer_key = coalesce(nullif(trim(p_consumer_key), ''), consumer_key),
    consumer_secret = coalesce(nullif(trim(p_consumer_secret), ''), consumer_secret),
    passkey = coalesce(nullif(trim(p_passkey), ''), passkey),
    updated_at = now()
  where id = 1;
end $$;
