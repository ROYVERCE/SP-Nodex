"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { PartnerMark } from "@/components/ui/partner-mark";
import { MIN_TZS, MAX_TZS } from "@/features/payments/rules";
import { formatTzs, formatSats } from "@/lib/format";
import { exampleSats } from "../example";
import { Rolling } from "./rolling-number";
import styles from "./transfer-preview.module.css";

// Interlaced ellipses like the fine linework on a banknote.
function Engraving({ turn }: { turn: number }) {
  return (
    <svg className={styles.print} viewBox="-280 -280 560 560" aria-hidden="true">
      <circle r="248" fill="#ffcc19" />
      <g
        className={styles.weave}
        style={{ transform: `rotate(${turn}deg)` }}
        fill="none"
        stroke="#181716"
        strokeWidth=".85"
      >
        {Array.from({ length: 88 }, (_, i) => (
          <ellipse key={i} cy="-78" rx="105" ry="160" transform={`rotate(${(i * 360) / 88})`} />
        ))}
      </g>
      <circle r="265" fill="none" stroke="currentColor" strokeOpacity=".32" strokeWidth="6" strokeDasharray="1 9.407" />
    </svg>
  );
}

function StatusBar() {
  return (
    <div className={styles.status} aria-hidden="true">
      9:41
      <svg viewBox="0 0 56 12" width="52" fill="currentColor">
        {[4, 6, 8, 10].map((h, i) => (
          <rect key={i} x={4 * i} y={11 - h} width="3" height={h} rx="1" />
        ))}
        <path d="M18 4Q25 -2 32 4L25 11Z" />
        <path d="M20 6Q25 1.5 30 6M22 8Q25 5 28 8" fill="none" stroke="#131416" strokeWidth="1.5" />
        <rect x="35" y="1.5" width="18" height="9" rx="2" stroke="currentColor" fill="none" />
        <rect x="36.5" y="3" width="15" height="6" rx="1" />
        <rect x="54" y="4" width="1.5" height="4" rx="1" />
      </svg>
    </div>
  );
}

const steps = ["Lightning invoice paid", "Bitcoin received", "M-Pesa delivered"];

export function TransferPreview() {
  const [amount, setAmount] = useState(10000);
  const [step, setStep] = useState(0);
  const progress = (amount - MIN_TZS) / (MAX_TZS - MIN_TZS);
  const sats = exampleSats(amount);

  useEffect(() => {
    if (!step || step === steps.length) return;
    const timer = window.setTimeout(() => setStep(step + 1), 900);
    return () => window.clearTimeout(timer);
  }, [step]);

  return (
    <section className={styles.stage} aria-label="Try a sample payment">
      <Engraving turn={progress * 48 + step * 14} />
      <div className={styles.phone}>
        <StatusBar />
        <div className={styles.header}>
          <span>
            <Logo /> SP Nodex
          </span>
          <small>Demo</small>
        </div>
        {!step ? (
          <div className={styles.compose}>
            <div className={styles.person}>
              <span className={styles.avatar}>AM</span>
              <div>
                Asha Mwaipaya<small>0745 123 219</small>
              </div>
              <PartnerMark name="mpesa" />
            </div>
            <label htmlFor="payout">Recipient gets</label>
            <div className={styles.amount}>
              <Rolling value={amount} /> <span>TZS</span>
            </div>
            <div className={styles.ruler}>
              <svg width="100%" height="30" preserveAspectRatio="none" viewBox="0 0 240 30" aria-hidden="true">
                {Array.from({ length: 41 }, (_, i) => (
                  <path
                    key={i}
                    d={`M${2 + i * 5.9} 29 V${i % 5 ? 19 : 8}`}
                    stroke={i <= progress * 40 ? "#ffcc19" : "#66676b"}
                    strokeWidth="1.5"
                  />
                ))}
              </svg>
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
            <div className={styles.keys} role="group" aria-label="Quick amounts in TZS">
              {[5000, 10000, 25000, 50000].map((value) => (
                <button key={value} onClick={() => setAmount(value)} aria-pressed={amount === value}>
                  {value.toLocaleString("en-US")}
                </button>
              ))}
            </div>
            <div className={styles.cost}>
              <span>
                <Icon name="bolt" /> You pay
              </span>
              <output htmlFor="payout">≈ {formatSats(sats)}</output>
            </div>
            <p>Example rate including 2.2% payout fee</p>
          </div>
        ) : (
          <div className={styles.delivery} role="status">
            <Icon name={step === steps.length ? "delivered" : "bolt"} />
            <strong>{formatTzs(amount)}</strong>
            <p>Demo transfer to Asha Mwaipaya</p>
            <ol>
              {steps.map((label, i) => (
                <li key={label} data-done={i < step}>
                  <Icon name={i < step ? "check" : "clock"} />
                  {label}
                </li>
              ))}
            </ol>
          </div>
        )}
        <button className={styles.action} onClick={() => setStep(step ? 0 : 1)}>
          {step ? "Try another amount" : "Preview payment"}
          <Icon name="arrow" />
        </button>
      </div>
    </section>
  );
}
