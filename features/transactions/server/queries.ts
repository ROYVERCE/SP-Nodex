import "server-only";
import { db } from "@/lib/database/client";
import { refreshPayment, TERMINAL } from "@/features/payments/server/refresh";
import { transactionResponse } from "@/features/payments/server/response";
import type { Transaction } from "../types";

export async function listTransactions(walletId: string, limit = 50): Promise<Transaction[]> {
  const { data, error } = await db()
    .from("payment_requests")
    .select("*")
    .eq("wallet_id", walletId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;

  const transactions: Transaction[] = [];
  let refreshed = 0;
  for (const payment of data ?? []) {
    let row = payment;
    if (!TERMINAL.has(payment.status) && refreshed < 5) {
      row = (await refreshPayment(payment)).row;
      refreshed += 1;
    }
    transactions.push(transactionResponse(row) as Transaction);
  }
  return transactions;
}
