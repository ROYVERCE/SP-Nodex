import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { WalletIdentity } from "@/features/account/components/wallet-identity";
import { requireWalletPage } from "@/features/auth/server/guard";
import { TransactionList } from "@/features/transactions/components/transaction-list";
import { listTransactions } from "@/features/transactions/server/queries";

export default async function WalletHomePage() {
  const wallet = await requireWalletPage();
  const transactions = await listTransactions(wallet.id, 10);
  const maskedId = `BTC-••••••••••••${wallet.hint}`;

  return (
    <div className="wallet-stack">
      <WalletIdentity displayName={wallet.displayName} maskedId={maskedId} />

      <div className="quick-actions">
        <Link href="/app/send" className={buttonClass({ variant: "primary", size: "lg" })}>
          <Icon name="send" />
          Send BTC
        </Link>
        <Link href="/app/activity" className={buttonClass({ variant: "secondary", size: "lg" })}>
          <Icon name="list" />
          Activity
        </Link>
      </div>

      <div className="section-row">
        <h2>Recent activity</h2>
        <Link href="/app/activity" className="section-link">
          View all
          <Icon name="chev" />
        </Link>
      </div>

      <TransactionList initial={transactions} limit={3} />
    </div>
  );
}
