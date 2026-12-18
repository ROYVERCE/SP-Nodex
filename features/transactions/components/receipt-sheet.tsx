"use client";

import { Icon } from "@/components/ui/icon";
import { StatusPill } from "@/components/ui/status-pill";
import { formatDateTime, formatSats, formatTzs } from "@/lib/format";
import type { Transaction } from "../types";

export function ReceiptSheet({
  transaction,
  onClose,
}: {
  transaction: Transaction | null;
  onClose: () => void;
}) {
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
      `${transaction.recipientName ? `${transaction.recipientName} · ` : ""}${transaction.recipient}`,
    ],
    ["Bitcoin paid", formatSats(transaction.amountSats)],
    ["M-Pesa receipt", transaction.receipt || "Pending"],
  ];

  return (
    <div className="sheet open" role="presentation">
      <div className="sheet-veil" onClick={onClose} />
      <div
        className="sheet-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Payment receipt"
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
      >
        <div className="sheet-head">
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
    </div>
  );
}
