"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { StatusPill } from "@/components/ui/status-pill";
import { api } from "@/lib/api/client";
import { formatDateTime, formatName, formatPhone, formatTzs, initialsOf } from "@/lib/format";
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
          <div role="status" aria-label="Loading payments">
            {[0, 1, 2].map((row) => (
              <div className="skeleton-row" key={row}>
                <span className="skeleton skeleton-avatar" />
                <span className="skeleton-lines">
                  <span className="skeleton skeleton-line" />
                  <span className="skeleton skeleton-line" />
                </span>
                <span className="skeleton skeleton-amount" />
              </div>
            ))}
          </div>
        ) : shown.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">
              <Icon name="receipt" />
            </span>
            <p>{emptyMessage}</p>
            <Link href="/app/send" className="btn btn-secondary btn-sm">
              Send your first payment
            </Link>
          </div>
        ) : (
          shown.map((item) => (
            <button
              key={item.id}
              type="button"
              className="wallet-row"
              onClick={() => setSelected(item)}
              aria-label={`View receipt for ${formatTzs(item.amountTzs)} to ${item.recipientName ?? formatPhone(item.recipient)}`}
            >
              <span className="wallet-row-icon" data-status={item.status}>
                {item.recipientName ? initialsOf(item.recipientName) : <Icon name="phone" />}
              </span>
              <span className="wallet-row-main">
                <strong>{item.recipientName ? formatName(item.recipientName) : formatPhone(item.recipient)}</strong>
                <small>
                  {formatPhone(item.recipient)} · {formatDateTime(item.createdAt)}
                </small>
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
