import { currentWallet } from "@/features/auth/server/session";
import { enforceRateLimit, fail, ok } from "@/lib/security";

export async function GET(req: Request) {
  try {
    const wallet = await currentWallet();
    if (!wallet) return fail(401, "unauthenticated", "Sign in required.");
    const limited = await enforceRateLimit(req, "wallet:me", { walletId: wallet.id, walletLimit: 30, ipLimit: 120 });
    if (limited) return limited;

    return ok({
      displayName: wallet.displayName,
      walletId: `BTC-••••••••••••${wallet.hint}`,
    });
  } catch (error) {
    console.error("[wallet/me]", error);
    return fail(500, "session_lookup_failed", "Unable to load your wallet right now.");
  }
}
