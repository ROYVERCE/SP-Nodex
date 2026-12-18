import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export function PageHead({
  kicker,
  title,
  lead,
  updated,
}: {
  kicker: string;
  title: string;
  lead: string;
  updated?: string;
}) {
  return (
    <header className="page-head">
      <div className="wrap">
        <p className="kicker">{kicker}</p>
        <h1>{title}</h1>
        <p className="lead">{lead}</p>
        {updated ? <p className="page-updated mono">{updated}</p> : null}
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
            <p className="kicker cta-kicker">Ready when you are</p>
            <h2>Ready to send your first payment?</h2>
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
