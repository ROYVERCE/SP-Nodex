import { requireWalletPage } from "@/features/auth/server/guard";
import { TransactionList } from "@/features/transactions/components/transaction-list";
import { listTransactions } from "@/features/transactions/server/queries";

export default async function ActivityPage() {
  const wallet = await requireWalletPage();
  const transactions = await listTransactions(wallet.id, 50);

  return (
    <div className="wallet-stack">
      <div className="page-intro">
        <h2>Payment history</h2>
        <p className="muted">
          Every transfer you create appears here. Pending payments refresh automatically.
        </p>
      </div>
      <TransactionList initial={transactions} limit={50} />
    </div>
  );
}
