import assert from "node:assert/strict";
import { test } from "node:test";
import {
  InvalidVerificationError,
  reconcilePayment,
  type PaymentSnapshot,
} from "../features/payments/server/payment-reconciliation";

const expiry = Date.parse("2026-12-20T10:00:00Z");
const snapshot: PaymentSnapshot = {
  id: "payment",
  wallet_id: "wallet",
  provider_invoice_id: "provider-invoice",
  status: "pending_payment",
  amount_tzs: 2_500,
  expires_at: new Date(expiry).toISOString(),
  paid_at: null,
  last_polled_at: null,
  provider_retry_at: null,
};

function fixture(initial = snapshot) {
  let current = { ...initial };
  let now = expiry + 3_600_000;
  let checks = 0;
  return {
    get current() { return current; },
    get checks() { return checks; },
    setNow(value: number) { now = value; },
    run(row: PaymentSnapshot, verify: () => Promise<unknown>) {
      return reconcilePayment(row, {
        now: () => now,
        verify: async (invoiceId) => {
          assert.equal(invoiceId, current.provider_invoice_id);
          checks++;
          return verify();
        },
        async compareAndSet(expected, patch) {
          if (current.status !== expected.status || current.last_polled_at !== expected.last_polled_at) return null;
          current = { ...current, ...patch };
          return current;
        },
        async readLatest() { return current; },
      });
    },
  };
}

const unsettled = { status: "OK", settled: false };
const paid = { status: "OK", settled: true };
const delivered = { ...paid, mpesa: { delivered: true, receipt: "REFERENCE", amount: 2_500 } };

test("verifies a long-overdue payment instead of closing it locally", async () => {
  const store = fixture();
  const result = await store.run(snapshot, async () => paid);
  assert.equal(result.status, "paid_processing");
  assert.equal(store.checks, 1);
});

test("only a verification started after expiration can close an unpaid invoice", async () => {
  const store = fixture();
  store.setNow(expiry - 1);
  const result = await store.run(snapshot, async () => {
    store.setNow(expiry + 1);
    return unsettled;
  });
  assert.equal(result.status, "pending_payment");
  store.setNow(expiry + 5_000);
  const later = await store.run(result, async () => unsettled);
  assert.equal(later.status, "expired");
});

test("malformed, unavailable, and mismatched verification cannot change payment state", async () => {
  const store = fixture();
  await assert.rejects(store.run(snapshot, async () => ({ status: "OK" })), InvalidVerificationError);
  await assert.rejects(store.run(snapshot, async () => { throw new Error("Offline"); }), /Offline/);
  await assert.rejects(store.run(snapshot, async () => ({
    ...delivered,
    mpesa: { ...delivered.mpesa, amount: 3_000 },
  })), InvalidVerificationError);
  assert.deepEqual(store.current, snapshot);
});

test("an unpaid observation cannot expire a payment that was already marked paid", async () => {
  const processing = { ...snapshot, status: "paid_processing" as const, paid_at: snapshot.expires_at };
  const store = fixture(processing);
  const result = await store.run(processing, async () => unsettled);
  assert.equal(result.status, "paid_processing");
  assert.equal(result.paid_at, processing.paid_at);
});

test("a stale unpaid response cannot overwrite a concurrent delivery", async () => {
  const store = fixture();
  const result = await store.run(snapshot, async () => {
    assert.equal((await store.run(snapshot, async () => delivered)).status, "delivered");
    return unsettled;
  });
  assert.equal(result.status, "delivered");
  assert.equal(store.current.status, "delivered");
});

test("an in-flight delivery can supersede concurrent expiry", async () => {
  const store = fixture();
  const result = await store.run(snapshot, async () => {
    assert.equal((await store.run(snapshot, async () => unsettled)).status, "expired");
    return delivered;
  });
  assert.equal(result.status, "delivered");
  assert.equal(store.current.status, "delivered");
});

test("a recent verification is reused without calling ChapSmart", async () => {
  const store = fixture();
  const result = await store.run(snapshot, async () => paid);
  assert.equal((await store.run(result, async () => delivered)).status, "paid_processing");
  assert.equal(store.checks, 1);
});

test("a provider failure cooldown avoids repeated invoice lookups", async () => {
  const retryAt = new Date(expiry + 3_600_030).toISOString();
  const store = fixture({ ...snapshot, provider_retry_at: retryAt });
  const result = await store.run(store.current, async () => {
    assert.fail("verification should be skipped during the cooldown");
  });
  assert.equal(result.provider_retry_at, retryAt);
  assert.equal(store.checks, 0);
});

test("a successful verification clears a prior provider failure cooldown", async () => {
  const store = fixture({ ...snapshot, provider_retry_at: new Date(expiry - 1).toISOString() });
  const result = await store.run(store.current, async () => unsettled);
  assert.equal(result.provider_retry_at, null);
});

test("refresh adapter stores a cooldown after a rejected provider invoice lookup", async () => {
  const originalFetch = globalThis.fetch;
  const previous = {
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    CHAPSMART_BASE_URL: process.env.CHAPSMART_BASE_URL,
  };
  process.env.SUPABASE_URL = "https://local-db.example";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-key";
  process.env.CHAPSMART_BASE_URL = "https://local-provider.example/lnurlp";
  const initial = { ...snapshot, expires_at: "2000-01-01T00:00:00.000Z" };
  const requests: string[] = [];
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    assert.ok(["local-db.example", "local-provider.example"].includes(url.hostname), "tests must not contact a live service");
    if (url.hostname === "local-provider.example") {
      requests.push("verify");
      return Response.json({ status: "ERROR", reason: "Invoice not found" });
    }
    if (url.pathname === "/rest/v1/rpc/consume_rate_limits") return Response.json(true);
    assert.equal(url.pathname, "/rest/v1/payment_requests");
    assert.equal(init?.method, "PATCH");
    assert.equal(url.searchParams.get("id"), "eq.payment");
    const update = JSON.parse(String(init?.body));
    assert.ok(Date.parse(update.provider_retry_at) > Date.now());
    requests.push("record cooldown");
    return Response.json([]);
  };

  try {
    const { refreshPayment } = await import("../features/payments/server/refresh");
    const result = await refreshPayment(initial);
    assert.equal(result.providerUnavailable, true);
    assert.deepEqual(requests, ["verify", "record cooldown"]);

    const cached = await refreshPayment({
      ...initial,
      provider_retry_at: new Date(Date.now() + 30_000).toISOString(),
    });
    assert.equal(cached.providerUnavailable, true);
    assert.deepEqual(requests, ["verify", "record cooldown"]);
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("refresh adapter keeps the current wallet's payment when the conditional update loses a race", async () => {
  const originalFetch = globalThis.fetch;
  const previous = {
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    CHAPSMART_BASE_URL: process.env.CHAPSMART_BASE_URL,
  };
  process.env.SUPABASE_URL = "https://local-db.example";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-key";
  process.env.CHAPSMART_BASE_URL = "https://local-provider.example/lnurlp";
  const initial = { ...snapshot, expires_at: "2000-01-01T00:00:00.000Z" };
  const requests: string[] = [];
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    assert.ok(["local-db.example", "local-provider.example"].includes(url.hostname), "tests must not contact a live service");
    if (url.hostname === "local-provider.example") {
      assert.equal(url.pathname, "/lnurlp/verify/provider-invoice");
      requests.push("verify");
      return Response.json(unsettled);
    }
    if (url.pathname === "/rest/v1/rpc/consume_rate_limits") return Response.json(true);

    assert.equal(url.pathname, "/rest/v1/payment_requests");
    assert.equal(url.searchParams.get("wallet_id"), "eq.wallet");
    assert.equal(url.searchParams.get("id"), "eq.payment");
    if (init?.method === "PATCH") {
      requests.push("conditional update");
      assert.equal(url.searchParams.get("status"), "eq.pending_payment");
      assert.equal(url.searchParams.get("last_polled_at"), "is.null");
      assert.equal(JSON.parse(String(init.body)).status, "expired");
      return Response.json([]);
    }
    requests.push("read winner");
    return Response.json({ ...initial, status: "delivered", paid_at: initial.expires_at });
  };

  try {
    const { refreshPayment } = await import("../features/payments/server/refresh");
    assert.equal((await refreshPayment(initial)).row.status, "delivered");
    assert.deepEqual(requests, ["verify", "conditional update", "read winner"]);
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
