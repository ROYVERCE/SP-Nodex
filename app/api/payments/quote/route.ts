import { currentWallet } from "@/features/auth/server/session";
import { getMetadata, estimateSats, ProviderError, PROVIDER_FEE_RATE } from "@/features/payments/server/chapsmart";
import { enforceRateLimit, fail, ok } from "@/lib/security";
import { isVodacomMpesa, normalizeTzPhone, quoteSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const wallet = await currentWallet();
    if (!wallet) return fail(401, "unauthenticated", "Sign in required.");
    const limited = await enforceRateLimit(req, "payments:quote", { walletId: wallet.id, walletLimit: 10, ipLimit: 30 });
    if (limited) return limited;

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return fail(400, "invalid_json", "Request body must be valid JSON.");
    }

    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return fail(400, "invalid_quote", "Enter a valid M-Pesa number, full registered name, and amount from 2,500 to 100,000 TZS.");
    }

    const phone = normalizeTzPhone(parsed.data.phone);
    if (!phone || !isVodacomMpesa(phone)) {
      return fail(400, "unsupported_number", "Only Vodacom M-Pesa numbers (0740 to 0769, 0790 to 0799) are supported.");
    }

    const metadata = await getMetadata(phone);
    const currency = metadata?.currency;
    if (!currency || currency.code.toUpperCase() !== "TZS" ||
      !Number.isFinite(currency.multiplier) || currency.multiplier <= 0 ||
      !Number.isFinite(currency.minSendable) || !Number.isFinite(currency.maxSendable) ||
      currency.minSendable > currency.maxSendable) {
      throw new ProviderError("Provider returned unsupported currency metadata", "unavailable");
    }
    if (parsed.data.amountTzs < currency.minSendable || parsed.data.amountTzs > currency.maxSendable) {
      return fail(
        400,
        "provider_amount_out_of_range",
        `This number can receive between ${currency.minSendable.toLocaleString()} and ${currency.maxSendable.toLocaleString()} TZS.`,
      );
    }

    return ok({
      recipient: phone,
      recipientName: parsed.data.recipientName,
      amountTzs: parsed.data.amountTzs,
      providerFeePercent: Number((PROVIDER_FEE_RATE * 100).toFixed(2)),
      estimatedSats: estimateSats(parsed.data.amountTzs, metadata.currency.multiplier),
      quoteExpiresAt: new Date(Date.now() + 60_000).toISOString(),
    });
  } catch (error) {
    if (error instanceof ProviderError) {
      console.error("[payments/quote]", error.kind, error.message);
      return fail(error.kind === "rejected" ? 422 : 503, "quote_unavailable", error.message);
    }
    console.error("[payments/quote]", error);
    return fail(500, "quote_failed", "Unable to get a quote right now. Please try again.");
  }
}
