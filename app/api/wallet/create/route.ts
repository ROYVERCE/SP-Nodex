import { NextResponse } from "next/server";
import { generateWalletId, hashWalletId, startSession } from "@/features/auth/server/session";
import { db } from "@/lib/database/client";
import { allow, clientIp, fail } from "@/lib/security";
import { createWalletSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!allow(`wallet:create:${clientIp(req)}`, 5, 60_000)) {
    return fail(429, "rate_limited", "Too many wallet creation attempts. Please try again shortly.");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail(400, "invalid_json", "Request body must be valid JSON.");
  }

  const parsed = createWalletSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "invalid_display_name", "Enter a display name between 2 and 30 characters.");
  }

  try {
    const walletId = generateWalletId();
    const { data, error } = await db()
      .from("wallets")
      .insert({
        wallet_hash: hashWalletId(walletId),
        id_hint: walletId.slice(-4),
        display_name: parsed.data.displayName,
      })
      .select("id")
      .single();

    if (error) throw error;
    if (!data) throw new Error("Wallet creation returned no record");

    await startSession(data.id);
    return NextResponse.json(
      { walletId, displayName: parsed.data.displayName },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[wallet/create]", error);
    return fail(500, "wallet_creation_failed", "Wallet creation is temporarily unavailable. Please try again.");
  }
}
