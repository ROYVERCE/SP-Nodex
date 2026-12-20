"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { useAppHref } from "@/components/ui/app-surface";
import { StatusPill } from "@/components/ui/status-pill";
import { useTransactions } from "../use-transactions";
import { avatarTone, formatDateTime, formatName, formatPhone, formatTzs, initialsOf } from "@/lib/format";
import type { Transaction } from "../types";
import { ReceiptSheet } from "./receipt-sheet";

export function TransactionList({ initial }: { initial: Transaction[] }) {
  const { transactions, delayed } = useTransactions(initial);
  return <TransactionRows transactions={transactions} delayed={delayed} />;
}

export function TransactionRows({ transactions, delayed }: { transactions: Transaction[]; delayed: boolean }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const appHref = useAppHref();
  const selected = transactions.find((row) => row.id === selectedId) ?? null;

  return (
    <>
      {delayed && (
        <p role="status" className="hint">
          Payment updates delayed. Retrying automatically…
        </p>
      )}
      <div className="card wallet-list">
        {transactions.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">
              <Icon name="receipt" />
            </span>
            <p>Your payments and receipts will appear here.</p>
            <Link href={appHref("/send")} className="btn btn-secondary btn-sm">
              Send your first payment
            </Link>
          </div>
        ) : (
          transactions.map((item) => (
            <button
              key={item.id}
              type="button"
              className="wallet-row"
              onClick={() => setSelectedId(item.id)}
              aria-label={`View receipt for ${formatTzs(item.amountTzs)} to ${item.recipientName ?? formatPhone(item.recipient)}`}
            >
              <span
                className="wallet-row-icon"
                data-tone={item.recipientName ? avatarTone(item.recipientName) : undefined}
                data-status={item.status}
              >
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
      <ReceiptSheet transaction={selected} onClose={() => setSelectedId(null)} />
    </>
  );
}
