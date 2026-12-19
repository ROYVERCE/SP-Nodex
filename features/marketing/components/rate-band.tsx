"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";

const RATE_MSAT_PER_TZS = 626;
const FEE_RATE = 0.022;
const AMOUNTS = [5000, 10000, 25000, 60000, 100000];
const HOLD_MS = 3200;

const satsFor = (tzs: number) => Math.ceil((tzs * RATE_MSAT_PER_TZS * (1 + FEE_RATE)) / 1000);
const n = (value: number) => value.toLocaleString("en-US");

/** Counts from the last value to the next, so the change reads as arithmetic. */
function useTween(target: number, ms = 620) {
  const [value, setValue] = useState(target);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    let raf = 0;
    const from = value;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - t, 4);
      setValue(Math.round(from + (target - from) * eased));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return value;
}

/**
 * The whole product in one line: what you pay in sats, what they receive in
 * Shillings. It cycles on its own, and any amount can be picked to check.
 */
export function RateBand() {
  const [index, setIndex] = useState(1);
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    if (picked) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setIndex((current) => (current + 1) % AMOUNTS.length), HOLD_MS);
    return () => clearTimeout(id);
  }, [index, picked]);

  const tzs = AMOUNTS[index];
  const shownTzs = useTween(tzs);
  const shownSats = useTween(satsFor(tzs));

  return (
    <section className="convert" aria-label="What a payment converts to">
      <div className="wrap">
        <div className="convert-card">
          <div className="convert-inner">
            <div className="convert-side">
              <p className="convert-label">You pay over Lightning</p>
              <p className="convert-value">
                {n(shownSats)}
                <span>sats</span>
              </p>
            </div>

            <span className="convert-equals" aria-hidden="true">
              <Icon name="arrow" />
            </span>

            <div className="convert-side convert-side-end">
              <p className="convert-label">They receive in M-Pesa</p>
              <p className="convert-value convert-value-out" aria-live="polite">
                {n(shownTzs)}
                <span>TZS</span>
              </p>
            </div>
          </div>

          <div className="convert-picks" role="group" aria-label="Try an amount">
            {AMOUNTS.map((amount, i) => (
              <button
                key={amount}
                type="button"
                aria-pressed={i === index}
                onClick={() => {
                  setPicked(true);
                  setIndex(i);
                }}
              >
                {n(amount)}
              </button>
            ))}
          </div>

          <p className="convert-foot">
            <span className="live-dot" aria-hidden="true" />
            Includes the 2.2% payout fee, at a recent rate. Your quote is priced the moment you ask.
          </p>
        </div>
      </div>
    </section>
  );
}
