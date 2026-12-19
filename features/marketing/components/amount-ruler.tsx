"use client";

import { useEffect, useState } from "react";
import { Rolling } from "@/features/marketing/components/rolling-number";

const MIN = 2500;
const MAX = 100000;
const RATE_MSAT_PER_TZS = 626;
const FEE_RATE = 0.022;
const HOLD_MS = 2800;

/** What a transfer of each size is typically for. Illustrations, not data. */
const STOPS = [
  { tzs: 2500, use: "Airtime" },
  { tzs: 10000, use: "Money sent home" },
  { tzs: 25000, use: "Shop stock" },
  { tzs: 60000, use: "Rent" },
  { tzs: 100000, use: "School fees" },
];

const MARKS = [2500, 5000, 10000, 25000, 50000, 100000];

/** Where a value sits on the scale, 0 to 1. The scale is logarithmic, like a slide rule. */
const at = (tzs: number) => Math.log(tzs / MIN) / Math.log(MAX / MIN);
const n = (value: number) => value.toLocaleString("en-US");
const short = (value: number) => (value >= 1000 ? `${value / 1000}k` : String(value));
const satsFor = (tzs: number) => Math.ceil((tzs * RATE_MSAT_PER_TZS * (1 + FEE_RATE)) / 1000);

const TICKS = Array.from({ length: 61 }, (_, i) => i / 60);

/**
 * The transfer limits drawn as an instrument: a log scale from the smallest
 * transfer to the largest, a cursor that moves between everyday amounts, and
 * a readout of what each one costs in sats. Any mark can be picked.
 */
export function AmountRuler() {
  const [index, setIndex] = useState(2);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % STOPS.length), HOLD_MS);
    return () => clearTimeout(id);
  }, [index, held]);

  const stop = STOPS[index];

  return (
    <div className="ruler" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
      <div className="ruler-readout">
        <p className="ruler-value">
          <Rolling value={stop.tzs} />
          <span>TZS</span>
          <b className="sr-only">{n(stop.tzs)} TZS</b>
        </p>
        <p className="ruler-meta">
          <span key={stop.use} className="ruler-use">
            {stop.use}
          </span>
          <span className="ruler-sats">{n(satsFor(stop.tzs))} sats</span>
        </p>
      </div>

      <div className="ruler-scale" style={{ ["--at" as string]: at(stop.tzs) }}>
        <div className="ruler-ticks" aria-hidden="true">
          {TICKS.map((t) => (
            <i key={t} style={{ left: `${t * 100}%` }} />
          ))}
        </div>
        <span className="ruler-fill" aria-hidden="true" />
        <span className="ruler-cursor" aria-hidden="true" />
        <div className="ruler-marks" role="group" aria-label="Pick an amount">
          {MARKS.map((tzs) => {
            const stopIndex = STOPS.findIndex((s) => s.tzs === tzs);
            const label = short(tzs);
            return stopIndex >= 0 ? (
              <button
                key={tzs}
                type="button"
                style={{ left: `${at(tzs) * 100}%` }}
                aria-pressed={stopIndex === index}
                aria-label={`${n(tzs)} TZS`}
                onClick={() => setIndex(stopIndex)}
              >
                {label}
              </button>
            ) : (
              <span key={tzs} style={{ left: `${at(tzs) * 100}%` }} aria-hidden="true">
                {label}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
