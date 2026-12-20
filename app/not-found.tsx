import type { Metadata } from "next";
import Link from "next/link";
import { CookieNotice } from "@/components/site/cookie-notice";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";
import { buttonClass } from "@/components/ui/button";
import { Glyph } from "@/components/ui/glyph";

export const metadata: Metadata = {
  title: "Page not found",
  description:
    "The page you followed does not exist. Your SP Nodex wallet, balance and any payment in flight are unaffected.",
};

export default function NotFound() {
  return (
    <div className="site-shell">
      <SiteNav />
      <main id="main" className="site-main">
        <section className="notfound">
          <div className="wrap">
            <p className="notfound-code" aria-hidden="true">
              4
              <span className="notfound-zero">
                <Glyph name="bolt" />
              </span>
              4
            </p>
            <h1>This page never settled.</h1>
            <p className="lead">The link is broken or the page moved. Your wallet and payments are unaffected.</p>
            <div className="notfound-actions">
              <Link href="/" className={buttonClass({ variant: "primary", size: "lg" })}>
                Back home
                <Glyph name="arrow" />
              </Link>
              <Link href="/help" className={buttonClass({ variant: "secondary", size: "lg" })}>
                Visit Help center
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <CookieNotice />
    </div>
  );
}
