-- Reserve a wallet's invoice key before calling the payment provider. The
-- fingerprint binds the request without storing the unmasked recipient details.
create table public.invoice_request_reservations (
  wallet_id uuid not null references public.wallets(id) on delete cascade,
  idempotency_key text not null,
  request_fingerprint text not null check (request_fingerprint ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  primary key (wallet_id, idempotency_key)
);

alter table public.invoice_request_reservations enable row level security;
revoke all on table public.invoice_request_reservations from public, anon, authenticated;
grant select, insert on table public.invoice_request_reservations to service_role;
