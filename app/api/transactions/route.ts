import { currentWallet } from "@/lib/auth";
import { db } from "@/lib/database/client";
import { refreshPayment, TERMINAL } from "@/lib/payments/refresh";
import { fail, ok } from "@/lib/security";

export async function GET() {
  const w = await currentWallet();
  if (!w) return fail(401, "unauthenticated", "Sign in required.");
  const { data, error } = await db().from("payment_requests").select("*")
    .eq("wallet_id", w.id).order("created_at", { ascending: false }).limit(50);
  if (error || !data) return fail(500, "db_error", "Could not load history.");

  // Self-healing history: advance any unfinished payments (newest 5) so status is right even if the page was closed after paying.
  let rows: any[] = data;
  const open = rows.filter((r) => !TERMINAL.has(r.status)).slice(0, 5).map((r) => r.id);
  if (open.length) {
    const done = await Promise.all(rows.filter((r) => open.includes(r.id)).map((r) => refreshPayment(r).catch(() => ({ row: r }))));
    const byId = new Map(done.map((d) => [d.row.id, d.row]));
    rows = rows.map((r) => byId.get(r.id) ?? r);
  }

  return ok({ transactions: rows.map((r) => ({
    reference: String(r.id).slice(0, 8).toUpperCase(), id: r.id, service: "Send BTC to M-Pesa", status: r.status,
    recipient: r.phone_masked, recipientName: r.mpesa_recipient, amountTzs: r.amount_tzs, amountSats: Number(r.amount_sats),
    receipt: r.mpesa_receipt, createdAt: r.created_at, paidAt: r.paid_at, deliveredAt: r.delivered_at,
    receiptAvailable: r.status === "paid_processing" || r.status === "delivered",
  })) });
}
