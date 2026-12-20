"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { StatusPill } from "@/components/ui/status-pill";
import { formatDateTime, formatPhone, formatSats, formatTzs } from "@/lib/format";
import type { Transaction } from "../types";

const DISMISS_FRACTION = 0.3;
const DISMISS_VELOCITY = 0.5;

export function ReceiptSheet({ transaction, onClose }: { transaction: Transaction | null; onClose: () => void }) {
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = modal.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [transaction?.id]);

  const panelRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; startY: number; startedAt: number; offset: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [settling, setSettling] = useState(false);

  const move = useCallback((offset: number) => {
    const panel = panelRef.current;
    if (panel) panel.style.transform = offset ? `translateY(${offset}px)` : "";
  }, []);

  function onPointerDown(event: React.PointerEvent<HTMLElement>) {
    if (drag.current || (event.target as Element).closest("button")) return;
    if (window.matchMedia("(min-width: 761px)").matches) return;
    drag.current = { id: event.pointerId, startY: event.clientY, startedAt: Date.now(), offset: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    setSettling(false);
    setDragging(true);
  }

  function onPointerMove(event: React.PointerEvent<HTMLElement>) {
    const state = drag.current;
    if (!state || event.pointerId !== state.id) return;
    const raw = event.clientY - state.startY;
    // Pulling up past the top meets resistance rather than a wall.
    state.offset = raw < 0 ? raw / 5 : raw;
    move(state.offset);
  }

  function onPointerUp(event: React.PointerEvent<HTMLElement>) {
    const state = drag.current;
    if (!state || event.pointerId !== state.id) return;
    drag.current = null;
    setDragging(false);

    const elapsed = Math.max(1, Date.now() - state.startedAt);
    const velocity = state.offset / elapsed;
    const height = panelRef.current?.offsetHeight ?? 1;

    if (state.offset > height * DISMISS_FRACTION || velocity > DISMISS_VELOCITY) {
      setSettling(true);
      move(height);
      window.setTimeout(onClose, 180);
      return;
    }

    setSettling(true);
    move(0);
    window.setTimeout(() => setSettling(false), 460);
  }

  if (!transaction) return null;

  const done = transaction.status === "delivered";
  const paid = done || transaction.status === "paid_processing";
  const steps = [
    { label: "Invoice created", time: transaction.createdAt, on: true },
    { label: "Bitcoin received", time: transaction.paidAt, on: paid },
    { label: "M-Pesa delivered", time: transaction.deliveredAt, on: done },
  ];
  const details: [string, string][] = [
    ["Reference", transaction.reference],
    [
      "Recipient",
      `${transaction.recipientName ? `${transaction.recipientName}, ` : ""}${formatPhone(transaction.recipient)}`,
    ],
    [paid ? "Bitcoin paid" : "Invoice amount", formatSats(transaction.amountSats)],
    [
      "M-Pesa receipt",
      transaction.receipt ||
        (done || transaction.status === "failed" || transaction.status === "expired" ? "Unavailable" : "Pending"),
    ],
  ];

  return (
    <dialog ref={modal} className="sheet" aria-label="Payment receipt" onCancel={onClose}>
      <div className="sheet-veil" onClick={onClose} />
      <div ref={panelRef} className="sheet-panel" data-dragging={dragging} data-settling={settling}>
        <div
          className="sheet-grip"
          aria-hidden="true"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />

        <div
          className="sheet-head"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <h2>Payment receipt</h2>
          <button type="button" className="icon-btn" aria-label="Close receipt" onClick={onClose} autoFocus>
            <Icon name="x" />
          </button>
        </div>

        <div className="sheet-summary">
          <strong>{formatTzs(transaction.amountTzs)}</strong>
          <StatusPill status={transaction.status} />
        </div>

        <ol className="timeline">
          {steps.map((step) => (
            <li key={step.label} className={step.on ? "on" : undefined}>
              <span className="timeline-dot" aria-hidden="true" />
              <div>
                <strong>{step.label}</strong>
                <small>{step.on ? formatDateTime(step.time) : "Waiting"}</small>
              </div>
            </li>
          ))}
        </ol>

        <dl className="sheet-kv">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <div className="sheet-action">
          {transaction.receiptAvailable ? (
            <a className="btn btn-primary btn-block" href={`/api/receipts/${transaction.id}`} download>
              <Icon name="download" />
              Download receipt (PDF)
            </a>
          ) : (
            <p className="hint">
              {transaction.status === "pending_payment"
                ? "A receipt is available as soon as your Bitcoin payment is received."
                : "No receipt for this payment."}
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}
