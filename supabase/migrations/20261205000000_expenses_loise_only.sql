-- Expenses are private to Loise. Sales may still create purchase expenses, but
-- must not download or read existing expense rows.
alter policy records_select on public.records using (
  (select public.app_role()) = 'loise'
  or ((select public.app_role()) = 'sales' and coll <> 'exp')
  or ((select public.app_role()) = 'sowing' and (
    coll in ('sowing', 'inv', 'cat', 'bookings', 'prop', '_meta')
    or (coll = 'audit' and updated_by = (select auth.uid()))))
);
