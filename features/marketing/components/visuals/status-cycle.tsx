"use client";

import { useEffect, useState } from "react";
import { Glyph } from "@/components/ui/glyph";

const STEPS = [
  { label: "Waiting", note: "Invoice ready, nothing taken yet", time: "09:40:48" },
  { label: "Processing", note: "Bitcoin received, payout on its way", time: "09:41:02" },
  { label: "Delivered", note: "Shillings on Asha's phone", time: "09:41:31" },
];

/**
 * How it works: one payment going through its statuses, the way Activity
 * shows it, on a loop. Readers who asked for less motion see it delivered.
 */
export function StatusCycle() {
  const [step, setStep] = useState(2);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setStep(0);
    const id = setInterval(() => setStep((s) => (s + 1) % (STEPS.length + 1)), 1700);
    return () => clearInterval(id);
  }, []);

  const shown = Math.min(step, STEPS.length - 1);
  const current = STEPS[shown];

  return (
    <div className="cycle" aria-hidden="true">
      <div className="cycle-card">
        <div className="cycle-head">
          <span className="cycle-avatar">AM</span>
          <span className="cycle-who">
            <b>Asha Mwaipaya</b>
            <small>0745 123 219</small>
          </span>
          <span className="cycle-amount">10,000 TZS</span>
        </div>

        <div className="cycle-bar">
          {STEPS.map((s, i) => (
            <i key={s.label} data-on={i <= shown || undefined} />
          ))}
        </div>

        <div className="cycle-status">
          <span key={current.label} className="cycle-pill" data-step={shown}>
            {shown === 2 ? <Glyph name="check" /> : <i />}
            {current.label}
          </span>
          <small key={current.time} className="cycle-time">
            {current.time}
          </small>
        </div>
        <p key={current.note} className="cycle-note">
          {current.note}
        </p>
      </div>
    </div>
  );
}
