"use client";

import { useEffect, useState } from "react";

const RATE_MSAT_PER_TZS = 626;
const FEE_RATE = 0.022;
const AMOUNTS = [5000, 10000, 25000, 60000];
const HOLD_MS = 3400;

const satsFor = (tzs: number) => Math.ceil((tzs * RATE_MSAT_PER_TZS * (1 + FEE_RATE)) / 1000);

/**
 * The whole product in one line: what you pay in sats, what they receive in
 * Shillings. The amounts cycle so the relationship is visible, not asserted.
 */
export function RateBand() {
  const [index, setIndex] = useState(1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setIndex((current) => (current + 1) % AMOUNTS.length), HOLD_MS);
    return () => clearTimeout(id);
  }, [index]);

  const tzs = AMOUNTS[index];
  const sats = satsFor(tzs);

  return (
    <section className="convert" aria-label="What a payment converts to">
      <div className="wrap convert-inner">
        <div className="convert-side">
          <p className="convert-value" key={`s-${sats}`}>
            {sats.toLocaleString("en-US")}
            <span>sats</span>
          </p>
          <p className="convert-label">You pay over Lightning</p>
        </div>

        <span className="convert-equals" aria-hidden="true">
          <i />
          <i />
        </span>

        <div className="convert-side convert-side-end">
          <p className="convert-value convert-value-out" key={`t-${tzs}`}>
            {tzs.toLocaleString("en-US")}
            <span>TZS</span>
          </p>
          <p className="convert-label">They receive in M-Pesa</p>
        </div>
      </div>

      <div className="wrap">
        <p className="convert-foot">
          <span className="live-dot" aria-hidden="true" />
          Example at a recent rate. Your quote is priced the moment you ask for it.
        </p>
      </div>
    </section>
  );
}
