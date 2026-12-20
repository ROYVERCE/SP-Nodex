import { requireWalletPage } from "@/features/auth/server/guard";
import { AppShell } from "@/features/account/components/app-shell";
import { AppSurfaceProvider } from "@/components/ui/app-surface";
import { APP_ORIGIN } from "@/lib/routing";
import { getSurface } from "@/lib/routing/surface";

export const metadata = {
  metadataBase: new URL(APP_ORIGIN),
  title: { default: "Wallet", template: "%s | SP Nodex" },
  robots: { index: false, follow: false },
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [wallet, surface] = await Promise.all([requireWalletPage(), getSurface()]);
  return (
    <AppSurfaceProvider surface={surface}>
      <AppShell displayName={wallet.displayName}>{children}</AppShell>
    </AppSurfaceProvider>
  );
}
