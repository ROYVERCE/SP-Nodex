"use client";

import { useEffect, useState } from "react";
import { Glyph } from "@/components/ui/glyph";

const ITEMS = [
  { label: "Support reference", value: "SPX-9F2K4D" },
  { label: "Recipient number", value: "0745 123 219" },
  { label: "Amount", value: "10,000 TZS" },
  { label: "Status shown", value: "Processing" },
];

/**
 * Help: the four things support needs, ticked off one by one, so the reader
 * knows what to have ready before they write.
 */
export function SupportTicket() {
  const [done, setDone] = useState(ITEMS.length);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setDone(0);
    const id = setInterval(() => setDone((d) => (d >= ITEMS.length + 2 ? 0 : d + 1)), 900);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="ticket" aria-hidden="true">
      <div className="ticket-card">
        <p className="ticket-title">
          <b>What to send us</b>
          <small>
            {Math.min(done, ITEMS.length)}/{ITEMS.length}
          </small>
        </p>
        <ul>
          {ITEMS.map((item, i) => (
            <li key={item.label} data-done={i < done || undefined}>
              <span className="ticket-check">
                <Glyph name="check" />
              </span>
              <span className="ticket-label">{item.label}</span>
              <span className="ticket-value">{item.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
