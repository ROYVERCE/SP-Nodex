# SP Nodex

**Pay in Bitcoin. They receive Shillings on M-Pesa.**

SP Nodex is a web wallet for Tanzania. You enter a Vodacom M-Pesa number and an amount in
Shillings, pay a Lightning invoice from any Lightning wallet, and the recipient gets the money
on their phone, usually inside a minute. There is no email and no password: your wallet ID is
your login.

Live at [www.spnodex.xyz](https://www.spnodex.xyz). The wallet app runs at
[app.spnodex.xyz](https://app.spnodex.xyz).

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
| `TRUSTED_CLIENT_IP_HEADER` | no*      | Single client IP header overwritten by trusted ingress. See security notes. |
| `CHAPSMART_BASE_URL`        | no       | Defaults to `https://chapsmart.com/.well-known/lnurlp`                     |

`WALLET_PEPPER` is mixed into every wallet ID hash and rate-limit identifier. If it changes,
every existing wallet ID stops working. Keep `.env.local` out of git; only `.env.example` is
committed.

*In production, set `TRUSTED_CLIENT_IP_HEADER` to a single-value client IP header that your
ingress overwrites. Without it, all unauthenticated visitors share one login/wallet-creation
rate-limit bucket.

### Scripts

| Command             | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Start the dev server on port 3000              |
| `npm run build`     | Production build                               |
| `npm start`         | Serve the production build                     |
| `npm run typecheck` | TypeScript check, no output files              |
| `npm run test`      | Routing, security, payment, rate-limit and ChapSmart tests |

---

## Project map

```
app/
  (marketing)/       Public pages: home, about, learn, security, help, contact, terms, privacy
  (auth)/            /create and /login; signed-in visitors are sent to /app
  (app)/app/         The wallet: home, send, activity, settings, help
  api/               Route handlers: wallet, quotes, invoices, status, receipts, transactions
  api/[[...path]]/   JSON 404 for unmatched API paths
  globals.css        The whole design system: tokens, components, pages, motion
components/
  ui/                Shared pieces: icons, buttons, pills, partner marks, textures
  site/              Public navigation, footer and theme switch
features/
  auth/              Create and log in, session handling, the wallet card
  payments/          Send flow, quotes, invoices, ChapSmart client, status refresh
  transactions/      Activity list and receipt sheet
  receipts/          PDF receipts
  account/           Wallet shell and wallet home
  marketing/         Landing page pieces: hero phone, route strip, converter, help search
lib/                 API client, formatting, validation, rate limits, routing, Supabase, SEO
supabase/migrations/ Database schema
tests/               Payment, routing and security regression tests
```

Server components load data; client components handle forms, polling and motion. Database
access, secrets and business logic are marked `server-only`, and every protected page and API
route checks the session and scopes queries to the signed-in wallet.

---

## API

All routes live under `/api`, return JSON (except PDF receipts), and are served only on the
app surface.

| Method & path                       | Purpose                                                                 |
| ----------------------------------- | ----------------------------------------------------------------------- |
| `POST /api/wallet/create`           | `{ displayName }` → returns the wallet ID **once** and starts a session |
| `POST /api/wallet/login`            | `{ walletId }` → starts a session                                       |
| `GET  /api/wallet/me`               | The signed-in wallet                                                    |
| `POST /api/wallet/logout`           | Ends the session                                                        |
| `POST /api/payments/quote`          | `{ phone, recipientName, amountTzs }` → rate, fee, sats; valid 60 s     |
| `POST /api/payments/generate`       | Same body plus an `Idempotency-Key` header → Lightning invoice, 15 min  |
| `GET  /api/payments/status/:id`     | Current status; successful ChapSmart checks are throttled to 4 s, provider failures to 60 s |
| `GET  /api/transactions`            | History for the signed-in wallet, recipient numbers masked              |
| `GET  /api/receipts/:id`            | PDF receipt once the Bitcoin has arrived                                |

---

## Hosts and deployment

The app runs as one Vercel deployment with explicit host routing in `proxy.ts`:

| Host                         | Behavior                                                                 |
| ---------------------------- | ------------------------------------------------------------------------ |
| `www.spnodex.xyz`            | Marketing pages; app/auth paths redirect to `app.spnodex.xyz`.            |
| `spnodex.xyz`                | Also recognized as marketing; Vercel redirects the apex to `www`.         |
| `app.spnodex.xyz`            | Wallet/auth pages and `/api/*` at clean paths: `/`, `/send`, `/activity`, `/settings`, `/help`; legacy `/app/*` redirects to them. `/help` here is wallet support (marketing help stays on `www`). |
| Unknown hosts, `docs.`       | Plain/JSON `404`, no redirect.                                           |
| Localhost / preview URLs     | Path mode: marketing and `/app` coexist on one host.                     |

Vercel domain setup and DNS are external to this repository. The code assumes the apex domain
redirects to `www`; if that changes, update `MARKETING_HOST` and origin constants in
`lib/routing/index.ts`.

Static assets (`assets/`, `brands/`, `wallets/`, favicons, web manifest, `robots.txt`,
`sitemap.xml`) bypass host routing and are host-agnostic by design.

### Deploying changes

1. Apply any new files in `supabase/migrations/` in order.
2. Set required environment variables in Vercel, including `TRUSTED_CLIENT_IP_HEADER`.
3. Confirm `www.spnodex.xyz`, `spnodex.xyz` (redirecting to `www`) and `app.spnodex.xyz` are
   attached to the production deployment.
4. Do not expose the deployment directly past your trusted ingress if using a trusted IP header.

## Security notes

- **The wallet ID is the only credential.** It is shown once at creation, stored only as a
  keyed hash on the server, and cannot be recovered. Copy it to a password manager at
  creation. The app does not write the full ID to browser storage or include it in support
  emails. A legacy saved ID can be backed up and removed from the current tab.
- **Non-custodial.** You pay the provider's invoice from your own wallet. SP Nodex never holds
  Bitcoin.
- **Sessions** are random tokens stored hashed, in a host-only `HttpOnly`, `SameSite=Strict`
  cookie (no `Domain` attribute), expiring after 7 days. The app and marketing hosts do not
  share cookies; users with a cookie from the old apex-host deployment log in once on
  `app.spnodex.xyz`.
- **Hostname routing is not authorization.** Protected pages and API handlers still enforce the
  wallet session. Mutating `/api` requests with an `Origin` header must match the serving
  origin; missing `Origin` is left to same-site cookie protection and non-browser callers.
- **Rate limits** use a shared Supabase budget across app instances, including a shared
  25-per-minute ChapSmart budget. Requests that depend on that budget fail closed if the
  store is unavailable.
- **Invoice requests** reserve the wallet's key and exact request details before calling
  ChapSmart. A request with an uncertain outcome is not sent again under the same key.
- **Browser scripts** use a per-request content security policy nonce. Pages render
  dynamically; do not cache or reuse HTML documents across requests. The proxy overwrites
  client-supplied nonce and CSP headers.
- **Trusted client IPs** are required for meaningful anonymous rate limits. Configure
  `TRUSTED_CLIENT_IP_HEADER` only when your ingress strips and overwrites that header with one
  IP address. Stored rate-limit bucket identifiers are keyed HMACs, not raw IP addresses.

### Upgrading an existing deployment

- Apply new Supabase migrations in order before deploying the app. Migration `004` explicitly
  revokes direct API-role access to the original tables as defense in depth. Avoid running old
  and new invoice-generation code side by side during rollout.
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
