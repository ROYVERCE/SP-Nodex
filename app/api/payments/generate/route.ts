import { currentWallet } from "@/features/auth/server/session";
import {
  invoiceIdFromVerifyUrl,
  ProviderError,
  readInvoice,
  requestInvoice,
} from "@/features/payments/server/chapsmart";
import { db } from "@/lib/database/client";
import { paymentResponse } from "@/features/payments/server/response";
import { enforceRateLimit, fail, ok } from "@/lib/security";
import { reserveInvoice } from "@/features/payments/server/invoice-reservation";
import { isVodacomMpesa, normalizeTzPhone, quoteSchema, idempotencyKeySchema, maskPhone } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const wallet = await currentWallet();
    if (!wallet) return fail(401, "unauthenticated", "Sign in required.");
    const limited = await enforceRateLimit(req, "payments:generate", {
      walletId: wallet.id, walletLimit: 5, ipLimit: 20,
    });
    if (limited) return limited;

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

    const supabase = db();
    const reservation = await reserveInvoice({
      walletId: wallet.id, key: key.data, phone,
      amountTzs: parsed.data.amountTzs, recipientName: parsed.data.recipientName,
    }, {
      async reserve(walletId, idempotencyKey, fingerprint) {
        const { error } = await supabase.from("invoice_request_reservations").insert({
          wallet_id: walletId, idempotency_key: idempotencyKey, request_fingerprint: fingerprint,
        });
        if (error?.code === "23505") return false;
        if (error) throw error;
        return true;
      },
      async fingerprint(walletId, idempotencyKey) {
        const { data, error } = await supabase.from("invoice_request_reservations")
          .select("request_fingerprint")
          .eq("wallet_id", walletId).eq("idempotency_key", idempotencyKey).maybeSingle();
        if (error) throw error;
        return data?.request_fingerprint ?? null;
      },
      async payment(walletId, idempotencyKey) {
        const { data, error } = await supabase.from("payment_requests").select("*")
          .eq("wallet_id", walletId).eq("idempotency_key", idempotencyKey).maybeSingle();
        if (error) throw error;
        return data;
      },
    });
    if (reservation.kind === "conflict") {
      return fail(409, "idempotency_conflict", "This invoice request key cannot be reused. Edit to get a fresh quote.");
    }
    if (reservation.kind === "existing") return ok(paymentResponse(reservation.payment));
    if (reservation.kind === "pending") {
      // Never start another provider call for the same key after an ambiguous
      // response or database failure. The first call may already have succeeded.
      return fail(409, "invoice_pending", "No invoice is available for this request yet. Wait a moment and retry. If the original attempt failed, edit to get a fresh quote.");
    }

    const providerInvoice = await requestInvoice(phone, parsed.data.amountTzs);
    const invoiceId = invoiceIdFromVerifyUrl(providerInvoice.verify);
    const invoice = readInvoice(providerInvoice.pr);
    if (!Number.isFinite(invoice.expiresAt.getTime()) || invoice.expiresAt.getTime() <= Date.now()) {
      throw new ProviderError("Provider returned an expired invoice", "unavailable");
    }

    const { data, error } = await db()
      .from("payment_requests")
      .insert({
        wallet_id: wallet.id,
        idempotency_key: key.data,
        phone_masked: maskPhone(phone),
        invoice: providerInvoice.pr,
        provider_invoice_id: invoiceId,
        amount_tzs: parsed.data.amountTzs,
        amount_sats: invoice.amountSats,
        expires_at: invoice.expiresAt.toISOString(),
      })
      .select("*")
      .single();

    if (error) throw error;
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
