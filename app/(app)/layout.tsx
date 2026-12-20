import { requireWalletPage } from "@/features/auth/server/guard";
import { AppShell } from "@/features/account/components/app-shell";
import { APP_ORIGIN } from "@/lib/routing";

export const metadata = {
  metadataBase: new URL(APP_ORIGIN),
  title: { default: "Wallet", template: "%s | SP Nodex" },
  robots: { index: false, follow: false },
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const wallet = await requireWalletPage();
  return <AppShell displayName={wallet.displayName}>{children}</AppShell>;
}
