export function formatTzs(amount: number): string {
  return `${Number(amount).toLocaleString("en-US")} TZS`;
}

export function formatSats(amount: number): string {
  return `${Number(amount).toLocaleString("en-US")} sats`;
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "Pending";
  return new Date(value).toLocaleString("en-GB", {
    timeZone: "Africa/Dar_es_Salaam",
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
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** "ASHA MWAIPAYA" reads as "Asha Mwaipaya" in lists; receipts keep the original. */
export function formatName(name: string): string {
  return name.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_, lead: string, c: string) => lead + c.toUpperCase());
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

/** Keep a recipient's avatar consistent between shortcuts and recent activity. */
export function avatarTone(name: string): number {
  return Array.from(initialsOf(name)).reduce((tone, letter) => (tone + letter.charCodeAt(0)) % 4, 0);
}
