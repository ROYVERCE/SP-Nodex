import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export function PageHead({
  kicker,
  title,
  lead,
  updated,
  children,
}: {
  kicker: string;
  title: string;
  lead: string;
  updated?: string;
  /** Anything the reader acts on straight away: a search, a pair of links. */
  children?: React.ReactNode;
}) {
  return (
    <header className="page-head">
      <div className="page-head-field" aria-hidden="true" />
      <div className="wrap">
        <p className="page-kicker">{kicker}</p>
        <h1>{title}</h1>
        <p className="lead">{lead}</p>
        {updated ? <p className="page-updated">{updated}</p> : null}
        {children ? <div className="page-head-extra">{children}</div> : null}
      </div>
    </header>
  );
}

export function DocCta() {
  return (
    <section className="section-tight">
      <div className="wrap">
        <div className="cta-band cta-band-compact">
          <div>
            <p className="kicker cta-kicker">Get started</p>
            <h2>Send your first payment today.</h2>
          </div>
          <Link href="/create" className="btn btn-lg cta-band-button">
            Create your wallet
            <Icon name="arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
