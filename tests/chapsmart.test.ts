import assert from "node:assert/strict";
import { isVodacomMpesa, normalizeTzPhone, quoteSchema } from "../lib/validation";
import { estimateSats, getMetadata, invoiceIdFromVerifyUrl, requestInvoice } from "../features/payments/server/chapsmart";

assert.equal(normalizeTzPhone("0741 234 567"), "255741234567");
assert.equal(normalizeTzPhone("+255741234567"), "255741234567");
assert.equal(normalizeTzPhone("12345"), null);
assert.ok(quoteSchema.safeParse({ phone: "0741234567", amountTzs: 10000, recipientName: "Jane Asha Mushi" }).success);
assert.ok(!quoteSchema.safeParse({ phone: "0741234567", amountTzs: 10000, recipientName: "J" }).success);
for (const p of ["255741234567", "255751234567", "255761234567", "255791234567"]) assert.ok(isVodacomMpesa(p), p);
for (const p of ["255711234567", "255681234567", "255781234567", "255771234567"]) assert.ok(!isVodacomMpesa(p), p);
// README example: multiplier 626 msat/TZS, 10,000 TZS + 2.2% => 6,398,... msats
assert.equal(estimateSats(10000, 626), Math.ceil((10000 * 626 * 1.022) / 1000));
assert.equal(invoiceIdFromVerifyUrl("https://chapsmart.com/.well-known/lnurlp/verify/F1YouABC123"), "F1YouABC123");
assert.throws(() => invoiceIdFromVerifyUrl("https://evil.example/.well-known/lnurlp/verify/F1YouABC123"));

async function testInvoiceRequest() {
  const originalFetch = globalThis.fetch;
  const originalUrl = process.env.SUPABASE_URL;
  const originalKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.SUPABASE_URL = "https://supabase.example.test";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-key";
  const requestedUrls: string[] = [];
  const activity: string[] = [];
  let budget: boolean | "unavailable" = true;
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    if (url.origin === "https://supabase.example.test") {
      assert.equal(url.pathname, "/rest/v1/rpc/consume_rate_limits");
      assert.deepEqual(JSON.parse(String(init?.body)), { p_buckets: ["chapsmart:global"], p_limits: [25] });
      activity.push("budget");
      return budget === "unavailable"
        ? Response.json({ message: "store unavailable" }, { status: 503 })
        : Response.json(budget);
    }
    assert.equal(url.origin, "https://chapsmart.com");
    activity.push("provider");
    requestedUrls.push(url.toString());
    const body = !url.searchParams.has("amount")
      ? {
          currency: { code: "TZS", minSendable: 2500, maxSendable: 100000, multiplier: 626 },
          minSendable: 1566000,
          maxSendable: 62630000,
        }
      : {
          pr: "lnbc100n1providerinvoice",
          verify: "https://chapsmart.com/.well-known/lnurlp/verify/F1YouABC123",
        };
    return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;

  try {
    const metadata = await getMetadata("255741234567");
    const metadataUrl = new URL(requestedUrls[0]);
    assert.equal(metadataUrl.pathname, "/.well-known/lnurlp/255741234567");
    assert.equal(metadata.currency.code, "TZS");

    const result = await requestInvoice("255741234567", 7000);
    const url = new URL(requestedUrls[1]);
    assert.equal(url.pathname, "/.well-known/lnurlp/255741234567");
    assert.equal(url.searchParams.get("amount"), "7000");
    assert.equal(url.searchParams.get("currency"), "TZS");
    assert.equal(result.pr, "lnbc100n1providerinvoice");
    assert.deepEqual(activity, ["budget", "provider", "budget", "provider"]);

    budget = false;
    await assert.rejects(getMetadata("255741234567"), { message: "Provider busy, retry shortly" });
    budget = "unavailable";
    await assert.rejects(getMetadata("255741234567"), { message: "Provider budget unavailable" });
    assert.deepEqual(activity, ["budget", "provider", "budget", "provider", "budget", "budget"]);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = originalKey;
  }
}

testInvoiceRequest().then(() => console.log("ok"));
