import "server-only";
import { db } from "@/lib/database/client";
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
  return (data ?? []).map((row) => transactionResponse(row) as Transaction);
}
