import { currentWallet } from "@/lib/auth";
import { db } from "@/lib/database/client";
import { refreshPayment } from "@/lib/payments/refresh";
import { fail, ok } from "@/lib/security";

const STALE_PROCESSING_MS = 10 * 60_000;

const view = (r: any, extra: object = {}) => ({
  id: r.id, status: r.status, amountSats: Number(r.amount_sats), amountTzs: r.amount_tzs, recipient: r.phone_masked,
  expiresAt: r.expires_at, receipt: r.mpesa_receipt, recipientName: r.mpesa_recipient, deliveredAt: r.delivered_at,
  paidAt: r.paid_at, supportRef: String(r.id).slice(0, 8).toUpperCase(), ...extra,
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const w = await currentWallet();
  if (!w) return fail(401, "unauthenticated", "Sign in required.");
  if (!/^[0-9a-f-]{36}$/.test(id)) return fail(400, "invalid_id", "Invalid payment id.");

  // Scoped to the wallet: other customers' payments are indistinguishable from nonexistent.
  const { data } = await db().from("payment_requests").select("*").eq("id", id).eq("wallet_id", w.id).maybeSingle();
  if (!data) return fail(404, "not_found", "Payment not found.");

  const { row, providerUnavailable, providerReason } = await refreshPayment(data);
  const stale = row.status === "paid_processing" && row.paid_at && Date.now() - new Date(row.paid_at).getTime() > STALE_PROCESSING_MS;
  return ok(view(row, { ...(stale ? { needsSupport: true } : {}), ...(providerUnavailable ? { providerUnavailable: true, providerReason } : {}) }));
}
