import Link from "next/link";
import { Glyph } from "@/components/ui/glyph";
import { SplitText } from "@/components/ui/split-text";

export function PageHead({
  kicker,
  title,
  lead,
  updated,
  children,
  visual,
}: {
  kicker: string;
  title: string;
  lead: string;
  updated?: string;
  /** Anything the reader acts on straight away: a search, a pair of links. */
  children?: React.ReactNode;
  /** A picture of the page's subject, set beside the heading on a yellow stage. */
  visual?: React.ReactNode;
}) {
  if (visual) {
    return (
      <header className="page-head page-head-split">
        <div className="wrap page-head-grid">
          <div className="page-head-copy">
            <p className="page-kicker">{kicker}</p>
            <h1 aria-label={title}>
              <span aria-hidden="true">
                <SplitText text={title} />
              </span>
            </h1>
            <p className="lead">{lead}</p>
            {children ? <div className="page-head-extra">{children}</div> : null}
          </div>
          <div className="page-stage">{visual}</div>
        </div>
      </header>
    );
  }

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
            <Glyph name="arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
