import "server-only";
import { decode } from "light-bolt11-decoder";
import { consumeRateLimits } from "@/lib/security";

// Source of truth: https://github.com/bmosha00/chapsmart-lnurl (LNURL-pay + LUD-21 verify).
const BASE = (process.env.CHAPSMART_BASE_URL ?? "https://chapsmart.com/.well-known/lnurlp").replace(/\/$/, "");
/** Documented fee, added on top so the recipient gets the exact TZS. The invoice itself is authoritative. */
export const PROVIDER_FEE_RATE = 0.022;
/** Provider rate limit is 30 req/min per IP. Share a conservative budget across all app instances. */
const PROVIDER_BUDGET_PER_MIN = 25;

export class ProviderError extends Error {
  constructor(message: string, public kind: "rejected" | "unavailable") { super(message); }
}

async function getJson(url: string): Promise<any> {
  let allowed: boolean;
  try {
    allowed = await consumeRateLimits([{ bucket: "chapsmart:global", limit: PROVIDER_BUDGET_PER_MIN }]);
  } catch {
    throw new ProviderError("Provider budget unavailable", "unavailable");
  }
  if (!allowed) throw new ProviderError("Provider busy, retry shortly", "unavailable");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10_000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, cache: "no-store" });
    const body = await res.json().catch(() => null);
    if (body?.status === "ERROR") throw new ProviderError(String(body.reason ?? "Rejected by provider"), "rejected");
    if (!res.ok || !body) throw new ProviderError("Provider error", "unavailable");
    return body;
  } catch (e) {
    if (e instanceof ProviderError) throw e;
    throw new ProviderError("Provider unreachable", "unavailable");
  } finally { clearTimeout(timer); }
}

export interface LnurlMeta {
  currency: {
    code: string;
    minSendable: number;
    maxSendable: number;
    multiplier: number;
  }; // Amounts in TZS; multiplier is millisats per TZS.
  minSendable: number; maxSendable: number;
}
export async function getMetadata(phone255: string): Promise<LnurlMeta> {
  const result = await getJson(`${BASE}/${phone255}`);
  const currency = result?.currency;
  if (
    typeof currency?.code !== "string" ||
    !Number.isFinite(currency.minSendable) ||
    !Number.isFinite(currency.maxSendable) ||
    !Number.isFinite(currency.multiplier)
  ) {
    throw new ProviderError("Provider returned invalid currency metadata", "unavailable");
  }
  return result as LnurlMeta;
}

export interface ProviderInvoice {
  pr: string;
  verify: string;
  successAction?: { url?: string };
}
export async function requestInvoice(phone255: string, amountTzs: number): Promise<ProviderInvoice> {
  const params = new URLSearchParams({ amount: String(amountTzs), currency: "TZS" });
  const result = await getJson(`${BASE}/${phone255}?${params}`);
  if (typeof result.pr !== "string" || !result.pr || typeof result.verify !== "string" || !result.verify) {
    throw new ProviderError("Provider returned an incomplete invoice response", "unavailable");
  }
  return result as ProviderInvoice;
}

export function estimateSats(amountTzs: number, multiplierMsatPerTzs: number): number {
  return Math.ceil((amountTzs * multiplierMsatPerTzs * (1 + PROVIDER_FEE_RATE)) / 1000);
}

/** Extract invoice id from the provider's verify URL, refusing any other host (SSRF guard). */
export function invoiceIdFromVerifyUrl(verifyUrl: string): string {
  let u: URL;
  try {
    u = new URL(verifyUrl);
  } catch {
    throw new ProviderError("Provider returned an invalid verify URL", "unavailable");
  }
  if (u.host !== new URL(BASE).host) throw new ProviderError("Unexpected verify host", "unavailable");
  const m = u.pathname.match(/\/verify\/([A-Za-z0-9_-]{6,128})$/);
  if (!m) throw new ProviderError("Unexpected verify URL", "unavailable");
  return m[1];
}

export interface VerifyResult {
  settled: boolean;
  mpesa?: { delivered: boolean; receipt?: string; recipient?: string; amount?: number; completedAt?: string };
}
export const verifyInvoice = (invoiceId: string): Promise<VerifyResult> =>
  getJson(`${BASE}/verify/${encodeURIComponent(invoiceId)}`);

export function readInvoice(pr: string): { amountSats: number; expiresAt: Date } {
  let d: ReturnType<typeof decode>;
  try {
    d = decode(pr);
  } catch {
    throw new ProviderError("Provider returned an invalid Lightning invoice", "unavailable");
  }
  const sec = (name: string) => {
    const section = d.sections.find((item) => item.name === name);
    return section && "value" in section ? section.value : undefined;
  };
  const msat = Number(sec("amount"));
  const ts = Number(sec("timestamp"));
  const ttl = Number(sec("expiry") ?? 3600);
  if (!Number.isFinite(msat) || msat <= 0 || !Number.isFinite(ts)) throw new ProviderError("Invalid invoice", "unavailable");
  return { amountSats: Math.ceil(msat / 1000), expiresAt: new Date((ts + ttl) * 1000) };
}
