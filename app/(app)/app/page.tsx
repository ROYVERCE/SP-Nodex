import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { WalletIdentity } from "@/features/account/components/wallet-identity";
import { requireWalletPage } from "@/features/auth/server/guard";
import { TransactionList } from "@/features/transactions/components/transaction-list";
import { listTransactions } from "@/features/transactions/server/queries";
import { formatDateTime, formatTzs } from "@/lib/format";

const WINDOW = 25;

export default async function WalletHomePage() {
  const wallet = await requireWalletPage();
  const transactions = await listTransactions(wallet.id, WINDOW);
  const maskedId = `BTC-••••••••••••${wallet.hint}`;

  const delivered = transactions.filter((item) => item.status === "delivered");
  const sent = delivered.reduce((total, item) => total + item.amountTzs, 0);
  const inFlight = transactions.filter(
    (item) => item.status === "pending_payment" || item.status === "paid_processing",
  ).length;
  const last = transactions[0];

  return (
    <div className="wallet-stack">
      <header className="desk-head">
        <div className="desk-head-text">
          <p className="kicker">Wallet</p>
          <h1>{wallet.displayName}</h1>
          <p className="desk-sub">
            {last
              ? `Last payment ${formatDateTime(last.createdAt)}`
              : "No payments yet. Your first one takes about a minute."}
          </p>
        </div>
        <div className="desk-head-actions">
          <Link href="/app/send" className={buttonClass({ variant: "primary" })}>
            <Icon name="send" />
            Send BTC
          </Link>
          <Link href="/app/settings" className="icon-btn" aria-label="Settings">
            <Icon name="gear" />
          </Link>
        </div>
      </header>

      <WalletIdentity displayName={wallet.displayName} maskedId={maskedId} />

      <dl className="desk-stats">
        <div>
          <dt>Delivered</dt>
          <dd>{delivered.length}</dd>
          <span>of your last {Math.min(transactions.length, WINDOW) || 0} payments</span>
        </div>
        <div>
          <dt>Paid out</dt>
          <dd>{formatTzs(sent)}</dd>
          <span>reached M-Pesa</span>
        </div>
        <div>
          <dt>In flight</dt>
          <dd data-live={inFlight > 0 ? "true" : undefined}>{inFlight}</dd>
          <span>{inFlight === 1 ? "payment still moving" : "payments still moving"}</span>
        </div>
      </dl>

      <section className="desk-panel">
        <div className="desk-panel-head">
          <h2>Recent activity</h2>
          <Link href="/app/activity" className="section-link">
            View all
            <Icon name="chev" />
          </Link>
        </div>
        <TransactionList initial={transactions.slice(0, 4)} limit={4} />
      </section>

      <div className="desk-tiles">
        <Link href="/app/activity" className="desk-tile">
          <span className="desk-tile-icon">
            <Icon name="receipt" />
          </span>
          <strong>Receipts</strong>
          <small>Download a PDF for any delivered payment.</small>
          <Icon name="arrowUpRight" className="desk-tile-go" />
        </Link>
        <Link href="/app/settings" className="desk-tile">
          <span className="desk-tile-icon">
            <Icon name="key" />
          </span>
          <strong>Wallet ID</strong>
          <small>Your only login. Keep a copy somewhere safe.</small>
          <Icon name="arrowUpRight" className="desk-tile-go" />
        </Link>
        <Link href="/app/help" className="desk-tile">
          <span className="desk-tile-icon">
            <Icon name="help" />
          </span>
          <strong>Something stuck?</strong>
          <small>What to do when a payout has not arrived.</small>
          <Icon name="arrowUpRight" className="desk-tile-go" />
        </Link>
      </div>
    </div>
  );
}
