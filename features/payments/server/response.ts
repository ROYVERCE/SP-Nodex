import "server-only";
export function paymentResponse(row: any) {
  return {
    id: row.id,
    invoice: row.invoice,
    amountSats: Number(row.amount_sats),
    amountTzs: Number(row.amount_tzs),
    status: row.status,
    expiresAt: row.expires_at,
    supportRef: String(row.id).slice(0, 8).toUpperCase(),
  };
}

export function transactionResponse(row: any) {
  return {
    id: row.id,
    createdAt: row.created_at,
    amountTzs: Number(row.amount_tzs),
    amountSats: Number(row.amount_sats),
    status: row.status,
    reference: String(row.id).slice(0, 8).toUpperCase(),
    recipient: row.phone_masked,
    recipientName: row.mpesa_recipient,
    receipt: row.mpesa_receipt,
    paidAt: row.paid_at,
    deliveredAt: row.delivered_at,
    receiptAvailable: row.status === "paid_processing" || row.status === "delivered",
  };
}
