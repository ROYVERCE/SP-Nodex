export function formatTzs(amount: number): string {
  return `${Number(amount).toLocaleString("en-US")} TZS`;
}

export function formatSats(amount: number): string {
  return `${Number(amount).toLocaleString("en-US")} sats`;
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "Pending";
  return new Date(value).toLocaleString();
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
