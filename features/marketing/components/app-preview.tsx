"use client";

import { useEffect, useRef, useState } from "react";
import { PartnerMark } from "@/components/ui/partner-mark";
import { Icon } from "@/components/ui/icon";

const PRESETS = [5000, 10000, 25000];
const RATE_MSAT_PER_TZS = 626;
const FEE_RATE = 0.022;
const STEP_MS = 3600;

function quoteFor(amountTzs: number) {
  const base = Math.round((amountTzs * RATE_MSAT_PER_TZS) / 1000);
  const total = Math.ceil((amountTzs * RATE_MSAT_PER_TZS * (1 + FEE_RATE)) / 1000);
  return { base, fee: total - base, total };
}

const sats = (value: number) => `${value.toLocaleString("en-US")} sats`;

/** A fixed module field. It reads as the invoice QR without pretending to be one. */
const MODULES = [
  0o7417, 0o4251, 0o5635, 0o4123, 0o7572, 0o0264, 0o6731, 0o2146, 0o5423, 0o1675, 0o7234, 0o3561,
];

function InvoiceCode() {
  return (
    <div className="device-qr" aria-hidden="true">
      {MODULES.map((row, y) =>
        Array.from({ length: 12 }, (_, x) => (
          <span key={`${y}-${x}`} data-on={(row >> x) & 1 ? "true" : undefined} />
        )),
      )}
    </div>
  );
}

/**
 * The hero device runs the real send flow: the same rate, the same fees, the
 * same three screens, on a loop. Touching it hands control back to the reader.
 */
export function AppPreview() {
  const [amount, setAmount] = useState(10000);
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (held) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer.current = setTimeout(() => setStep((current) => (current + 1) % 3), STEP_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [step, held, amount]);

  const { fee, total } = quoteFor(amount);

  const pick = (preset: number) => {
    setAmount(preset);
    setStep(0);
  };

  return (
    <div
      className="device"
      data-step={step}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocusCapture={() => setHeld(true)}
      onBlurCapture={() => setHeld(false)}
    >
      <div className="device-screen">
        <div className="device-status">
          <span className="mono">9:41</span>
          <span className="device-island" aria-hidden="true" />
          <span className="device-status-icons" aria-hidden="true">
            <svg viewBox="0 0 18 11" fill="currentColor">
              <rect x="0" y="7.5" width="3" height="3.5" rx="1" />
              <rect x="5" y="5" width="3" height="6" rx="1" />
              <rect x="10" y="2.5" width="3" height="8.5" rx="1" />
              <rect x="15" y="0" width="3" height="11" rx="1" />
            </svg>
            <svg viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M1 4.2a10 10 0 0 1 14 0M3.6 7a6.4 6.4 0 0 1 8.8 0" />
              <circle cx="8" cy="10" r="0.9" fill="currentColor" stroke="none" />
            </svg>
            <svg viewBox="0 0 26 12" fill="none">
              <rect x="0.6" y="0.6" width="21" height="10.8" rx="3" stroke="currentColor" strokeWidth="1.1" opacity="0.5" />
              <rect x="2.4" y="2.4" width="14" height="7.2" rx="1.8" fill="currentColor" />
              <path d="M23.4 4.2v3.6a2 2 0 0 0 0-3.6Z" fill="currentColor" opacity="0.5" />
            </svg>
          </span>
        </div>

        <div className="device-nav">
          <Icon name="chev" className="device-back" />
          <strong>Send</strong>
          <span className="device-dots" aria-hidden="true">
            <i data-on={step >= 0 ? "true" : undefined} />
            <i data-on={step >= 1 ? "true" : undefined} />
            <i data-on={step >= 2 ? "true" : undefined} />
          </span>
        </div>

        <div className="device-body">
          {step === 0 ? (
            <div className="device-view" key="amount">
              <span className="device-label">Recipient gets</span>
              <p className="device-amount">
                <strong key={amount} className="swap">
                  {amount.toLocaleString("en-US")}
                </strong>
                <span>TZS</span>
              </p>

              <div className="device-presets" role="group" aria-label="Example amount in Tanzanian shillings">
                {PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className="device-preset"
                    aria-pressed={amount === preset}
                    onClick={() => pick(preset)}
                  >
                    {preset.toLocaleString("en-US")}
                  </button>
                ))}
              </div>

              <dl className="device-rows">
                <div>
                  <dt>Payout fee, 2.2%</dt>
                  <dd key={fee} className="swap">
                    {sats(fee)}
                  </dd>
                </div>
                <div>
                  <dt>SP Nodex fee</dt>
                  <dd>0 sats</dd>
                </div>
                <div className="device-total">
                  <dt>You pay</dt>
                  <dd key={total} className="swap">
                    {sats(total)}
                  </dd>
                </div>
              </dl>

              <span className="device-cta">Get a quote</span>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="device-view" key="invoice">
              <span className="device-label">Pay this invoice</span>
              <p className="device-sats">
                <strong>{sats(total)}</strong>
              </p>
              <InvoiceCode />
              <div className="device-expiry">
                <span className="mono">Expires in 14:52</span>
                <span className="device-expiry-bar" aria-hidden="true">
                  <i />
                </span>
              </div>
              <span className="device-cta">Open in wallet</span>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="device-view" key="done">
              <span className="device-tick" aria-hidden="true">
                <Icon name="check" />
              </span>
              <p className="device-done">
                {amount.toLocaleString("en-US")} TZS
                <span>delivered to M-Pesa</span>
              </p>
              <div className="device-sms">
                <PartnerMark name="mpesa" />
                <p>
                  Umepokea TSh {amount.toLocaleString("en-US")}.00 kutoka SP NODEX. Salio lako jipya ni TSh{" "}
                  {(amount + 2400).toLocaleString("en-US")}.00
                </p>
              </div>
              <span className="device-cta">Download receipt</span>
            </div>
          ) : null}
        </div>

        <span className="device-home" aria-hidden="true" />
      </div>
    </div>
  );
}
