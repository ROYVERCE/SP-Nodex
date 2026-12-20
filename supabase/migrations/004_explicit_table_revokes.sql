-- Defense in depth: these tables are only accessed through the service role.
-- RLS is already enabled, but revoke direct API role privileges explicitly.
revoke all on table public.wallets, public.wallet_sessions, public.payment_requests
  from public, anon, authenticated;

grant select, insert, update, delete on table public.wallets to service_role;
grant select, insert, update, delete on table public.wallet_sessions to service_role;
grant select, insert, update, delete on table public.payment_requests to service_role;
