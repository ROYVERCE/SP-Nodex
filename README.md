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
#    Supabase dashboard → SQL editor → run the SQL files in supabase/migrations/ in order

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
| `TRUSTED_CLIENT_IP_HEADER` | no       | See the trusted ingress requirements below.                              |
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
| `npm run test`      | Payment, rate-limit, and ChapSmart tests            |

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
tests/               Payment and security regression tests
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
  keyed hash on the server, and cannot be recovered. Copy it to a password manager at
  creation. The app does not write the full ID to browser storage or include it in support
  emails. A legacy saved ID can be backed up and removed from the current tab.
- **Non-custodial.** You pay the provider's invoice from your own wallet. SP Nodex never holds
  Bitcoin.
- **Sessions** are random tokens stored hashed, in an `HttpOnly`, `SameSite=Strict` cookie,
  expiring after 7 days.
- **Rate limits** use a shared Supabase budget across app instances, including a shared
  25-per-minute ChapSmart budget. Requests that depend on that budget fail closed if the
  store is unavailable.
- **Invoice requests** reserve the wallet's key and exact request details before calling
  ChapSmart. A request with an uncertain outcome is not sent again under the same key.
- **Browser scripts** use a per-request content security policy nonce. Pages render
  dynamically; do not cache or reuse HTML documents across requests.

### Upgrading an existing deployment

- Apply new Supabase migrations in order before deploying the app. Avoid running old and
  new invoice-generation code side by side during rollout.
- Set `TRUSTED_CLIENT_IP_HEADER` only if your ingress strips client-provided values and
  overwrites that header with a single client IP on every request. Prevent clients from
  reaching the app directly past that ingress. Without a trusted IP, public login and wallet
  creation use a shared fallback bucket; signed-in routes still limit per wallet.
- Review historical payments marked expired if you have reports of stuck payouts. This
  change does not rewrite historical records. Verify payout reconciliation in staging before
  handling real money.

---

## Design

The interface is a dark and yellow system written by hand in `app/globals.css`: Geist and Geist
Mono, one accent colour for money and actions, surfaces instead of outlines, and motion that
respects `prefers-reduced-motion`. Light and dark themes switch from the navigation bar. The
hero phone, route strip and converter on the home page run on the same rate and fee maths as
the real send flow.

Built on [chapsmart-lnurl](https://github.com/bmosha00/chapsmart-lnurl) (LNURL-pay and LUD-21
verify).
