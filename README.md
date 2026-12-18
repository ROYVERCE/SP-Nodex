# SP Nodex — Send Bitcoin. They get M-Pesa.

SP Nodex is a Next.js 16 (App Router) app that lets you send Bitcoin over the Lightning Network and have anyone in Tanzania receive Vodacom M-Pesa in about a minute. No email, no password.

Built on [chapsmart-lnurl](https://github.com/bmosha00/chapsmart-lnurl) (LNURL-pay + LUD-21 verify). ChapSmart needs no API key.

## Setup

1. `cp .env.example .env.local`, fill Supabase keys, set `WALLET_PEPPER` (`openssl rand -hex 32`).
2. Run `supabase/migrations/001_init.sql` in the Supabase SQL editor.
3. `npm install && npm run test && npm run dev`

Open http://localhost:3000.

## Structure

- `app/(marketing)/` — public pages (`/`, `/about`, `/learn`, `/security`, `/help`, `/contact`, `/terms`, `/privacy`), statically rendered.
- `app/(auth)/` — `/login` and `/create`; redirects signed-in wallets to `/app`.
- `app/(app)/` — authenticated wallet shell at `/app`, `/app/send`, `/app/activity`, `/app/settings`, `/app/help`.
- `app/api/` — route handlers for wallet, quotes, invoices, status polling, receipts and transactions.
- `components/ui/` — shared primitives; `components/site/` — public chrome.
- `features/{auth,payments,transactions,receipts,account,marketing}/` — feature components, server logic and types.
- `lib/` — API client, formatting, validation, rate limiting, Supabase client and SEO helpers.

Server Components fetch initial data; Client Components handle forms, polling and interactive UI. All database access, secrets and business logic stay server-only (`server-only`), and every protected route/API checks the session and scopes queries by `wallet_id`.

## Flow

1. `POST /api/wallet/create` `{displayName}` → returns `walletId` once, sets an httpOnly session cookie. `POST /api/wallet/login` opens an existing wallet; `GET /api/wallet/me` checks the session; `POST /api/wallet/logout` ends it.
2. `POST /api/payments/quote` `{phone, recipientName, amountTzs}` → estimate (rate, 2.2% fee, sats, 60s validity).
3. `POST /api/payments/generate` (same body, header `Idempotency-Key`) → Lightning invoice with fixed sats and 15-minute expiry.
4. The send screen polls `GET /api/payments/status/:id` (2s then 5s). The server calls ChapSmart `verify`, at most once per 4s per payment.
   `pending_payment` → `paid_processing` → `delivered` | `expired` | `failed`. The UI shows support notes when `needsSupport` (15+ min processing) or `providerUnavailable`.
5. `GET /api/transactions` returns history for the signed-in wallet (newest 5 unfinished payments refreshed, recipient phone masked). The activity screen refreshes every 10s while any payment is pending.
6. `GET /api/receipts/:id` returns a PDF receipt once Bitcoin is received (`paid_processing` or `delivered`), scoped to the signed-in wallet.

The full wallet ID is only kept in the tab's `sessionStorage` after creation/login for copy/download; otherwise the app shows a masked ID (`BTC-••••••••••••<last 4>`).

## Rules from the provider

- Vodacom M-Pesa only (0740–0769, 0790–0799), 2,500–100,000 TZS, fee 2.2% on top, invoice expires in 15 minutes.
- 30 requests/min per IP: the server enforces a global 25/min budget and rate-limits its own API routes.

## Before real money

- Replace in-memory rate limits with Redis/Upstash if you run more than one instance.
- Wallet ID is the only credential; consider an optional PIN. Test with small amounts first.
- Confirm with ChapSmart that your server IP and volume are acceptable.

## Domain

Production domain: https://spnodex.xyz (Vercel → Project → Settings → Domains).
