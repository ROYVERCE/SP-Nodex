import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <main id="main" className="not-found">
      <Link href="/" className="brand" aria-label="SP Nodex home">
        <Logo />
        <span>SP Nodex</span>
      </Link>
      <p className="kicker" style={{ marginTop: 40 }}>
        404 — Lost in the mempool
      </p>
      <h1>This page never settled.</h1>
      <p className="lead">The address you followed does not exist. Your wallet and payments are unaffected.</p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
        <Link href="/" className={buttonClass({ variant: "primary" })}>
          Back home
        </Link>
        <Link href="/help" className={buttonClass({ variant: "secondary" })}>
          Visit Help center
        </Link>
      </div>
    </main>
  );
}
