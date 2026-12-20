import "server-only";
import { createHmac } from "node:crypto";

interface InvoiceRequest {
  walletId: string;
  key: string;
  phone: string; // already normalized to the provider's canonical form
  amountTzs: number;
  recipientName: string; // already trimmed and validated by the request schema
}

export interface InvoiceReservationStore<T> {
  reserve(walletId: string, key: string, fingerprint: string): Promise<boolean>;
  fingerprint(walletId: string, key: string): Promise<string | null>;
  payment(walletId: string, key: string): Promise<T | null>;
}

type Result<T> = { kind: "reserved" | "pending" | "conflict" } | { kind: "existing"; payment: T };

function requestFingerprint(request: InvoiceRequest): string {
  const secret = process.env.WALLET_PEPPER;
  if (!secret) throw new Error("WALLET_PEPPER missing");
  return createHmac("sha256", secret)
    .update(JSON.stringify([
      "spnodex:invoice-request:v1",
      request.walletId, request.key, request.phone, request.amountTzs, request.recipientName,
    ]))
    .digest("hex");
}

export async function reserveInvoice<T>(
  request: InvoiceRequest,
  store: InvoiceReservationStore<T>,
): Promise<Result<T>> {
  const { walletId, key } = request;
  const fingerprint = requestFingerprint(request);

  // Don't attach a fingerprint retroactively to an older invoice: its exact
  // recipient is unknown. If a new-implementation request just completed,
  // fall through and replay it only when its reservation matches.
  const existing = await store.payment(walletId, key);
  if (!existing && await store.reserve(walletId, key, fingerprint)) {
    return { kind: "reserved" };
  }

  if (await store.fingerprint(walletId, key) !== fingerprint) return { kind: "conflict" };
  const payment = existing ?? await store.payment(walletId, key);
  return payment ? { kind: "existing", payment } : { kind: "pending" };
}
