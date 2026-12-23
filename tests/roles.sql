-- What each sign-in may read and write. Run against a throwaway Postgres with the migrations applied.
\set QUIET on
\set ON_ERROR_STOP on
insert into public.records (coll, id, data) select c, 't1', '{"x":1}' from unnest(array['orders','cust','income','exp','inv','cat','sowing','bookings','prop','att','emp','payroll','seedpro','audit','_meta']) c;
create function pg_temp.can(r text, op text, c text) returns boolean language plpgsql as $$
declare n int; ok boolean := false;
begin
  perform set_config('request.jwt', jsonb_build_object('sub', (select id from auth.users where raw_app_meta_data->>'role'=r), 'app_metadata', jsonb_build_object('role', r))::text, true);
  begin
    set local role authenticated;
    if op = 'read' then select count(*) into n from public.records where coll=c and id='t1';
    elsif op = 'edit' then update public.records set data='{"x":2}' where coll=c and id='t1'; get diagnostics n = row_count;
    -- what the app does: an upsert of a new row, then of the same row again
    else
      insert into public.records(coll,id,data) values (c,'new-'||r,'{}') on conflict (coll,id) do update set data=excluded.data;
      insert into public.records(coll,id,data) values (c,'new-'||r,'{"y":1}') on conflict (coll,id) do update set data=excluded.data;
      n := 1;
    end if;
    ok := n > 0; raise exception 'undo';
  exception when insufficient_privilege then ok := false; when others then if sqlerrm <> 'undo' then raise; end if; end;
  reset role; return ok;
end $$;
create temp table got as select r, op, string_agg(c, ' ' order by c) filter (where pg_temp.can(r,op,c)) can
from unnest(array['loise','management','sales','inventory','sowing']) r, unnest(array['read','edit','save']) op,
 unnest(array['orders','cust','income','exp','inv','cat','sowing','bookings','prop','att','emp','payroll','seedpro','audit','_meta']) c group by 1,2;
table got order by r, op;
do $$ begin
  assert (select can from got where r='management' and op='read') not like '%exp%', 'management reads expenses';
  assert (select can from got where r='management' and op='save') = (select can from got where r='management' and op='read'), 'management saves what it reads';
  assert (select can from got where r='inventory' and op='read') = '_meta bookings cat inv sowing', 'inventory reads';
  assert (select can from got where r='inventory' and op='edit') = 'inv sowing', 'inventory edits';
  assert (select can from got where r='inventory' and op='save') = 'audit inv sowing', 'inventory saves';
end $$;
-- passwords, receipt numbers and M-Pesa settings
create function pg_temp.try(r text, q text) returns text language plpgsql as $$
begin perform set_config('request.jwt', jsonb_build_object('app_metadata', jsonb_build_object('role', r))::text, true);
  begin set local role authenticated; execute q; raise exception 'undo'; exception when others then reset role; return case when sqlerrm='undo' then 'yes' else 'no' end; end; end $$;
do $$ declare r text; begin
  foreach r in array array['management','sales','inventory','sowing'] loop
    assert pg_temp.try(r, $q$select public.set_role_password('management','Secret-1')$q$) = 'no', r || ' sets the Management password';
    assert pg_temp.try(r, $q$select public.set_role_password('loise','Secret-1')$q$) = 'no', r || ' sets the Loise password';
  end loop;
  assert pg_temp.try('loise', $q$select public.set_role_password('management','Secret-1')$q$) = 'yes';
  assert pg_temp.try('loise', $q$select public.set_role_password('inventory','Secret-1')$q$) = 'yes';
  assert pg_temp.try('management', $q$select public.next_counter('RCP')$q$) = 'yes';
  assert pg_temp.try('inventory', $q$select public.next_counter('RCP')$q$) = 'no';
  assert pg_temp.try('management', $q$select public.set_mpesa_config('sandbox','paybill','1','','','','')$q$) = 'yes';
  assert pg_temp.try('sales', $q$select public.set_mpesa_config('sandbox','paybill','1','','','','')$q$) = 'no';
end $$;
delete from public.records where id='t1';
\echo ALL ROLE CHECKS PASSED
