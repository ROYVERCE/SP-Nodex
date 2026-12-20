import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { NextResponse } from "next/server";
import { db } from "@/lib/database/client";

interface RateLimit {
  bucket: string;
  limit: number;
}

/** A shared rolling one-minute budget. An unavailable store must not open the gate. */
export async function consumeRateLimits(limits: readonly RateLimit[]): Promise<boolean> {
  const { data, error } = await db().rpc("consume_rate_limits", {
    p_buckets: limits.map(({ bucket }) => bucket),
    p_limits: limits.map(({ limit }) => limit),
  }).abortSignal(AbortSignal.timeout(3000));
  if (error || typeof data !== "boolean") throw new Error("Rate-limit store unavailable");
  return data;
}

function trustedIpBucket(req: Request): string | null {
  // Configure only for a header that trusted ingress strips and overwrites.
  // Never use a client-supplied forwarding chain or infer a trusted proxy.
  const header = process.env.TRUSTED_CLIENT_IP_HEADER?.trim();
  if (!header || !/^[a-z0-9!#$%&'*+.^_`|~-]+$/i.test(header)) return null;
  const raw = req.headers.get(header)?.trim();
  if (!raw) return null;
  const family = isIP(raw);
  if (!family || raw.includes("%")) return null;
  const ip = family === 6 ? new URL(`http://[${raw}]`).hostname : raw;
  const secret = process.env.WALLET_PEPPER;
  if (!secret) throw new Error("WALLET_PEPPER missing");
  return createHmac("sha256", secret)
    .update("spnodex:rate-limit-ip:v1:")
    .update(ip)
    .digest("hex");
}

type RateLimitOptions =
  | { ipLimit: number; walletId?: never; walletLimit?: never }
  | { ipLimit: number; walletId: string; walletLimit: number };

export async function enforceRateLimit(req: Request, action: string, options: RateLimitOptions) {
  let ip: string | null = null;
  try {
    ip = trustedIpBucket(req);
  } catch {
    console.error("[rate-limit] IP hashing secret unavailable", action);
    return fail(503, "rate_limit_unavailable", "Temporarily unavailable. Please try again shortly.");
  }
  const limits: RateLimit[] = [];
  if (options.walletId !== undefined) {
    limits.push({ bucket: `${action}:wallet:${options.walletId}`, limit: options.walletLimit });
  }
  if (ip || options.walletId === undefined) {
    limits.push({ bucket: `${action}:ip:${ip ?? "unknown"}`, limit: options.ipLimit });
  }
  try {
    if (await consumeRateLimits(limits)) return null;
    const response = fail(429, "rate_limited", "Too many requests. Please try again shortly.");
    response.headers.set("Retry-After", "60");
    return response;
  } catch {
    console.error("[rate-limit] store unavailable", action);
    return fail(503, "rate_limit_unavailable", "Temporarily unavailable. Please try again shortly.");
  }
}

export function ok(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}
export function fail(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });
}
