import { WalletHome } from "@/features/account/components/wallet-home";
import { requireWalletPage } from "@/features/auth/server/guard";
import { listTransactions } from "@/features/transactions/server/queries";

export default async function WalletHomePage() {
  const wallet = await requireWalletPage();
  const transactions = await listTransactions(wallet.id, 50);
  return (
    <WalletHome
      now={new Date()}
      displayName={wallet.displayName}
      maskedId={`BTC-••••••••••••${wallet.hint}`}
      transactions={transactions}
    />
  );
}
