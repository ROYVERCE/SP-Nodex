import { currentWallet } from "@/features/auth/server/session";
import { listTransactions } from "@/features/transactions/server/queries";
import { enforceRateLimit, fail, ok } from "@/lib/security";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const wallet = await currentWallet();
    if (!wallet) return fail(401, "unauthenticated", "Sign in required.");
    const limited = await enforceRateLimit(req, "transactions:list", { walletId: wallet.id, walletLimit: 20, ipLimit: 80 });
    if (limited) return limited;

    const transactions = await listTransactions(wallet.id, 50);
    return ok({ transactions });
  } catch (error) {
    console.error("[transactions]", error);
    return fail(500, "transactions_failed", "Unable to load payment activity right now.");
  }
}
