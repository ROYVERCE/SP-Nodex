"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { formatTzs } from "@/lib/format";
import type { Transaction } from "@/features/transactions/types";
import { dailyTotals } from "../summary";
import styles from "./payout-chart.module.css";

const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "Africa/Dar_es_Salaam",
});

export function PayoutChart({ transactions, now }: { transactions: Transaction[]; now: Date }) {
  const [period, setPeriod] = useState(14);
  const [selected, setSelected] = useState<number | null>(null);
  const days = dailyTotals(transactions, now).slice(-period);
  const total = days.reduce((sum, day) => sum + day.total, 0);
  const peak = Math.max(1, ...days.map((day) => day.total));
  const pending = transactions.filter((t) => t.status === "pending_payment" || t.status === "paid_processing").length;
  const active = days.find((day) => day.start === selected);

  return (
    <section className={styles.panel} aria-label="M-Pesa payouts">
      <div className={styles.row}>
        <h2>
          <Icon name="transfers" /> M-Pesa payouts
        </h2>
        <div className={styles.switcher} role="group" aria-label="Period">
          {[7, 14].map((n) => (
            <button
              key={n}
              aria-pressed={period === n}
              onClick={() => {
                setSelected(null);
                setPeriod(n);
              }}
            >
              {n} days
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite">
        <p className={styles.value}>
          {(active?.total ?? total).toLocaleString("en-US")} <span>TZS</span>
        </p>
        <p>
          {active ? date.format(active.start) : `Delivered over ${period} days`}
          {transactions.length === 50 && " · Latest 50 transfers"}
        </p>
      </div>
      {total ? (
        <>
          <div className={styles.plot} role="group" aria-label="Select a day to inspect payouts">
            {days.map((day) => (
              <button
                title={`${date.format(day.start)} · ${formatTzs(day.total)}`}
                key={day.start}
                aria-label={`${date.format(day.start)}, ${formatTzs(day.total)}`}
                aria-pressed={day === active}
                onClick={() => setSelected(active === day ? null : day.start)}
              >
                <span data-empty={!day.total} style={{ height: `${(day.total / peak) * 100}%` }} />
              </button>
            ))}
          </div>
          <div className={styles.row}>
            <span>{date.format(days[0].start)}</span>
            {active && (
              <button className={styles.reset} onClick={() => setSelected(null)}>
                Show total
              </button>
            )}
            {!active && <span>{date.format(days[Math.floor(period / 2)].start)}</span>}
            <span>Today</span>
          </div>
        </>
      ) : (
        <p className={styles.empty}>
          <Icon name="trend" /> Daily totals appear here after delivery.
        </p>
      )}
      {pending > 0 && <p className={styles.pending}>{pending} pending · See recent activity</p>}
    </section>
  );
}
