import "server-only";
import { db } from "@/lib/database/client";
import { ProviderError, verifyInvoice } from "@/features/payments/server/chapsmart";
import { InvalidVerificationError, reconcilePayment, type PaymentSnapshot } from "./payment-reconciliation";

export { TERMINAL } from "./payment-reconciliation";

export interface Refreshed { row: any; providerUnavailable?: boolean; providerReason?: string }
const PROVIDER_FAILURE_RETRY_MS = 60_000;

/** Refreshes payment state for the status, receipt and transaction-history views. */
export async function refreshPayment(r: PaymentSnapshot): Promise<Refreshed> {
  const retryAt = r.provider_retry_at ? Date.parse(r.provider_retry_at) : 0;
  if (retryAt > Date.now()) {
    return {
      row: r,
      providerUnavailable: true,
      providerReason: "Provider verification is temporarily paused.",
    };
  }

  try {
    const row = await reconcilePayment(r, {
      now: Date.now,
      verify: verifyInvoice,
      async compareAndSet(expected, update) {
        const query = db().from("payment_requests")
          .update(update)
          .eq("id", expected.id)
          .eq("wallet_id", expected.wallet_id)
          .eq("status", expected.status);
        const filtered = expected.last_polled_at === null
          ? query.is("last_polled_at", null)
          : query.eq("last_polled_at", expected.last_polled_at);
        const { data, error } = await filtered.select("*").maybeSingle();
        if (error) throw error;
        return data;
      },
      async readLatest(expected) {
        const { data, error } = await db().from("payment_requests")
          .select("*")
          .eq("id", expected.id)
          .eq("wallet_id", expected.wallet_id)
          .single();
        if (error) throw error;
        return data;
      },
    });
    return { row };
  } catch (e) {
    if (e instanceof ProviderError || e instanceof InvalidVerificationError) {
      console.error("[refreshPayment]", r.id.slice(0, 8), e.message);
      const query = db().from("payment_requests")
        .update({ provider_retry_at: new Date(Date.now() + PROVIDER_FAILURE_RETRY_MS).toISOString() })
        .eq("id", r.id)
        .eq("wallet_id", r.wallet_id)
        .eq("status", r.status);
      const filtered = r.last_polled_at === null
        ? query.is("last_polled_at", null)
        : query.eq("last_polled_at", r.last_polled_at);
      const { error } = await filtered;
      if (error) throw error;
      return { row: r, providerUnavailable: true, providerReason: e.message };
    }
    throw e;
  }
}
