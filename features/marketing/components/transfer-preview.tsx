"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { MIN_TZS, MAX_TZS } from "@/features/payments/rules";
import { formatTzs, formatSats } from "@/lib/format";
import { exampleSats } from "../example";
import { Rolling } from "./rolling-number";
import styles from "./transfer-preview.module.css";

export function TransferPreview() {
  const [amount, setAmount] = useState(10000);
  const sats = exampleSats(amount);
  const progress = (amount - MIN_TZS) / (MAX_TZS - MIN_TZS);

  return (
    <section className={styles.stage} aria-label="Try a sample payment">
      <svg className={styles.waves} viewBox="0 0 1000 600" fill="none" aria-hidden="true">
        {Array.from({ length: 44 }, (_, i) => (
          <path
            key={i}
            d={`M0 ${395 + i * 4} C240 ${440 - i * 10} 280 ${700 - i * 6} 524 300 S820 ${20 + i * 12} 1000 ${180 - i * 5}`}
          />
        ))}
      </svg>
      <div className={styles.unit}>
        <div className={styles.top}>
          <span>
            <Icon name="bolt" /> Payment preview
          </span>
          <i aria-hidden="true" />
        </div>
        <div className={styles.glass}>
          <div className={styles.row}>
            <label htmlFor="payout">Recipient gets</label>
            <span>M-Pesa</span>
          </div>
          <div className={styles.amount}>
            <Rolling value={amount} /> <span>TZS</span>
          </div>
          <div className={styles.track} style={{ "--position": `${progress * 100}%` } as React.CSSProperties}>
            <input
              id="payout"
              type="range"
              min={MIN_TZS}
              max={MAX_TZS}
              step={500}
              value={amount}
              aria-valuetext={formatTzs(amount)}
              onChange={(event) => setAmount(event.currentTarget.valueAsNumber)}
            />
          </div>
          <div className={styles.scale}>
            <span>2,500</span>
            <span>100,000</span>
          </div>
          <div className={styles.result}>
            <span>You pay</span>
            <output htmlFor="payout">≈ {formatSats(sats)}</output>
          </div>
        </div>
        <div className={styles.keys} role="group" aria-label="Quick amounts in TZS">
          {[5000, 10000, 25000, 50000].map((value) => (
            <button key={value} onClick={() => setAmount(value)} aria-pressed={amount === value}>
              {value.toLocaleString("en-US")}
            </button>
          ))}
        </div>
        <p>Example rate · Includes the 2.2% payout fee</p>
      </div>
    </section>
  );
}
