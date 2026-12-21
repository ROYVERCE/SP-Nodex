import { currentWallet } from "@/features/auth/server/session";
import { db } from "@/lib/database/client";
import { refreshPayment } from "@/features/payments/server/refresh";
import { enforceRateLimit, fail, ok } from "@/lib/security";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const wallet = await currentWallet();
    if (!wallet) return fail(401, "unauthenticated", "Sign in required.");
    const limited = await enforceRateLimit(req, "payments:status", { walletId: wallet.id, walletLimit: 20, ipLimit: 80 });
    if (limited) return limited;

    const { id } = await params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return fail(400, "invalid_id", "Invalid payment id.");

    const { data, error } = await db()
      .from("payment_requests")
      .select("*")
      .eq("id", id)
      .eq("wallet_id", wallet.id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return fail(404, "not_found", "Payment not found.");

    const { row, providerUnavailable, providerReason } = await refreshPayment(data);
    if (providerUnavailable) {
      return fail(503, "provider_unavailable", providerReason ?? "Unable to verify payment status right now.");
    }
    return ok({
      status: row.status,
      amountTzs: Number(row.amount_tzs),
      supportRef: String(row.id).slice(0, 8).toUpperCase(),
      receipt: row.mpesa_receipt,
      needsSupport: row.status === "paid_processing" &&
        Date.now() - new Date(row.paid_at ?? row.created_at).getTime() > 15 * 60_000,
    });
  } catch (error) {
    console.error("[payments/status]", error);
    return fail(500, "status_failed", "Unable to check payment status right now.");
  }
}
