/** Accepts 0741234567, +255741234567, 255 741 234 567 -> 255741234567, or null. */
export function normalizeTzPhone(input: string): string | null {
  const s = input.replace(/[\s\-().]/g, "").replace(/^\+/, "");
  if (/^0\d{9}$/.test(s)) return "255" + s.slice(1);
  if (/^255\d{9}$/.test(s)) return s;
  return null;
}

/** ChapSmart only accepts Vodacom M-Pesa: 0740-0769 and 0790-0799. */
export function isVodacomMpesa(phone255: string): boolean {
  return /^255(74|75|76|79)\d{7}$/.test(phone255);
}

export const MIN_TZS = 2500;
export const MAX_TZS = 100000;

/** Documented fee, added on top so the recipient gets the exact TZS. The invoice itself is authoritative. */
export const PROVIDER_FEE_RATE = 0.022;
export function estimateSats(amountTzs: number, multiplierMsatPerTzs: number): number {
  return Math.ceil((amountTzs * multiplierMsatPerTzs * (1 + PROVIDER_FEE_RATE)) / 1000);
}

/** Accept whole shillings, optionally grouped in thousands. Never truncate an amount. */
export function parseTzs(input: string): number | null {
  const value = input.trim();
  if (!/^(?:\d+|\d{1,3}[, ]\d{3})$/.test(value)) return null;
  const amount = Number(value.replace(/[, ]/, ""));
  return amount >= MIN_TZS && amount <= MAX_TZS ? amount : null;
}
