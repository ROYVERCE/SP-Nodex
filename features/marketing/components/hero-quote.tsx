"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";

const PRESETS = [5000, 10000, 25000];
const RATE_MSAT_PER_TZS = 626;
const FEE_RATE = 0.022;

function quoteFor(amountTzs: number) {
  const base = Math.round((amountTzs * RATE_MSAT_PER_TZS) / 1000);
  const total = Math.ceil((amountTzs * RATE_MSAT_PER_TZS * (1 + FEE_RATE)) / 1000);
  return { fee: total - base, total };
}

export function HeroQuote() {
  const [amount, setAmount] = useState(10000);
  const { fee, total } = quoteFor(amount);

  return (
    <div className="quote-demo">
      <div className="quote-presets" role="group" aria-label="Example amount in Tanzanian shillings">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            className="quote-preset"
            aria-pressed={amount === preset}
            onClick={() => setAmount(preset)}
          >
            {preset.toLocaleString("en-US")}
          </button>
        ))}
      </div>

      <div className="quote-amount">
        <span className="quote-caption">Recipient gets</span>
        <p className="quote-tzs">
          {amount.toLocaleString("en-US")} <span>TZS</span>
        </p>
      </div>

      <dl className="quote-rows">
        <div>
          <dt>Provider fee · 2.2%</dt>
          <dd>≈ {fee.toLocaleString("en-US")} sats</dd>
        </div>
        <div className="quote-total">
          <dt>You pay with Lightning</dt>
          <dd>≈ {total.toLocaleString("en-US")} sats</dd>
        </div>
      </dl>

      <p className="quote-foot">
        <Icon name="shield" />
        Non-custodial · 2,500 – 100,000 TZS per transfer
      </p>
    </div>
  );
}
