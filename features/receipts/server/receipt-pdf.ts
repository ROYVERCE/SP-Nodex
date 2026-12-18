import "server-only";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const clean = (s: unknown) => String(s ?? "").replace(/[^\x20-\x7E]/g, "?");
const when = (d?: string | null) =>
  d
    ? clean(
        new Date(d).toLocaleString("en-GB", {
          timeZone: "Africa/Dar_es_Salaam",
          dateStyle: "medium",
          timeStyle: "short",
        }),
      ) + " EAT"
    : "-";

export async function buildReceiptPdf(r: any): Promise<Uint8Array> {
  const ref = String(r.id).slice(0, 8).toUpperCase();
  const delivered = r.status === "delivered";
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const orange = rgb(0.969, 0.576, 0.102);
  const ink = rgb(0.08, 0.08, 0.08);
  const mute = rgb(0.4, 0.4, 0.4);
  const line = rgb(0.88, 0.88, 0.88);

  page.drawRectangle({ x: 0, y: 742, width: 595, height: 100, color: orange });
  page.drawText("SP Nodex", { x: 40, y: 790, size: 26, font: bold, color: ink });
  page.drawText("Payment receipt", { x: 40, y: 765, size: 12, font, color: ink });
  page.drawText("spnodex.xyz", {
    x: 595 - 40 - font.widthOfTextAtSize("spnodex.xyz", 11),
    y: 790,
    size: 11,
    font,
    color: ink,
  });

  page.drawText(
    delivered ? "M-PESA DELIVERED" : "BITCOIN RECEIVED - M-PESA PAYOUT PROCESSING",
    {
      x: 40,
      y: 700,
      size: 13,
      font: bold,
      color: delivered ? rgb(0.1, 0.5, 0.2) : rgb(0.75, 0.45, 0),
    },
  );
  page.drawText(`${Number(r.amount_tzs).toLocaleString("en-US")} TZS`, {
    x: 40,
    y: 660,
    size: 30,
    font: bold,
    color: ink,
  });
  page.drawText(
    `${Number(r.amount_sats).toLocaleString("en-US")} sats paid over the Lightning Network`,
    { x: 40, y: 640, size: 11, font, color: mute },
  );

  const rows: [string, string][] = [
    ["Reference", ref],
    ["Service", "Send BTC to M-Pesa"],
    ["Recipient name", clean(r.mpesa_recipient) || "Pending confirmation"],
    ["Recipient number", clean(r.phone_masked)],
    ["M-Pesa receipt no.", clean(r.mpesa_receipt) || "Pending"],
    ["Amount delivered", `${Number(r.amount_tzs).toLocaleString("en-US")} TZS`],
    [
      "Bitcoin paid",
      `${Number(r.amount_sats).toLocaleString("en-US")} sats (includes 2.2% service fee)`,
    ],
    ["Invoice created", when(r.created_at)],
    ["Bitcoin received", when(r.paid_at)],
    ["M-Pesa delivered", delivered ? when(r.delivered_at) : "Pending"],
    ["Status", delivered ? "Delivered" : "Processing"],
  ];
  let y = 590;
  for (const [k, v] of rows) {
    page.drawLine({
      start: { x: 40, y: y + 14 },
      end: { x: 555, y: y + 14 },
      thickness: 0.6,
      color: line,
    });
    page.drawText(k, { x: 40, y, size: 10.5, font, color: mute });
    page.drawText(v, { x: 220, y, size: 11, font: bold, color: ink });
    y -= 30;
  }
  page.drawText("Keep this receipt. Quote the reference above if you need support.", {
    x: 40,
    y: 90,
    size: 9.5,
    font,
    color: mute,
  });
  page.drawText(
    "SP Nodex does not hold customer Bitcoin. Payout partner: ChapSmart. Support: contact@spnodex.xyz",
    { x: 40, y: 74, size: 9.5, font, color: mute },
  );

  return pdf.save();
}
