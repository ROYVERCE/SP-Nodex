import { hashWalletId, startSession } from "@/features/auth/server/session";
import { db } from "@/lib/database/client";
import { allow, clientIp, fail, ok } from "@/lib/security";
import { loginSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!allow(`wallet:login:${clientIp(req)}`, 10, 60_000)) {
    return fail(429, "rate_limited", "Too many login attempts. Please try again shortly.");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail(400, "invalid_json", "Request body must be valid JSON.");
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return fail(400, "invalid_wallet_id", "Enter a valid wallet ID.");

  try {
    const { data: wallet, error } = await db()
      .from("wallets")
      .select("id, display_name, status")
      .eq("wallet_hash", hashWalletId(parsed.data.walletId))
      .maybeSingle();

    if (error) throw error;
    if (!wallet || wallet.status !== "active") {
      return fail(401, "invalid_wallet_id", "Wallet ID not recognized.");
    }

    await startSession(wallet.id);
    return ok({ displayName: wallet.display_name });
  } catch (error) {
    console.error("[wallet/login]", error);
    return fail(500, "login_failed", "Unable to log in right now. Please try again.");
  }
}
