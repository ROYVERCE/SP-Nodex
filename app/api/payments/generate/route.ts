import { currentWallet } from "@/lib/auth";
import {
  invoiceIdFromVerifyUrl,
  ProviderError,
  readInvoice,
  requestInvoice,
} from "@/lib/chapsmart";
import { db } from "@/lib/database/client";
import { paymentResponse } from "@/lib/payments/response";
import { allow, clientIp, fail, ok } from "@/lib/security";
import { isVodacomMpesa, normalizeTzPhone, quoteSchema, idempotencyKeySchema, maskPhone } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const wallet = await currentWallet();
    if (!wallet) return fail(401, "unauthenticated", "Sign in required.");
    if (!allow(clientIp(req), 5, 60_000)) {
      return fail(429, "rate_limited", "Too many invoice requests. Please try again shortly.");
    }

    const key = idempotencyKeySchema.safeParse(req.headers.get("Idempotency-Key") ?? "");
    if (!key.success) return fail(400, "invalid_idempotency_key", "A valid Idempotency-Key header is required.");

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
      return fail(400, "unsupported_number", "Only Vodacom M-Pesa numbers are supported.");
    }

    const { data: existing, error: existingError } = await db()
      .from("payment_requests")
      .select("*")
      .eq("wallet_id", wallet.id)
      .eq("idempotency_key", key.data)
      .maybeSingle();
    if (existingError) throw existingError;
    if (existing) {
      if (existing.amount_tzs !== parsed.data.amountTzs ||
        existing.phone_masked !== maskPhone(phone) ||
        existing.recipient_name !== parsed.data.recipientName) {
        return fail(409, "idempotency_conflict", "This invoice request key was already used for different details.");
      }
      return ok(paymentResponse(existing));
    }

    const providerInvoice = await requestInvoice(phone, parsed.data.amountTzs);
    const invoiceId = invoiceIdFromVerifyUrl(providerInvoice.verify);
    const invoice = readInvoice(providerInvoice.pr);
    if (invoice.expiresAt.getTime() <= Date.now()) {
      throw new ProviderError("Provider returned an expired invoice", "unavailable");
    }

    const { data, error } = await db()
      .from("payment_requests")
      .insert({
        wallet_id: wallet.id,
        idempotency_key: key.data,
        phone_masked: maskPhone(phone),
        recipient_name: parsed.data.recipientName,
        invoice: providerInvoice.pr,
        provider_invoice_id: invoiceId,
        amount_tzs: parsed.data.amountTzs,
        amount_sats: invoice.amountSats,
        expires_at: invoice.expiresAt.toISOString(),
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        const { data: duplicate, error: duplicateError } = await db()
          .from("payment_requests")
          .select("*")
          .eq("wallet_id", wallet.id)
          .eq("idempotency_key", key.data)
          .maybeSingle();
        if (duplicateError) throw duplicateError;
        if (duplicate) return ok(paymentResponse(duplicate));
      }
      throw error;
    }
    if (!data) throw new Error("Invoice creation returned no record");

    return ok(paymentResponse(data), 201);
  } catch (error) {
    if (error instanceof ProviderError) {
      console.error("[payments/generate]", error.kind, error.message);
      return fail(error.kind === "rejected" ? 422 : 503, "invoice_unavailable", error.message);
    }
    console.error("[payments/generate]", error);
    return fail(500, "invoice_failed", "Unable to create an invoice right now. Please try again.");
  }
}
