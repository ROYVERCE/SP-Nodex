import type { Transaction } from "@/features/transactions/types";

const DAYS = 14;

/** Delivered Shillings per day for the last two weeks, oldest first. */
export function dailyTotals(transactions: Transaction[], now: Date) {
  const day = 24 * 60 * 60 * 1000;
  // Tanzania observes UTC+3 year round. Bucket independently of the viewing device.
  const offset = 3 * 60 * 60 * 1000;
  const today = Math.floor((now.getTime() + offset) / day) * day - offset;
  const buckets = Array.from({ length: DAYS }, (_, i) => ({
    start: today - (DAYS - 1 - i) * day,
    total: 0,
  }));
  for (const item of transactions) {
    if (item.status !== "delivered") continue;
    const at = new Date(item.deliveredAt ?? item.createdAt).getTime();
    const bucket = buckets.find((b) => at >= b.start && at < b.start + day);
    if (bucket) bucket.total += item.amountTzs;
  }
  return buckets;
}

/** People paid recently, newest first, one entry each. */
export function recentPeople(transactions: Transaction[]) {
  const seen = new Map<string, { id: string; phone: string; name: string }>();
  for (const item of transactions) {
    if (item.status !== "delivered" || !item.recipientName) continue;
    const key = JSON.stringify([item.recipient, item.recipientName]);
    if (seen.has(key)) continue;
    seen.set(key, { id: item.id, phone: item.recipient, name: item.recipientName });
    if (seen.size === 4) break;
  }
  return [...seen.values()];
}
