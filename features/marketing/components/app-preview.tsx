"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PartnerMark } from "@/components/ui/partner-mark";
import { Glyph } from "@/components/ui/glyph";

const RATE_MSAT_PER_TZS = 626;
const FEE_RATE = 0.022;
const PHONE = "0745123219";
const AMOUNT = "10000";
const NAME = "Asha Mwaipaya";

function quoteFor(amountTzs: number) {
  const base = Math.round((amountTzs * RATE_MSAT_PER_TZS) / 1000);
  const total = Math.ceil((amountTzs * RATE_MSAT_PER_TZS * (1 + FEE_RATE)) / 1000);
  return { base, fee: total - base, total };
}

const n = (value: number) => value.toLocaleString("en-US");

function formatPhone(digits: string) {
  return [digits.slice(0, 4), digits.slice(4, 7), digits.slice(7)].filter(Boolean).join(" ");
}

type Scene = "compose" | "review" | "invoice" | "settle" | "done";

type Frame = {
  scene: Scene;
  /** Which compose field has the caret. */
  field?: "to" | "amount";
  phone: string;
  amount: string;
  /** A keypad key being pressed in this frame. */
  key?: string;
  press?: boolean;
  paid?: boolean;
  /** How many settlement steps are complete. */
  settled?: number;
  ms: number;
};

/**
 * The film the phone plays. Every frame is a real state of the send flow,
 * with the timing of a person using it: digits at typing speed, a pause to
 * read the quote, the wait for the payout.
 */
function buildFrames(): Frame[] {
  const frames: Frame[] = [];
  frames.push({ scene: "compose", field: "to", phone: "", amount: "", ms: 700 });
  for (let i = 1; i <= PHONE.length; i += 1) {
    frames.push({ scene: "compose", field: "to", phone: PHONE.slice(0, i), amount: "", key: PHONE[i - 1], ms: 120 });
  }
  frames.push({ scene: "compose", field: "to", phone: PHONE, amount: "", ms: 700 });
  frames.push({ scene: "compose", field: "amount", phone: PHONE, amount: "", ms: 380 });
  for (let i = 1; i <= AMOUNT.length; i += 1) {
    frames.push({
      scene: "compose",
      field: "amount",
      phone: PHONE,
      amount: AMOUNT.slice(0, i),
      key: AMOUNT[i - 1],
      ms: 230,
    });
  }
  frames.push({ scene: "compose", field: "amount", phone: PHONE, amount: AMOUNT, ms: 1000 });
  frames.push({ scene: "compose", field: "amount", phone: PHONE, amount: AMOUNT, press: true, ms: 220 });
  frames.push({ scene: "review", phone: PHONE, amount: AMOUNT, ms: 2300 });
  frames.push({ scene: "review", phone: PHONE, amount: AMOUNT, press: true, ms: 220 });
  frames.push({ scene: "invoice", phone: PHONE, amount: AMOUNT, ms: 2200 });
  frames.push({ scene: "invoice", phone: PHONE, amount: AMOUNT, paid: true, ms: 1100 });
  frames.push({ scene: "settle", phone: PHONE, amount: AMOUNT, paid: true, settled: 1, ms: 1100 });
  frames.push({ scene: "settle", phone: PHONE, amount: AMOUNT, paid: true, settled: 2, ms: 1300 });
  frames.push({ scene: "done", phone: PHONE, amount: AMOUNT, paid: true, settled: 3, ms: 4200 });
  return frames;
}

/** The frame a still reader sees: everything known, nothing moving. */
const STILL_INDEX = -1;

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "000", "0", "del"];

/** A fixed module field. It reads as the invoice QR without pretending to be one. */
const MODULES = [0o7417, 0o4251, 0o5635, 0o4123, 0o7572, 0o0264, 0o6731, 0o2146, 0o5423, 0o1675, 0o7234, 0o3561];

function InvoiceCode({ paid }: { paid: boolean }) {
  return (
    <div className="phone-qr" data-paid={paid || undefined} aria-hidden="true">
      <div className="phone-qr-grid">
        {MODULES.map((row, y) =>
          Array.from({ length: 12 }, (_, x) => (
            <span key={`${y}-${x}`} data-on={(row >> x) & 1 ? "true" : undefined} />
          )),
        )}
      </div>
      <span className="phone-qr-mark">
        <PartnerMark name="lightning" />
      </span>
      <span className="phone-qr-paid">
        <Glyph name="check" />
      </span>
    </div>
  );
}

type Activity = "paid" | "sending" | "done" | undefined;

/**
 * The status bar, with the island doing what the real one does: it opens
 * into a live activity while money is moving, and closes when it lands.
 */
function StatusBar({ activity, sats, tzs }: { activity: Activity; sats: string; tzs: string }) {
  return (
    <div className="device-status">
      <span className="device-time">9:41</span>
      <span className="device-island" data-activity={activity} aria-hidden="true">
        <span className="island-lead">
          {activity === "paid" ? <Glyph name="bolt" /> : <PartnerMark name="mpesa" />}
        </span>
        <span className="island-trail">
          {activity === "paid" ? (
            <b>−{sats}</b>
          ) : activity === "sending" ? (
            <i className="island-spin" />
          ) : (
            <>
              <b>{tzs}</b>
              <Glyph name="check" />
            </>
          )}
        </span>
      </span>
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
  );
}

/**
 * The hero phone plays the whole send flow once, as someone would use it:
 * number and amount typed on the keypad, the quote checked, the invoice paid,
 * the payout landing. The two cards beside it show the other ends of the
 * payment, the wallet that paid and the phone that got the Shillings, and
 * they arrive at the moment those things happen. Pointing at it pauses it.
 */
export function AppPreview() {
  const frames = useMemo(buildFrames, []);
  const [index, setIndex] = useState(STILL_INDEX);
  const [held, setHeld] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setIndex(0);
  }, []);

  useEffect(() => {
    if (held || index === STILL_INDEX) return;
    timer.current = setTimeout(() => setIndex((current) => (current + 1) % frames.length), frames[index].ms);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [index, held, frames]);

  // Before the film starts, and for readers who asked for less motion, the
  // phone holds on the quote: the screen with the most to read.
  const frame: Frame =
    index === STILL_INDEX
      ? { scene: "review", phone: PHONE, amount: AMOUNT, paid: true, settled: 3, ms: 0 }
      : frames[index];
  const still = index === STILL_INDEX;

  const amount = Number(frame.amount || 0);
  const { fee, total } = quoteFor(Number(AMOUNT));
  const live = quoteFor(amount);
  const step = frame.scene === "compose" ? 1 : frame.scene === "review" ? 2 : 3;
  const phoneValid = frame.phone.length === PHONE.length;
  const amountValid = amount >= 2500;

  const activity: Activity = still
    ? undefined
    : frame.scene === "invoice" && frame.paid
      ? "paid"
      : frame.scene === "settle"
        ? "sending"
        : frame.scene === "done"
          ? "done"
          : undefined;

  return (
    <div
      className="device-stage"
      ref={stage}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || !stage.current) return;
        const box = stage.current.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        stage.current.style.setProperty("--ry", `${(x * 11).toFixed(2)}deg`);
        stage.current.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
      }}
      onPointerLeave={() => {
        stage.current?.style.setProperty("--ry", "0deg");
        stage.current?.style.setProperty("--rx", "0deg");
      }}
    >
      <div
        className="device"
        data-scene={frame.scene}
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
      >
        <span className="device-btn device-btn-action" aria-hidden="true" />
        <span className="device-btn device-btn-up" aria-hidden="true" />
        <span className="device-btn device-btn-down" aria-hidden="true" />
        <span className="device-btn device-btn-side" aria-hidden="true" />
        <div className="device-screen">
          <StatusBar activity={activity} sats={n(total)} tzs={n(Number(AMOUNT))} />

          <div className="device-nav">
            <Glyph name="chev" className="device-back" />
            <strong>
              {frame.scene === "compose"
                ? "Send"
                : frame.scene === "review"
                  ? "Check the numbers"
                  : frame.scene === "invoice"
                    ? "Pay with Lightning"
                    : "Payment"}
            </strong>
            <span className="device-dots" aria-hidden="true">
              <i data-on={step >= 1 || undefined} />
              <i data-on={step >= 2 || undefined} />
              <i data-on={step >= 3 || undefined} />
            </span>
          </div>

          <div className="device-body">
            {frame.scene === "compose" ? (
              <div className="device-view phone-compose" key="compose">
                <div className="phone-to" data-focus={frame.field === "to" || undefined}>
                  <span className="phone-to-label">To</span>
                  <span className="phone-to-value mono">
                    {frame.phone ? formatPhone(frame.phone) : <span className="phone-placeholder">07XX XXX XXX</span>}
                    {frame.field === "to" ? <i className="phone-caret" /> : null}
                  </span>
                  <span className="phone-to-check" data-on={phoneValid || undefined}>
                    <Glyph name="check" />
                  </span>
                </div>

                <div className="phone-to phone-to-name" data-filled={phoneValid || undefined}>
                  <span className="phone-to-label">Name</span>
                  <span className="phone-to-value">
                    {phoneValid ? (
                      <span className="phone-name-fill">ASHA MWAIPAYA</span>
                    ) : (
                      <span className="phone-placeholder">As on M-Pesa</span>
                    )}
                  </span>
                  <span className="phone-avatar phone-avatar-sm" data-on={phoneValid || undefined}>
                    AM
                  </span>
                </div>

                <div className="phone-amount" data-focus={frame.field === "amount" || undefined}>
                  <p>
                    <strong data-empty={!frame.amount || undefined}>{frame.amount ? n(amount) : "0"}</strong>
                    {frame.field === "amount" ? <i className="phone-caret" /> : null}
                    <span>TZS</span>
                  </p>
                  <small className="mono">
                    {amount > 0 ? `${n(live.total)} sats with fees` : "2,500 to 100,000 TZS"}
                  </small>
                </div>

                <div className="phone-keypad" aria-hidden="true">
                  {KEYS.map((k) => (
                    <span key={k} className="phone-key" data-down={frame.key === k || undefined}>
                      {k === "del" ? <Glyph name="chev" /> : k}
                    </span>
                  ))}
                </div>

                <span
                  className="device-cta"
                  data-ready={(phoneValid && amountValid) || undefined}
                  data-press={frame.press || undefined}
                >
                  Get quote
                </span>
              </div>
            ) : null}

            {frame.scene === "review" ? (
              <div className="device-view phone-review" key="review">
                <div className="phone-name" data-on>
                  <span className="phone-avatar">AM</span>
                  <span>
                    <strong>{NAME}</strong>
                    <small className="mono">{formatPhone(PHONE)}</small>
                  </span>
                </div>

                <dl className="device-rows">
                  <div>
                    <dt>Recipient gets</dt>
                    <dd>{n(Number(AMOUNT))} TZS</dd>
                  </div>
                  <div>
                    <dt>Payout fee, 2.2%</dt>
                    <dd>{n(fee)} sats</dd>
                  </div>
                  <div>
                    <dt>SP Nodex fee</dt>
                    <dd className="phone-zero">0 sats</dd>
                  </div>
                  <div className="device-total">
                    <dt>You pay</dt>
                    <dd>{n(total)} sats</dd>
                  </div>
                </dl>

                <p className="phone-hold">
                  <span className="phone-ring" data-still={still || undefined} aria-hidden="true">
                    <svg viewBox="0 0 20 20">
                      <circle cx="10" cy="10" r="8" />
                      <circle cx="10" cy="10" r="8" pathLength="100" />
                    </svg>
                  </span>
                  Quote valid for <b className="mono">0:58</b>
                </p>

                <span className="device-cta" data-ready data-press={frame.press || undefined}>
                  Create invoice
                </span>
              </div>
            ) : null}

            {frame.scene === "invoice" ? (
              <div className="device-view phone-invoice" key="invoice">
                <p className="phone-exact">
                  <small>Pay exactly</small>
                  <strong className="mono">{n(total)} sats</strong>
                </p>
                <InvoiceCode paid={Boolean(frame.paid)} />
                <p className="phone-wait" data-paid={frame.paid || undefined}>
                  {frame.paid ? (
                    <>
                      <Glyph name="check" />
                      Paid from your wallet
                    </>
                  ) : (
                    <>
                      <span className="phone-pulse" aria-hidden="true" />
                      Waiting for your wallet
                    </>
                  )}
                </p>
                <span className="device-cta device-cta-quiet">Open in wallet</span>
              </div>
            ) : null}

            {frame.scene === "settle" || frame.scene === "done" ? (
              <div className="device-view phone-settle" key="settle">
                <div className="phone-sum">
                  <span className="phone-seal" data-done={frame.scene === "done" || undefined} aria-hidden="true">
                    <PartnerMark name="mpesa" />
                    <Glyph name="check" />
                  </span>
                  <p>
                    <strong>{n(Number(AMOUNT))} TZS</strong>
                    <small>
                      {frame.scene === "done" ? `Delivered to ${NAME.split(" ")[0]}` : "On its way to M-Pesa"}
                    </small>
                  </p>
                </div>

                <ol className="phone-steps">
                  {[
                    { label: "Invoice paid", time: "09:41:02" },
                    { label: "Sent to M-Pesa", time: "09:41:05" },
                    { label: "Delivered", time: "09:41:31" },
                  ].map((s, i) => {
                    const state = (frame.settled ?? 0) > i ? "done" : (frame.settled ?? 0) === i ? "now" : "next";
                    return (
                      <li key={s.label} data-state={state}>
                        <i aria-hidden="true">
                          <Glyph name="check" />
                        </i>
                        <span>{s.label}</span>
                        <small className="mono">{state === "done" ? s.time : state === "now" ? "now" : ""}</small>
                      </li>
                    );
                  })}
                </ol>

                <dl className="device-rows phone-receipt">
                  <div>
                    <dt>Reference</dt>
                    <dd>SPX-9F2K4D</dd>
                  </div>
                  <div>
                    <dt>Took</dt>
                    <dd>{frame.scene === "done" ? "29 seconds" : "..."}</dd>
                  </div>
                </dl>

                <span className="device-cta device-cta-quiet" data-ready={frame.scene === "done" || undefined}>
                  <Glyph name="download" />
                  Receipt
                </span>
              </div>
            ) : null}
          </div>

          <span className="device-home" aria-hidden="true" />
        </div>
      </div>

      {/* The wallet that paid, and the phone that got paid. */}
      <div className="float-chip float-chip-in" data-on={(frame.paid && !still) || undefined} aria-hidden="true">
        <div className="pay-card">
          <span className="pay-icon">
            <Glyph name="bolt" />
          </span>
          <span className="pay-text">
            <small>Lightning payment sent</small>
            <b>−{n(total)} sats</b>
          </span>
          <span className="pay-check">
            <Glyph name="check" />
          </span>
        </div>
      </div>
      <div className="float-sms" data-on={(frame.scene === "done" && !still) || undefined} aria-hidden="true">
        <div className="notif">
          <span className="notif-app">
            <PartnerMark name="mpesa" />
          </span>
          <div className="notif-body">
            <header>
              <b>M-PESA</b>
              <time>now</time>
            </header>
            <p>
              Umepokea TSh {n(Number(AMOUNT))}.00 kutoka SP NODEX. Salio lako jipya ni TSh {n(Number(AMOUNT) + 2400)}.00
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
