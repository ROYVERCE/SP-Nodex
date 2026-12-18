import { redirect } from "next/navigation";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { currentWallet } from "@/features/auth/server/session";
import { Logo } from "@/components/ui/logo";

export const metadata = {
  title: "Wallet",
  robots: { index: false, follow: false },
};

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const wallet = await currentWallet();
  if (wallet) redirect("/app");

  return (
    <div className="auth-shell">
      <div className="auth-top">
        <a className="brand" href="/" aria-label="SP Nodex home">
          <Logo />
          <span>SP Nodex</span>
        </a>
        <ThemeToggle />
      </div>
      <main id="main" className="auth-main">
        {children}
      </main>
      <p className="auth-foot">
        Non-custodial · No email · No password
      </p>
    </div>
  );
}
