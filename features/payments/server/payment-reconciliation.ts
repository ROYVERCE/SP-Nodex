import type { PaymentStatus } from "../types";
import { TERMINAL } from "../status";
export type { PaymentStatus } from "../types";
export { TERMINAL };

export interface PaymentSnapshot {
  id: string;
  wallet_id: string;
  provider_invoice_id: string;
  status: PaymentStatus;
  amount_tzs: number;
  expires_at: string;
  paid_at: string | null;
  last_polled_at: string | null;
  provider_retry_at?: string | null;
}

type PaymentUpdate = Partial<Pick<PaymentSnapshot, "status" | "paid_at" | "last_polled_at" | "provider_retry_at">> & {
  mpesa_receipt?: string | null;
  mpesa_recipient?: string | null;
  delivered_at?: string;
};

interface PaymentStore<Row extends PaymentSnapshot> {
  verify(invoiceId: string): Promise<unknown>;
  compareAndSet(expected: Row, update: PaymentUpdate): Promise<Row | null>;
  readLatest(expected: Row): Promise<Row>;
  now(): number;
}

const POLL_MIN_MS = 4_000;

export class InvalidVerificationError extends Error {
  constructor() {
    super("Provider returned invalid settlement information");
  }
}

function settlement(value: unknown, expectedAmount: number) {
  if (typeof value !== "object" || value === null) throw new InvalidVerificationError();
  const v = value as Record<string, unknown>;
  if (v.status !== "OK" || typeof v.settled !== "boolean") throw new InvalidVerificationError();

  if (v.mpesa == null) return { settled: v.settled };
  if (typeof v.mpesa !== "object") throw new InvalidVerificationError();
  const payout = v.mpesa as Record<string, unknown>;
  if (payout.delivered === false) return { settled: v.settled };
  if (payout.delivered !== true || !v.settled) throw new InvalidVerificationError();
  const { amount, receipt, recipient, completedAt } = payout;
  if (
    (amount != null && amount !== Number(expectedAmount)) ||
    (receipt != null && typeof receipt !== "string") ||
    (recipient != null && typeof recipient !== "string") ||
    (completedAt != null && (typeof completedAt !== "string" || !Number.isFinite(Date.parse(completedAt))))
  ) {
    throw new InvalidVerificationError();
  }
  return { settled: true, delivery: { receipt, recipient, completedAt } } as const;
}

/**
 * Settlement evidence can advance a payment, but an unpaid observation can never
 * reverse a paid state. On a write conflict, apply the same evidence to the latest
 * row; do not re-query the provider. An in-flight settlement can supersede expiry.
 */
export async function reconcilePayment<Row extends PaymentSnapshot>(row: Row, store: PaymentStore<Row>): Promise<Row> {
  if (TERMINAL.has(row.status)) return row;
  const startedAt = store.now();
  if (row.provider_retry_at && Date.parse(row.provider_retry_at) > startedAt) return row;
  if (row.last_polled_at && startedAt - Date.parse(row.last_polled_at) < POLL_MIN_MS) return row;

  const result = settlement(await store.verify(row.provider_invoice_id), row.amount_tzs);
  const observedAt = store.now();
  let current = row;

  for (let attempt = 0; attempt < 3; attempt++) {
    if (current.status === "delivered" || current.status === "failed") return current;
    if (current.status === "expired" && !result.settled) return current;
    const lastPoll = current.last_polled_at ? Date.parse(current.last_polled_at) : 0;
    const update: PaymentUpdate = {
      last_polled_at: new Date(Math.max(lastPoll, observedAt)).toISOString(),
      provider_retry_at: null,
    };
    const now = new Date(observedAt).toISOString();

    if (result.delivery) {
      update.status = "delivered";
      update.paid_at = current.paid_at ?? now;
      update.mpesa_receipt = result.delivery.receipt ?? null;
      update.mpesa_recipient = result.delivery.recipient ?? null;
      update.delivered_at = result.delivery.completedAt ?? now;
    } else if (result.settled && current.status !== "paid_processing") {
      update.status = "paid_processing";
      update.paid_at = current.paid_at ?? now;
    } else if (!result.settled && current.status === "pending_payment" && startedAt >= Date.parse(current.expires_at)) {
      // A check begun before expiry cannot establish that the invoice went unpaid.
      update.status = "expired";
    }

    if (!update.status && lastPoll >= observedAt) return current;
    const saved = await store.compareAndSet(current, update);
    if (saved) return saved;
    current = await store.readLatest(current);
  }

  return current;
}
