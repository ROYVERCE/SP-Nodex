"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";

const RATE_MSAT_PER_TZS = 626;
const FEE_RATE = 0.022;
const MIN_TZS = 2500;
const MAX_TZS = 100000;

const presets = [5000, 25000, 75000];

export function QuotePreview() {
  const [amount, setAmount] = useState(25000);
  const sats = Math.ceil((amount * RATE_MSAT_PER_TZS * (1 + FEE_RATE)) / 1000);
  const feeSats = Math.ceil((amount * RATE_MSAT_PER_TZS * FEE_RATE) / 1000);

  return (
    <div className="quote-preview ticket ticket-notch" aria-label="Example quote">
      <div className="qp-head">
        <span className="mono qp-label">Example quote</span>
        <span className="pill pill-mint">
          <span className="qp-pulse" aria-hidden="true" />
          BTC → M-Pesa
        </span>
      </div>

      <div className="qp-block">
        <p className="qp-caption">They receive</p>
        <p className="qp-amount">
          {amount.toLocaleString("en-US")} <span>TZS</span>
        </p>
        <input
          className="qp-range"
          type="range"
          min={MIN_TZS}
          max={MAX_TZS}
          step={500}
          value={amount}
          aria-label="Example amount in Tanzanian shillings"
          onChange={(event) => setAmount(Number(event.target.value))}
        />
        <div className="qp-chips" role="group" aria-label="Quick amounts">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              className="chip"
              aria-pressed={amount === preset}
              onClick={() => setAmount(preset)}
            >
              {preset.toLocaleString("en-US")}
            </button>
          ))}
        </div>
      </div>

      <div className="perf qp-perf" />

      <div className="qp-block">
        <p className="qp-caption">You pay with Lightning</p>
        <p className="qp-sats">
          ≈ {sats.toLocaleString("en-US")} <span>sats</span>
        </p>
        <div className="qp-breakdown">
          <div>
            <span>Provider fee, 2.2%</span>
            <span className="mono">≈ {feeSats.toLocaleString("en-US")} sats</span>
          </div>
          <div>
            <span>Recipient gets</span>
            <span className="mono">{amount.toLocaleString("en-US")} TZS</span>
          </div>
        </div>
      </div>

      <div className="qp-foot">
        <div className="qp-barcode" aria-hidden="true" />
        <div className="qp-foot-text">
          <span className="mono">RATE LOCKED 60s</span>
          <span className="mono qp-foot-brand">
            SP NODEX <Icon name="bolt" />
          </span>
        </div>
      </div>
      <p className="qp-fine">Illustrative estimate at 626 msat / TZS. Your real quote is live from the provider.</p>
    </div>
  );
}
