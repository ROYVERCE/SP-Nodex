import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { currentWallet } from "@/lib/auth";
import { db } from "@/lib/database/client";
import { refreshPayment } from "@/lib/payments/refresh";
import { fail } from "@/lib/security";

export const runtime = "nodejs";
const clean = (s: unknown) => String(s ?? "").replace(/[^\x20-\x7E]/g, "?");
const when = (d?: string | null) => d ? clean(new Date(d).toLocaleString("en-GB", { timeZone: "Africa/Dar_es_Salaam", dateStyle: "medium", timeStyle: "short" })) + " EAT" : "-";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const w = await currentWallet();
  if (!w) return fail(401, "unauthenticated", "Sign in required.");
  if (!/^[0-9a-f-]{36}$/.test(id)) return fail(400, "invalid_id", "Invalid payment id.");
  const { data } = await db().from("payment_requests").select("*").eq("id", id).eq("wallet_id", w.id).maybeSingle();
  if (!data) return fail(404, "not_found", "Payment not found.");

  const { row: r } = await refreshPayment(data);
  if (r.status !== "paid_processing" && r.status !== "delivered") return fail(409, "no_receipt", "A receipt is available once the Bitcoin payment is received.");

  const ref = String(r.id).slice(0, 8).toUpperCase();
  const delivered = r.status === "delivered";
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const orange = rgb(0.969, 0.576, 0.102), ink = rgb(0.08, 0.08, 0.08), mute = rgb(0.4, 0.4, 0.4), line = rgb(0.88, 0.88, 0.88);

  page.drawRectangle({ x: 0, y: 742, width: 595, height: 100, color: orange });
  page.drawText("SP Nodex", { x: 40, y: 790, size: 26, font: bold, color: ink });
  page.drawText("Payment receipt", { x: 40, y: 765, size: 12, font, color: ink });
  page.drawText("spnodex.xyz", { x: 595 - 40 - font.widthOfTextAtSize("spnodex.xyz", 11), y: 790, size: 11, font, color: ink });

  page.drawText(delivered ? "M-PESA DELIVERED" : "BITCOIN RECEIVED - M-PESA PAYOUT PROCESSING", { x: 40, y: 700, size: 13, font: bold, color: delivered ? rgb(0.1, 0.5, 0.2) : rgb(0.75, 0.45, 0.0) });
  page.drawText(`${Number(r.amount_tzs).toLocaleString("en-US")} TZS`, { x: 40, y: 660, size: 30, font: bold, color: ink });
  page.drawText(`${Number(r.amount_sats).toLocaleString("en-US")} sats paid over the Lightning Network`, { x: 40, y: 640, size: 11, font, color: mute });

  const rows: [string, string][] = [
    ["Reference", ref],
    ["Service", "Send BTC to M-Pesa"],
    ["Recipient name", clean(r.mpesa_recipient || r.recipient_name) || "Pending confirmation"],
    ["Recipient number", clean(r.phone_masked)],
    ["M-Pesa receipt no.", clean(r.mpesa_receipt) || "Pending"],
    ["Amount delivered", `${Number(r.amount_tzs).toLocaleString("en-US")} TZS`],
    ["Bitcoin paid", `${Number(r.amount_sats).toLocaleString("en-US")} sats (includes 2.2% service fee)`],
    ["Invoice created", when(r.created_at)],
    ["Bitcoin received", when(r.paid_at)],
    ["M-Pesa delivered", delivered ? when(r.delivered_at) : "Pending"],
    ["Status", delivered ? "Delivered" : "Processing"],
  ];
  let y = 590;
  for (const [k, v] of rows) {
    page.drawLine({ start: { x: 40, y: y + 14 }, end: { x: 555, y: y + 14 }, thickness: 0.6, color: line });
    page.drawText(k, { x: 40, y, size: 10.5, font, color: mute });
    page.drawText(v, { x: 220, y, size: 11, font: bold, color: ink });
    y -= 30;
  }
  page.drawText("Keep this receipt. Quote the reference above if you need support.", { x: 40, y: 90, size: 9.5, font, color: mute });
  page.drawText("SP Nodex does not hold customer Bitcoin. Payout partner: ChapSmart. Support: contact@spnodex.xyz", { x: 40, y: 74, size: 9.5, font, color: mute });

  const bytes = await pdf.save();
  return new Response(Buffer.from(bytes), { headers: {
    "Content-Type": "application/pdf", "Cache-Control": "no-store",
    "Content-Disposition": `attachment; filename="sp-nodex-receipt-${ref}.pdf"`,
  } });
}
