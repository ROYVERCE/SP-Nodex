"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { TERMINAL } from "@/features/payments/status";
import type { Transaction } from "./types";

/** The server already refreshed the initial snapshot. Poll only while payments are pending. */
export function useTransactions(initial: Transaction[]) {
  const [transactions, setTransactions] = useState(initial);
  const [delayed, setDelayed] = useState(false);

  useEffect(() => {
    let disposed = false;
    let timer: number;
    setTransactions(initial);
    setDelayed(false);

    function schedule(rows: Transaction[]) {
      if (rows.some((row) => !TERMINAL.has(row.status))) {
        timer = window.setTimeout(refresh, 10_000);
      }
    }

    async function refresh() {
      const result = await api<{ transactions: Transaction[] }>("/api/transactions");
      if (disposed) return;
      if (!result.ok || !Array.isArray(result.data?.transactions)) {
        setDelayed(true);
        timer = window.setTimeout(refresh, 20_000);
        return;
      }
      setDelayed(false);
      setTransactions(result.data.transactions);
      schedule(result.data.transactions);
    }

    schedule(initial);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
    };
  }, [initial]);

  return { transactions, delayed };
}
