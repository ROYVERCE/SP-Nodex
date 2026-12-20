"use client";

import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { useAppHref } from "@/components/ui/app-surface";
import { Icon } from "@/components/ui/icon";
import { WalletIdentity } from "@/features/account/components/wallet-identity";
import { TransactionRows } from "@/features/transactions/components/transaction-list";
import type { Transaction } from "@/features/transactions/types";
import { avatarTone, formatName, formatPhone, initialsOf } from "@/lib/format";

import { useTransactions } from "@/features/transactions/use-transactions";
import { recentPeople } from "../summary";
import { PayoutChart } from "./payout-chart";

function greeting(now: Date) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Dar_es_Salaam" }).format(
      now,
    ),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function WalletHome({
  displayName,
  maskedId,
  transactions: initial,
  now,
}: {
  displayName: string;
  maskedId: string;
  transactions: Transaction[];
  now: Date;
}) {
  const { transactions, delayed } = useTransactions(initial);
  const appHref = useAppHref();
  const people = recentPeople(transactions);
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
          <Link href={appHref("/send")} className={buttonClass({ variant: "primary" })}>
            <Icon name="send" />
            Send BTC
          </Link>
        </div>
      </header>

      <div className="desk-grid">
        <PayoutChart transactions={transactions} now={now} />

        {people.length > 0 ? (
          <section className="desk-people" aria-labelledby="people-title">
            <h2 id="people-title">Send again</h2>
            <p className="hint">Confirm the number before sending.</p>
            <ul>
              {people.map((person) => {
                const local = formatPhone(person.phone);
                const name = person.name ? formatName(person.name) : local;
                return (
                  <li key={person.id}>
                    <Link
                      aria-label={`Send again to ${name}, ${local}`}
                      href={appHref(`/send?repeat=${encodeURIComponent(person.id)}`)}
                    >
                      <span className="desk-person-avatar" data-tone={avatarTone(person.name)}>
                        {initialsOf(person.name || "M P")}
                      </span>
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
            <Link href={appHref("/activity")} className="section-link">
              View all
              <Icon name="chev" />
            </Link>
          </div>
          <TransactionRows transactions={transactions.slice(0, 5)} delayed={delayed} />
        </section>

        <aside className="desk-side">
          <WalletIdentity displayName={displayName} maskedId={maskedId} />

          <nav className="desk-links" aria-label="Shortcuts">
            <Link href={appHref("/activity")}>
              <span className="desk-link-icon">
                <Icon name="receipt" />
              </span>
              <span>
                <strong>Receipts</strong>
                <small>Download from activity</small>
              </span>
              <Icon name="chev" className="desk-link-go" />
            </Link>
            <Link href={appHref("/settings")}>
              <span className="desk-link-icon">
                <Icon name="key" />
              </span>
              <span>
                <strong>Wallet ID</strong>
                <small>How to keep your login safe</small>
              </span>
              <Icon name="chev" className="desk-link-go" />
            </Link>
            <Link href={appHref("/help")}>
              <span className="desk-link-icon">
                <Icon name="help" />
              </span>
              <span>
                <strong>Payment support</strong>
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
