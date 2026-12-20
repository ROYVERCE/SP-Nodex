import { redirect } from "next/navigation";
import { AppSurfaceProvider } from "@/components/ui/app-surface";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { Icon } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { currentWallet } from "@/features/auth/server/session";
import { APP_ORIGIN, MARKETING_ORIGIN } from "@/lib/routing";
import { getSurface } from "@/lib/routing/surface";

export const metadata = {
  metadataBase: new URL(APP_ORIGIN),
  title: "Wallet",
  robots: { index: false, follow: false },
};

const points = [
  { icon: "bolt" as const, label: "Lightning in, M-Pesa out" },
  { icon: "key" as const, label: "No email, no password" },
  { icon: "shield" as const, label: "We never hold your Bitcoin" },
];

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const surface = await getSurface();
  const wallet = await currentWallet();
  if (wallet) redirect(surface === "app" ? "/" : "/app");
  const homeHref = surface === "app" ? `${MARKETING_ORIGIN}/` : "/";

  return (
    <AppSurfaceProvider surface={surface}>
      <div className="auth-shell">
        <div className="auth-field" aria-hidden="true" />
        <header className="auth-bar">
          <a className="brand" href={homeHref} aria-label="SP Nodex home">
            <Logo />
            <span>SP Nodex</span>
          </a>
          <ThemeToggle />
        </header>
        <main id="main" className="auth-main">
          {children}
        </main>
        <ul className="auth-trust">
          {points.map((point) => (
            <li key={point.label}>
              <Icon name={point.icon} />
              {point.label}
            </li>
          ))}
        </ul>
      </div>
    </AppSurfaceProvider>
  );
}
