import assert from "node:assert/strict";
import { test } from "node:test";
import { reserveInvoice, type InvoiceReservationStore } from "../features/payments/server/invoice-reservation";

process.env.WALLET_PEPPER = "fixture-only";
const request = {
  walletId: "wallet-a", key: "fixture-key", phone: "255741234567",
  amountTzs: 2500, recipientName: "Jane Mushi",
};

function store() {
  const claims = new Map<string, string>();
  const payments = new Map<string, { id: string }>();
  const api: InvoiceReservationStore<{ id: string }> = {
    async reserve(wallet, key, digest) {
      const composite = wallet + ":" + key;
      if (claims.has(composite)) return false;
      claims.set(composite, digest);
      return true;
    },
    async fingerprint(wallet, key) { return claims.get(wallet + ":" + key) ?? null; },
    async payment(wallet, key) { return payments.get(wallet + ":" + key) ?? null; },
  };
  return { api, payments };
}

test("only one request reserves a key and a completed invoice is replayed", async () => {
  const { api, payments } = store();
  const outcomes = await Promise.all([reserveInvoice(request, api), reserveInvoice(request, api)]);
  assert.deepEqual(outcomes.map((x) => x.kind).sort(), ["pending", "reserved"]);
  payments.set("wallet-a:fixture-key", { id: "invoice-a" });
  assert.deepEqual(await reserveInvoice(request, api), { kind: "existing", payment: { id: "invoice-a" } });
});

test("requests bind to all invoice details and are isolated per wallet", async () => {
  const { api } = store();
  assert.equal((await reserveInvoice(request, api)).kind, "reserved");
  for (const edit of [{ phone: "255741235567" }, { recipientName: "Joan Mushi" }, { amountTzs: 2501 }]) {
    assert.equal((await reserveInvoice({ ...request, ...edit }, api)).kind, "conflict");
  }
  assert.equal((await reserveInvoice({ ...request, walletId: "wallet-b" }, api)).kind, "reserved");
});

test("legacy invoices are not replayed or recreated", async () => {
  const { api, payments } = store();
  payments.set("wallet-a:fixture-key", { id: "legacy-invoice" });
  assert.equal((await reserveInvoice(request, api)).kind, "conflict");
  assert.equal((await reserveInvoice(request, api)).kind, "conflict");
  assert.equal(await api.fingerprint(request.walletId, request.key), null);
});
