import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { WalletIdentity } from "@/features/account/components/wallet-identity";
import { TransactionList } from "@/features/transactions/components/transaction-list";
import type { Transaction } from "@/features/transactions/types";
import { formatDateTime, formatName, formatPhone, formatTzs, initialsOf } from "@/lib/format";

const DAYS = 14;

function greeting(now: Date) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Dar_es_Salaam" }).format(now),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/** Delivered Shillings per day for the last two weeks, oldest first. */
function dailyTotals(transactions: Transaction[], now: Date) {
  const day = 24 * 60 * 60 * 1000;
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const buckets = Array.from({ length: DAYS }, (_, i) => ({
    start: today.getTime() - (DAYS - 1 - i) * day,
    total: 0,
  }));
  for (const item of transactions) {
    if (item.status !== "delivered") continue;
    const at = new Date(item.deliveredAt ?? item.createdAt).getTime();
    const bucket = buckets.find((b) => at >= b.start && at < b.start + day);
    if (bucket) bucket.total += item.amountTzs;
  }
  return buckets;
}

/** People paid recently, newest first, one entry each. */
function recentPeople(transactions: Transaction[]) {
  const seen = new Map<string, { phone: string; name: string }>();
  for (const item of transactions) {
    if (item.status !== "delivered" || seen.has(item.recipient)) continue;
    seen.set(item.recipient, { phone: item.recipient, name: item.recipientName ?? "" });
    if (seen.size === 4) break;
  }
  return [...seen.values()];
}

export function WalletHome({
  displayName,
  maskedId,
  transactions,
  now = new Date(),
}: {
  displayName: string;
  maskedId: string;
  transactions: Transaction[];
  now?: Date;
}) {
  const delivered = transactions.filter((item) => item.status === "delivered");
  const paidOut = delivered.reduce((total, item) => total + item.amountTzs, 0);
  const inFlight = transactions.filter(
    (item) => item.status === "pending_payment" || item.status === "paid_processing",
  ).length;
  const days = dailyTotals(transactions, now);
  const peak = Math.max(...days.map((d) => d.total), 1);
  const fortnight = days.reduce((total, d) => total + d.total, 0);
  const people = recentPeople(transactions);
  const last = transactions[0];
  const firstName = displayName.split(" ")[0];

  return (
    <div className="desk">
      <header className="desk-head">
        <div className="desk-head-text">
          <p className="desk-date">
            {new Intl.DateTimeFormat("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
              timeZone: "Africa/Dar_es_Salaam",
            }).format(now)}
          </p>
          <h1>
            {greeting(now)}, {firstName}
          </h1>
        </div>
        <div className="desk-head-actions">
          <Link href="/app/send" className={buttonClass({ variant: "primary" })}>
            <Icon name="send" />
            Send BTC
          </Link>
        </div>
      </header>

      <div className="desk-grid">
        <div className="desk-main">
          <section className="desk-hero" aria-label="Paid out">
            <div className="desk-hero-figure">
              <p className="desk-hero-label">Paid out to M-Pesa</p>
              <p className="desk-hero-value">
                {formatTzs(paidOut).replace(/\s?TZS$/, "")}
                <span>TZS</span>
              </p>
              <p className="desk-hero-sub">
                {delivered.length === 0
                  ? "Your first payment takes about a minute."
                  : `${delivered.length} delivered ${delivered.length === 1 ? "payment" : "payments"}${
                      last ? `, last ${formatDateTime(last.createdAt)}` : ""
                    }`}
              </p>
              <div className="desk-hero-chips">
                <span className="desk-chip" data-live={inFlight > 0 || undefined}>
                  <i aria-hidden="true" />
                  {inFlight === 0 ? "Nothing in flight" : `${inFlight} in flight`}
                </span>
                <span className="desk-chip">
                  {formatTzs(fortnight)} in 14 days
                </span>
              </div>
            </div>

            <figure className="desk-chart" aria-label="Shillings delivered per day, last 14 days">
              <div className="desk-bars">
                {days.map((d, i) => (
                  <span
                    key={d.start}
                    style={{ ["--h" as string]: d.total ? Math.max(8, (d.total / peak) * 100) : 4, ["--i" as string]: i }}
                    data-today={i === DAYS - 1 || undefined}
                    data-empty={d.total === 0 || undefined}
                    title={`${new Date(d.start).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}: ${formatTzs(d.total)}`}
                  />
                ))}
              </div>
              <figcaption>
                <span>2 weeks ago</span>
                <span>Today</span>
              </figcaption>
            </figure>
          </section>

          {people.length > 0 ? (
            <section className="desk-people" aria-labelledby="people-title">
              <h2 id="people-title">Send again</h2>
              <ul>
                {people.map((person) => {
                  const local = formatPhone(person.phone);
                  const name = person.name ? formatName(person.name) : local;
                  return (
                    <li key={person.phone}>
                      <Link
                        href={`/app/send?to=${encodeURIComponent(local.replace(/\s/g, ""))}&name=${encodeURIComponent(person.name)}`}
                      >
                        <span className="desk-person-avatar">{initialsOf(person.name || "M P")}</span>
                        <span className="desk-person-text">
                          <strong>{name}</strong>
                          <small className="mono">{local}</small>
                        </span>
                        <Icon name="arrowUpRight" className="desk-person-go" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          <section className="desk-panel">
            <div className="desk-panel-head">
              <h2>Recent activity</h2>
              <Link href="/app/activity" className="section-link">
                View all
                <Icon name="chev" />
              </Link>
            </div>
            <TransactionList initial={transactions.slice(0, 5)} limit={5} />
          </section>
        </div>

        <aside className="desk-side">
          <WalletIdentity displayName={displayName} maskedId={maskedId} />

          <nav className="desk-links" aria-label="Shortcuts">
            <Link href="/app/activity">
              <span className="desk-link-icon">
                <Icon name="receipt" />
              </span>
              <span>
                <strong>Receipts</strong>
                <small>A PDF for every delivered payment</small>
              </span>
              <Icon name="chev" className="desk-link-go" />
            </Link>
            <Link href="/app/settings">
              <span className="desk-link-icon">
                <Icon name="key" />
              </span>
              <span>
                <strong>Wallet ID</strong>
                <small>Your only login, keep a copy</small>
              </span>
              <Icon name="chev" className="desk-link-go" />
            </Link>
            <Link href="/app/help">
              <span className="desk-link-icon">
                <Icon name="help" />
              </span>
              <span>
                <strong>Something stuck?</strong>
                <small>When a payout has not arrived</small>
              </span>
              <Icon name="chev" className="desk-link-go" />
            </Link>
          </nav>

          <div className="desk-limits">
            <p>Limits</p>
            <dl>
              <div>
                <dt>Per transfer</dt>
                <dd>2,500 to 100,000 TZS</dd>
              </div>
              <div>
                <dt>Networks</dt>
                <dd>Vodacom M-Pesa</dd>
              </div>
              <div>
                <dt>Quote valid for</dt>
                <dd>60 seconds</dd>
              </div>
              <div>
                <dt>Invoice valid for</dt>
                <dd>15 minutes</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
