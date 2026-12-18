import { currentWallet } from "@/features/auth/server/session";
import { fail, ok } from "@/lib/security";

export async function GET() {
  try {
    const wallet = await currentWallet();
    if (!wallet) return fail(401, "unauthenticated", "Sign in required.");

    return ok({
      displayName: wallet.displayName,
      walletId: `BTC-••••••••••••${wallet.hint}`,
    });
  } catch (error) {
    console.error("[wallet/me]", error);
    return fail(500, "session_lookup_failed", "Unable to load your wallet right now.");
  }
}
