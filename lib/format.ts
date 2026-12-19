export function formatTzs(amount: number): string {
  return `${Number(amount).toLocaleString("en-US")} TZS`;
}

export function formatSats(amount: number): string {
  return `${Number(amount).toLocaleString("en-US")} sats`;
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "Pending";
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** 255745123219 becomes 0745 123 219, the way the number is read out loud here. */
export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  const local = digits.startsWith("255") ? `0${digits.slice(3)}` : digits;
  if (local.length !== 10) return value;
  return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
