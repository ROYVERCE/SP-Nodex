import { NextResponse } from "next/server";
import { db } from "@/lib/database/client";
import { refreshPayment } from "@/features/payments/server/refresh";
import { currentWallet } from "@/features/auth/server/session";
import { buildReceiptPdf } from "@/features/receipts/server/receipt-pdf";
import { enforceRateLimit, fail } from "@/lib/security";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const w = await currentWallet();
    if (!w) return fail(401, "unauthenticated", "Sign in required.");
    const limited = await enforceRateLimit(req, "receipts:read", { walletId: w.id, walletLimit: 10, ipLimit: 40 });
    if (limited) return limited;
    if (!/^[0-9a-f-]{36}$/.test(id)) return fail(400, "invalid_id", "Invalid payment id.");
    const { data, error } = await db()
      .from("payment_requests")
      .select("*")
      .eq("id", id)
      .eq("wallet_id", w.id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return fail(404, "not_found", "Payment not found.");

    const { row: r } = await refreshPayment(data);
    if (r.status !== "paid_processing" && r.status !== "delivered") {
      return fail(409, "no_receipt", "A receipt is available once the Bitcoin payment is received.");
    }

    const ref = String(r.id).slice(0, 8).toUpperCase();
    const bytes = await buildReceiptPdf(r);
    return new Response(Buffer.from(bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Cache-Control": "no-store",
        "Content-Disposition": `attachment; filename="sp-nodex-receipt-${ref}.pdf"`,
      },
    });
  } catch (error) {
    console.error("[receipts/read]", error);
    return fail(500, "receipt_failed", "Unable to prepare the receipt right now.");
  }
}
