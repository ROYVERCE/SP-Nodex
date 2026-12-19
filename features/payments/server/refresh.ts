import "server-only";
import { db } from "@/lib/database/client";
import { ProviderError, verifyInvoice } from "@/features/payments/server/chapsmart";

export const TERMINAL = new Set(["delivered", "expired", "failed"]);
const POLL_MIN_MS = 4_000;               // provider allows 30 req/min per IP
const EXPIRE_LOCALLY_AFTER_MS = 30 * 60_000;

export interface Refreshed { row: any; providerUnavailable?: boolean; providerReason?: string }

/**
 * Single source of truth for moving a payment forward:
 * pending_payment -> paid_processing -> delivered | expired.
 * Used by the status endpoint AND the history endpoint, so a payment
 * completes even if the customer closed the page after paying.
 */
export async function refreshPayment(r: any): Promise<Refreshed> {
  if (TERMINAL.has(r.status)) return { row: r };
  const nowMs = Date.now();

  // Long-expired and never paid: Lightning invoices cannot be paid after expiry, close it without calling the provider.
  if (r.status === "pending_payment" && nowMs - new Date(r.expires_at).getTime() > EXPIRE_LOCALLY_AFTER_MS) {
    const u = await db().from("payment_requests").update({ status: "expired" } as any).eq("id", r.id).select("*").single();
    return { row: u.data ?? r };
  }
  if (r.last_polled_at && nowMs - new Date(r.last_polled_at).getTime() < POLL_MIN_MS) return { row: r };

  try {
    const v = await verifyInvoice(r.provider_invoice_id);
    const now = new Date().toISOString();
    let patch: Record<string, unknown> = { last_polled_at: now };
    if (v.settled && v.mpesa?.delivered) {
      patch = { ...patch, status: "delivered", paid_at: r.paid_at ?? now, mpesa_receipt: v.mpesa.receipt ?? null, mpesa_recipient: v.mpesa.recipient ?? null, delivered_at: v.mpesa.completedAt ?? now };
    } else if (v.settled) {
      patch = { ...patch, status: "paid_processing", paid_at: r.paid_at ?? now };
    } else if (new Date(r.expires_at) < new Date()) {
      patch = { ...patch, status: "expired" };
    }
    const upd = await db().from("payment_requests").update(patch as any).eq("id", r.id).select("*").single();
    return { row: upd.data ?? r };
  } catch (e) {
    if (e instanceof ProviderError) {
      // Visible in Vercel > Logs. This is where a "stuck pending" payment explains itself.
      console.error("[refreshPayment]", String(r.id).slice(0, 8), e.kind, e.message);
      return { row: r, providerUnavailable: true, providerReason: e.message }; // never mark a paid payment failed on a provider hiccup
    }
    throw e;
  }
}
