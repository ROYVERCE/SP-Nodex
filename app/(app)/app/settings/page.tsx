import { requireWalletPage } from "@/features/auth/server/guard";
import { SettingsPanel } from "@/features/account/components/settings-panel";

export default async function SettingsPage() {
  const wallet = await requireWalletPage();
  const maskedId = `BTC-••••••••••••${wallet.hint}`;
  return <SettingsPanel displayName={wallet.displayName} maskedId={maskedId} />;
}
