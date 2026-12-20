import assert from "node:assert/strict";
import test from "node:test";
import { formatCountdown } from "../lib/format";
import { dailyTotals, recentPeople } from "../features/account/summary";
import { parseTzs } from "../features/payments/rules";
import { exampleSats } from "../features/marketing/example";
import type { Transaction } from "../features/transactions/types";

const payment: Transaction = {
  id: "first",
  recipient: "+25574•••219",
  recipientName: "Asha",
  amountTzs: 10000,
  amountSats: 6398,
  status: "delivered",
  createdAt: "2026-12-19T20:59:00Z",
  deliveredAt: "2026-12-19T21:00:00Z",
  reference: "test",
  receipt: null,
  paidAt: null,
  receiptAvailable: true,
};

test("only accepts complete, in-range shilling amounts", () => {
  for (const invalid of ["2499", "100001", "2,50", "10,000.50", "5000s", "5000e1", "5 0 0 0", ""])
    assert.equal(parseTzs(invalid), null);
  assert.equal(parseTzs("2,500"), 2500);
  assert.equal(parseTzs("100 000"), 100000);
  assert.equal(exampleSats(10000), 6398);
});

test("totals use delivery time and midnight in Tanzania", () => {
  const days = dailyTotals(
    [
      payment,
      { ...payment, status: "paid_processing" },
      { ...payment, deliveredAt: null, amountTzs: 5000 },
      { ...payment, deliveredAt: "2026-12-06T20:59:59Z" },
    ],
    new Date("2026-12-19T22:30:00Z"),
  );
  assert.equal(days.length, 14);
  assert.deepEqual(
    days.slice(-2).map((day) => day.total),
    [5000, 10000],
  );
  assert.equal(
    days.reduce((sum, day) => sum + day.total, 0),
    15000,
  );
});

test("repeat payments keep the latest reference and separate names with matching masks", () => {
  assert.deepEqual(
    recentPeople([
      payment,
      { ...payment, id: "older" },
      { ...payment, id: "second", recipientName: "John" },
      { ...payment, id: "third", recipientName: null },
    ]).map((person) => person.id),
    ["first", "second"],
  );
});

test("countdown only shows zero when the payment window closes", () => {
  assert.equal(formatCountdown(1), "0:01");
  assert.equal(formatCountdown(-10), "0:00");
});
