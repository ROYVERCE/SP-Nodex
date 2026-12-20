import assert from "node:assert/strict";
import { enforceRateLimit } from "../lib/security";

const request = (headers: Record<string, string> = {}) => new Request("https://app.example.test", { headers });

async function testSharedLimits() {
  const originalFetch = globalThis.fetch;
  const names = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "TRUSTED_CLIENT_IP_HEADER", "WALLET_PEPPER"] as const;
  const originalEnv = names.map((name) => process.env[name]);
  process.env.SUPABASE_URL = "https://supabase.example.test";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-key";
  process.env.WALLET_PEPPER = "test-pepper";
  delete process.env.TRUSTED_CLIENT_IP_HEADER;

  let result: boolean | "unavailable" = true;
  const calls: { p_buckets: string[]; p_limits: number[] }[] = [];
  globalThis.fetch = (async (input, init) => {
    const url = input instanceof Request ? new URL(input.url) : new URL(String(input));
    assert.equal(url.origin, "https://supabase.example.test");
    assert.equal(url.pathname, "/rest/v1/rpc/consume_rate_limits");
    calls.push(JSON.parse(String(init?.body)));
    return result === "unavailable"
      ? Response.json({ message: "database unavailable" }, { status: 503 })
      : Response.json(result);
  }) as typeof fetch;

  try {
    assert.equal(await enforceRateLimit(request({ "x-forwarded-for": "192.0.2.1" }), "wallet:login", { ipLimit: 10 }), null);
    assert.deepEqual(calls.pop(), { p_buckets: ["wallet:login:ip:unknown"], p_limits: [10] });

    const options = { walletId: "test-wallet", walletLimit: 5, ipLimit: 20 };
    assert.equal(await enforceRateLimit(request(), "payments:generate", options), null);
    assert.deepEqual(calls.pop(), { p_buckets: ["payments:generate:wallet:test-wallet"], p_limits: [5] });

    process.env.TRUSTED_CLIENT_IP_HEADER = "x-trusted-ip";
    assert.equal(await enforceRateLimit(request({ "x-trusted-ip": "2001:db8::1" }), "payments:generate", options), null);
    const both = calls.pop()!;
    assert.equal(both.p_buckets[0], "payments:generate:wallet:test-wallet");
    assert.match(both.p_buckets[1], /^payments:generate:ip:[a-f0-9]{64}$/);
    assert.deepEqual(both.p_limits, [5, 20]);

    assert.equal(await enforceRateLimit(request({ "x-trusted-ip": "2001:0db8:0:0:0:0:0:1" }), "payments:generate", options), null);
    assert.deepEqual(calls.pop(), both);

    result = false;
    const limited = await enforceRateLimit(request(), "wallet:login", { ipLimit: 10 });
    assert.equal(limited?.status, 429);
    assert.equal(limited?.headers.get("Retry-After"), "60");

    result = "unavailable";
    const unavailable = await enforceRateLimit(request(), "wallet:login", { ipLimit: 10 });
    assert.equal(unavailable?.status, 503);
    assert.equal((await unavailable?.json()).error.code, "rate_limit_unavailable");
  } finally {
    globalThis.fetch = originalFetch;
    names.forEach((name, i) => {
      const previous = originalEnv[i];
      if (previous === undefined) delete process.env[name];
      else process.env[name] = previous;
    });
  }
}

testSharedLimits().then(() => console.log("shared rate limits ok"));
