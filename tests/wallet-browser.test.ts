import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { readLegacyWalletId, removeLegacyWalletId } from "../features/auth/components/wallet-id-storage";
import { proxy } from "../proxy";

test("legacy ID can be retrieved for backup without erasing or writing it", (t) => {
  const key = "spnodex-wallet-id";
  const previous = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  const stored = new Map([[key, "BTC-0000000000000000"], ["other", "leave alone"]]);
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => stored.get(key) ?? null,
      removeItem: (key: string) => stored.delete(key),
    },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "sessionStorage", previous);
    else Reflect.deleteProperty(globalThis, "sessionStorage");
  });
  assert.equal(readLegacyWalletId(), "BTC-0000000000000000");
  assert.equal(stored.size, 2);
  assert.equal(removeLegacyWalletId(), true);
  assert.equal(readLegacyWalletId(), null);
  assert.deepEqual([...stored], [["other", "leave alone"]]);
  stored.set(key, "invalid");
  assert.equal(readLegacyWalletId(), null);
});

test("document policy uses fresh nonces and does not allow arbitrary inline scripts", () => {
  const req = new NextRequest("https://app.spnodex.xyz/login", {
    headers: { "x-nonce": "untrusted-client-value" },
  });
  const policy = proxy(req).headers.get("Content-Security-Policy") ?? "";
  const scriptPolicy = policy.split("; ").find((value) => value.startsWith("script-src ")) ?? "";
  const fresh = scriptPolicy.match(/'nonce-([^']+)'/)?.[1];
  assert.ok(fresh);
  assert.notEqual(fresh, "untrusted-client-value");
  assert.notEqual(proxy(req).headers.get("Content-Security-Policy"), policy);
  assert.match(scriptPolicy, /'strict-dynamic'/);
  assert.doesNotMatch(scriptPolicy, /'unsafe-inline'/);
});
