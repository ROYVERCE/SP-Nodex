import { currentWallet } from "@/features/auth/server/session";
import { db } from "@/lib/database/client";
import { refreshPayment, TERMINAL } from "@/features/payments/server/refresh";
import { transactionResponse } from "@/features/payments/server/response";
import { fail, ok } from "@/lib/security";

export const runtime = "nodejs";

export async function GET() {
  try {
    const wallet = await currentWallet();
    if (!wallet) return fail(401, "unauthenticated", "Sign in required.");

    const { data, error } = await db()
      .from("payment_requests")
      .select("*")
      .eq("wallet_id", wallet.id)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw error;

    const transactions = [];
    let refreshed = 0;
    for (const payment of data ?? []) {
      let row = payment;
      if (!TERMINAL.has(payment.status) && refreshed < 5) {
        row = (await refreshPayment(payment)).row;
        refreshed += 1;
      }
      transactions.push(transactionResponse(row));
    }
    return ok({ transactions });
  } catch (error) {
    console.error("[transactions]", error);
    return fail(500, "transactions_failed", "Unable to load payment activity right now.");
  }
}
