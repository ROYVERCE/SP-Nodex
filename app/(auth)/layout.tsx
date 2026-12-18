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
  { icon: "bolt" as const, label: "Lightning speed, M-Pesa payout" },
  { icon: "key" as const, label: "No email. No password." },
  { icon: "shield" as const, label: "Non-custodial by design" },
];

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const wallet = await currentWallet();
  if (wallet) redirect("/app");

  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="auth-aside-top">
          <Link className="brand" href="/" aria-label="SP Nodex home">
            <Logo />
            <span>SP Nodex</span>
          </Link>
          <ThemeToggle />
        </div>
        <div className="auth-aside-copy">
          <p className="auth-aside-kicker">Bitcoin → M-Pesa</p>
          <h2>
            Spend Bitcoin.
            <span>Get things done.</span>
          </h2>
          <p>Create a wallet in seconds, pay with Lightning and let anyone in Tanzania receive Shillings.</p>
          <ul className="auth-points">
            {points.map((point) => (
              <li key={point.label}>
                <Icon name={point.icon} />
                {point.label}
              </li>
            ))}
          </ul>
        </div>
        <p className="auth-foot">Non-custodial · No email · No password</p>
      </aside>
      <main id="main" className="auth-main">
        {children}
      </main>
    </div>
  );
}
