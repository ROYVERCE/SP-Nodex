# SP Nodex

**Pay in Bitcoin. They receive Shillings on M-Pesa.**

SP Nodex is a web wallet for Tanzania. You enter a Vodacom M-Pesa number and an amount in
Shillings, pay a Lightning invoice from any Lightning wallet, and the recipient gets the money
on their phone, usually inside a minute. There is no email and no password: your wallet ID is
your login.

Live at [spnodex.xyz](https://spnodex.xyz).

---

## How a payment works

```
 You                      SP Nodex                     ChapSmart              Recipient
  │  number + amount  ──▶  quote (valid 60 s)
  │                        invoice (valid 15 min) ──▶  LNURL-pay
  │  pay from any  ───────────────────────────────▶   Lightning
  │  Lightning wallet                                  converts to TZS  ──▶  M-Pesa SMS
  │  ◀── status: Waiting → Processing → Delivered ◀── verify (LUD-21)
  │  PDF receipt
```

| Status       | Meaning                                                    |
| ------------ | ---------------------------------------------------------- |
| `Waiting`    | Invoice created, no Bitcoin seen yet                       |
| `Processing` | Bitcoin received, Shillings on their way to M-Pesa         |
| `Delivered`  | The recipient has the money; a PDF receipt is ready        |
| `Expired`    | The invoice ran out before it was paid; nothing was taken  |
| `Failed`     | The payout did not go through; contact support             |

**Limits set by the payout provider:** Vodacom M-Pesa only (numbers starting 074, 075, 076 or
079), 2,500 to 100,000 TZS per transfer, a 2.2% payout fee on top. SP Nodex adds no fee of
its own.

---

## Quick start

You need **Node.js 20.9 or newer** and a free **[Supabase](https://supabase.com)** project.

```bash
# 1. Install
git clone <this repo> sp-nodex && cd sp-nodex
npm install

# 2. Configure
cp .env.example .env.local
#    then fill in the three values described below

# 3. Create the database tables
#    Supabase dashboard → SQL editor → paste and run supabase/migrations/001_init.sql

# 4. Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), choose **Create wallet**, save the ID it
gives you, and you are in.

### Environment variables

| Name                        | Required | Where to get it                                                            |
| --------------------------- | -------- | -------------------------------------------------------------------------- |
| `SUPABASE_URL`              | yes      | Supabase → Project Settings → API → Project URL                            |
| `SUPABASE_SERVICE_ROLE_KEY` | yes      | Supabase → Project Settings → API → `service_role` key (server only)       |
| `WALLET_PEPPER`             | yes      | Any long random secret: `openssl rand -hex 32`. Never change it once live. |
| `CHAPSMART_BASE_URL`        | no       | Defaults to `https://chapsmart.com/.well-known/lnurlp`                     |

`WALLET_PEPPER` is mixed into every wallet ID hash. If it changes, every existing wallet ID
stops working. Keep `.env.local` out of git; only `.env.example` is committed.

### Scripts

| Command             | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Start the dev server on port 3000              |
| `npm run build`     | Production build                               |
| `npm start`         | Serve the production build                     |
| `npm run typecheck` | TypeScript check, no output files              |
| `npm run test`      | Tests for the ChapSmart integration            |

---

## Project map

```
app/
  (marketing)/       Public pages: home, about, learn, security, help, contact, terms, privacy
  (auth)/            /create and /login; signed-in visitors are sent to /app
  (app)/app/         The wallet: home, send, activity, settings, help
  api/               Route handlers: wallet, quotes, invoices, status, receipts, transactions
  globals.css        The whole design system: tokens, components, pages, motion
components/
  ui/                Shared pieces: Icon (Lucide), buttons, pills, partner marks, textures
  site/              Public navigation, footer and theme switch
features/
  auth/              Create and log in, session handling, the wallet card
  payments/          Send flow, quotes, invoices, ChapSmart client, status refresh
  transactions/      Activity list and receipt sheet
  receipts/          PDF receipts
  account/           Wallet shell and wallet home
  marketing/         Landing page pieces: hero phone, route strip, converter, help search
lib/                 API client, formatting, validation, rate limits, Supabase, SEO
supabase/migrations/ Database schema
tests/               ChapSmart tests
```

Server components load data; client components handle forms, polling and motion. Database
access, secrets and business logic are marked `server-only`, and every protected page and API
route checks the session and scopes queries to the signed-in wallet.

---

## API

All routes live under `/api` and return JSON.

| Method & path                  | Purpose                                                                 |
| ------------------------------ | ----------------------------------------------------------------------- |
| `POST /wallet/create`          | `{ displayName }` → returns the wallet ID **once** and starts a session |
| `POST /wallet/login`           | `{ walletId }` → starts a session                                       |
| `GET  /wallet/me`              | The signed-in wallet                                                    |
| `POST /wallet/logout`          | Ends the session                                                        |
| `POST /payments/quote`         | `{ phone, recipientName, amountTzs }` → rate, fee, sats; valid 60 s     |
| `POST /payments/generate`      | Same body plus an `Idempotency-Key` header → Lightning invoice, 15 min  |
| `GET  /payments/status/:id`    | Current status; the server checks ChapSmart at most every 4 s           |
| `GET  /transactions`           | History for the signed-in wallet, recipient numbers masked              |
| `GET  /receipts/:id`           | PDF receipt once the Bitcoin has arrived                                |

---

## Security notes

- **The wallet ID is the only credential.** It is shown once at creation, stored only as a
  keyed hash, and cannot be recovered. The full ID lives in the tab's `sessionStorage` so it
  can be copied or downloaded; everywhere else it is masked as `BTC-••••••••••••1234`.
- **Non-custodial.** You pay the provider's invoice from your own wallet. SP Nodex never holds
  Bitcoin.
- **Sessions** are random tokens stored hashed, in an `HttpOnly`, `SameSite=Strict` cookie,
  expiring after 7 days.
- **Rate limits** protect every route, and outgoing calls to ChapSmart stay under 25 a minute
  (the provider allows 30 per IP).

### Before handling real money

- Rate limits are in memory. Move them to Redis or Upstash if you run more than one instance.
- Consider an optional PIN on top of the wallet ID.
- Confirm your server IP and expected volume with ChapSmart, and test with small amounts.

---

## Design

The interface is a dark and yellow system written by hand in `app/globals.css`: Geist and Geist
Mono, one accent colour for money and actions, surfaces instead of outlines, and motion that
respects `prefers-reduced-motion`. Light and dark themes switch from the navigation bar. The
hero phone, route strip and converter on the home page run on the same rate and fee maths as
the real send flow.

Built on [chapsmart-lnurl](https://github.com/bmosha00/chapsmart-lnurl) (LNURL-pay and LUD-21
verify).
