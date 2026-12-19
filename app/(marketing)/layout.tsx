import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";
import { CookieNotice } from "@/components/site/cookie-notice";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell">
      <SiteNav />
      <main id="main" className="site-main">
        {children}
      </main>
      <SiteFooter />
      <CookieNotice />
    </div>
  );
}
