import Link from "next/link";
import { redirect } from "next/navigation";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { Icon } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { currentWallet } from "@/features/auth/server/session";

export const metadata = {
  title: "Wallet",
  robots: { index: false, follow: false },
};

const points = [
  { icon: "bolt" as const, label: "Lightning in, M-Pesa out" },
  { icon: "key" as const, label: "No email, no password" },
  { icon: "shield" as const, label: "We never hold your Bitcoin" },
];

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const wallet = await currentWallet();
  if (wallet) redirect("/app");

  return (
    <div className="auth-shell">
      <div className="auth-field" aria-hidden="true" />
      <header className="auth-bar">
        <Link className="brand" href="/" aria-label="SP Nodex home">
          <Logo />
          <span>SP Nodex</span>
        </Link>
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
  );
}
