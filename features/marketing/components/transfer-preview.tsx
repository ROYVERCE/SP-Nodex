"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { PartnerMark } from "@/components/ui/partner-mark";
import { formatTzs, formatSats } from "@/lib/format";
import { exampleSats } from "../example";
import styles from "./transfer-preview.module.css";

const amount = 10000;
const sats = formatSats(exampleSats(amount));
const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "000", "0", "delete"];

const frames = [
  { scene: "enter", value: 0, ms: 650 },
  { scene: "enter", value: 1, key: "1", ms: 300 },
  { scene: "enter", value: 10, key: "0", ms: 340 },
  { scene: "enter", value: amount, key: "000", ms: 220 },
  { scene: "enter", value: amount, ms: 1550 },
  { scene: "review", ms: 2050 },
  { scene: "invoice", ms: 1900 },
  { scene: "paid", ms: 1550 },
  { scene: "delivered", ms: 3900 },
] as const;
type Frame = (typeof frames)[number];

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

function Recipient() {
  return (
    <div className={styles.recipient}>
      <b>AM</b>
      <div>
        Asha Mwaipaya<small>0745 123 219</small>
      </div>
      <PartnerMark name="mpesa" />
    </div>
  );
}

function PaymentScreen({ frame }: { frame: Frame }) {
  switch (frame.scene) {
    case "enter":
      return (
        <>
          <Recipient />
          <div className={styles.figure}>
            <small>Recipient gets</small>
            <strong key={frame.value}>
              {frame.value.toLocaleString("en-US")} <em>TZS</em>
            </strong>
          </div>
          <div className={styles.keypad}>
            {keys.map((key) => (
              <span key={key} data-hit={"key" in frame && key === frame.key}>
                {key === "delete" ? <Icon name="backspace" /> : key}
              </span>
            ))}
          </div>
          <div className={styles.action}>
            Get quote <Icon name="arrow" />
          </div>
        </>
      );
    case "review":
      return (
        <>
          <Recipient />
          <div className={styles.figure}>
            <small>Recipient gets</small>
            <strong>
              {amount.toLocaleString("en-US")} <em>TZS</em>
            </strong>
          </div>
          <dl>
            <div>
              <dt>Payout fee</dt>
              <dd>2.2%</dd>
            </div>
            <div>
              <dt>SP Nodex fee</dt>
              <dd>0%</dd>
            </div>
            <div>
              <dt>You pay</dt>
              <dd>≈ {sats}</dd>
            </div>
          </dl>
          <small>Example rate including payout fee</small>
          <div className={styles.action}>
            Create invoice <Icon name="arrow" />
          </div>
        </>
      );
    case "invoice":
      return (
        <>
          <div className={styles.figure}>
            <small>Pay with Lightning</small>
            <strong>{sats}</strong>
          </div>
          <div className={styles.invoice}>
            <Icon name="qr" />
            <b>
              <Icon name="bolt" />
            </b>
          </div>
          <small>Waiting for payment</small>
          <div className={styles.action}>
            Open in wallet <Icon name="send" />
          </div>
        </>
      );
    case "paid":
    case "delivered": {
      const done = frame.scene === "delivered";
      return (
        <>
          <div className={styles.outcome}>
            <Icon name={done ? "check" : "bolt"} />
            <strong>{done ? "Payment delivered" : "Bitcoin received"}</strong>
            <small>{done ? "Asha received the payment" : "Sending to Vodacom M-Pesa…"}</small>
          </div>
          <dl>
            <div>
              <dt>Recipient</dt>
              <dd>Asha Mwaipaya</dd>
            </div>
            <div>
              <dt>Paid</dt>
              <dd>{sats}</dd>
            </div>
            <div>
              <dt>Payout</dt>
              <dd>{formatTzs(amount)}</dd>
            </div>
          </dl>
          <div className={styles.action}>
            <Icon name={done ? "receipt" : "clock"} />
            {done ? "View receipt" : "Processing"}
          </div>
        </>
      );
    }
  }
}

export function TransferPreview() {
  const stage = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const frame = frames[index];

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function reset() {
      setPlaying(!motion.matches);
      setIndex(motion.matches ? 4 : 0);
    }
    reset();
    motion.addEventListener("change", reset);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(stage.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", reset);
    };
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const timer = setTimeout(() => setIndex((current) => (current + 1) % frames.length), frame.ms);
    return () => clearTimeout(timer);
  }, [index, frame.ms, playing, visible]);

  return (
    <section ref={stage} className={styles.stage} aria-label="Sample Lightning payment">
      <p className="sr-only">
        A sample transfer of {sats} delivers {formatTzs(amount)} to Asha’s M-Pesa account.
      </p>
      <div className={styles.phone} data-scene={frame.scene}>
        <StatusBar />
        <div className={styles.header}>
          <span>
            <Logo />
            SP Nodex
          </span>
          <button
            type="button"
            aria-label={playing ? "Pause payment demo" : "Play payment demo"}
            onClick={() => setPlaying(!playing)}
          >
            Demo <Icon name={playing ? "pause" : "play"} />
          </button>
        </div>
        <div aria-hidden="true" className={styles.screen} key={frame.scene}>
          <PaymentScreen frame={frame} />
        </div>
        {frame.scene === "delivered" && (
          <div className={styles.notification} aria-hidden="true">
            <PartnerMark name="mpesa" />
            <div>
              <strong>
                M-Pesa <span>now</span>
              </strong>
              Umepokea TSh 10,000.00 kutoka SP Nodex.
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
