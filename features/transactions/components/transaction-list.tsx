"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";
import { StatusPill } from "@/components/ui/status-pill";
import { api } from "@/lib/api/client";
import { formatDateTime, formatTzs } from "@/lib/format";
import type { Transaction } from "../types";
import { ReceiptSheet } from "./receipt-sheet";

const PENDING = new Set(["pending_payment", "paid_processing"]);

export function TransactionList({
  initial,
  limit = 50,
  emptyMessage = "No payments yet. Send BTC to M-Pesa and it will appear here.",
}: {
  initial: Transaction[];
  limit?: number;
  emptyMessage?: string;
}) {
  const [transactions, setTransactions] = useState(initial);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const load = useCallback(async () => {
    const result = await api<{ transactions: Transaction[] }>("/api/transactions");
    if (!mountedRef.current) return;
    setLoading(false);
    if (!result.ok) return;
    const next = result.data.transactions ?? [];
    setTransactions(next);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (next.some((item) => PENDING.has(item.status))) {
      timerRef.current = window.setTimeout(load, 10_000);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    load();
    return () => {
      mountedRef.current = false;
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [load]);

  useEffect(() => {
    if (selected) {
      const updated = transactions.find((item) => item.id === selected.id);
      if (updated && updated !== selected) setSelected(updated);
    }
  }, [transactions, selected]);

  const shown = transactions.slice(0, limit);

  return (
    <>
      <div className="card wallet-list">
        {loading && transactions.length === 0 ? (
          <div className="empty-state">
            <Spinner label="Loading payments" />
            <p>Loading payments…</p>
          </div>
        ) : shown.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">
              <Icon name="receipt" />
            </span>
            <p>{emptyMessage}</p>
          </div>
        ) : (
          shown.map((item) => (
            <button
              key={item.id}
              type="button"
              className="wallet-row"
              onClick={() => setSelected(item)}
              aria-label={`View receipt for ${formatTzs(item.amountTzs)} to ${item.recipient}`}
            >
              <span className="wallet-row-icon">
                <Icon name="send" />
              </span>
              <span className="wallet-row-main">
                <strong>Send BTC to {item.recipient}</strong>
                <small>{formatDateTime(item.createdAt)}</small>
              </span>
              <span className="wallet-row-side">
                <strong>{formatTzs(item.amountTzs)}</strong>
                <StatusPill status={item.status} />
              </span>
            </button>
          ))
        )}
      </div>
      <ReceiptSheet transaction={selected} onClose={() => setSelected(null)} />
    </>
  );
}
