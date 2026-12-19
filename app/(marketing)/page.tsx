import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PartnerMark } from "@/components/ui/partner-mark";
import { GridTexture } from "@/components/ui/texture";
import { AppPreview } from "@/features/marketing/components/app-preview";
import { PoweredBy } from "@/features/marketing/components/powered-by";
import { HashScramble } from "@/features/marketing/components/hash-scramble";
import { RateBand } from "@/features/marketing/components/rate-band";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "SP Nodex | Bitcoin & Digital Payment Solutions",
  description:
    "SP Nodex builds Bitcoin and digital payment solutions, connecting people and businesses to simpler, faster and more accessible financial services.",
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "SP Nodex",
    url: "https://spnodex.xyz/",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    description:
      "Send Bitcoin over the Lightning Network and let anyone in Tanzania receive Shillings in M-Pesa.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "TZS" },
    areaServed: { "@type": "Country", name: "Tanzania" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <span className="hero-badge">
              <span className="live-dot" aria-hidden="true" />
              Live on Lightning in Tanzania
            </span>
            <h1>
              Bitcoin in.
              <span>Shillings out.</span>
            </h1>
            <p className="hero-lead">
              Pay an invoice from any{" "}
              <span className="inline-mark">
                <PartnerMark name="lightning" />
                Lightning
              </span>{" "}
              wallet. The person you are paying gets Shillings in{" "}
              <span className="inline-mark">
                <PartnerMark name="mpesa" />
              </span>
              , usually inside a minute.
            </p>
            <div className="hero-actions">
              <Link href="/create" className={buttonClass({ variant: "primary", size: "lg" })}>
                Create your wallet
                <Icon name="arrow" />
              </Link>
              <Link href="/learn" className={buttonClass({ variant: "secondary", size: "lg" })}>
                See how it works
              </Link>
            </div>
            <dl className="hero-facts">
              <div>
                <dt>Settles in</dt>
                <dd>About a minute</dd>
              </div>
              <div>
                <dt>SP Nodex fee</dt>
                <dd>0%</dd>
              </div>
              <div>
                <dt>To sign up</dt>
                <dd>No email or password</dd>
              </div>
            </dl>
          </div>

          <div className="hero-art">
            <GridTexture />
            <AppPreview />
          </div>
        </div>
      </section>

      <PoweredBy />

      <RateBand />

      <section className="section" id="how">
        <div className="wrap">
          <div className="head-row">
            <h2>One payment, end to end.</h2>
            <p>
              Every screen below is the real thing. The rates, the fees and the message your recipient gets are what
              you see in the wallet.
            </p>
          </div>

          <div className="studio">
            <div className="studio-dots" aria-hidden="true" />
            <div className="studio-grid">
              <div className="studio-step">
                <div className="studio-card">
                  <span className="studio-head">
                    <Icon name="phone" />
                    Recipient
                  </span>
                  <p className="studio-big">
                    10,000 <small>TZS</small>
                  </p>
                  <div className="studio-kv">
                    <span>M-Pesa number</span>
                    <b>0745 123 219</b>
                  </div>
                  <div className="studio-kv">
                    <span>Registered name</span>
                    <b>ASHA MWAIPAYA</b>
                  </div>
                  <span className="studio-rail" aria-hidden="true" />
                </div>
                <div className="studio-step-text">
                  <span>01</span>
                  <strong>Enter the payout</strong>
                  <p>Number, registered name and the amount in Shillings.</p>
                </div>
              </div>

              <div className="studio-step">
                <div className="studio-card">
                  <span className="studio-head">
                    <Icon name="bolt" />
                    Lightning invoice
                  </span>
                  <p className="studio-big">
                    6,398 <small>sats</small>
                  </p>
                  <div className="studio-kv">
                    <span>Payout fee, 2.2%</span>
                    <b>138 sats</b>
                  </div>
                  <div className="studio-kv" data-accent="true">
                    <span>SP Nodex fee</span>
                    <b>0 sats</b>
                  </div>
                  <span className="studio-rail" aria-hidden="true" />
                </div>
                <div className="studio-step-text">
                  <span>02</span>
                  <strong>Pay from your wallet</strong>
                  <p>Scan it, or open it in one tap. The invoice holds for fifteen minutes.</p>
                </div>
              </div>

              <div className="studio-step">
                <div className="studio-card">
                  <span className="studio-head">
                    <Icon name="check" />
                    Delivered
                  </span>
                  <div className="device-sms">
                    <PartnerMark name="mpesa" />
                    <p>Umepokea TSh 10,000.00 kutoka SP NODEX. Salio lako jipya ni TSh 12,400.00</p>
                  </div>
                  <div className="studio-kv">
                    <span>Reference</span>
                    <b>SPX-9F2K4D</b>
                  </div>
                </div>
                <div className="studio-step-text">
                  <span>03</span>
                  <strong>Shillings arrive</strong>
                  <p>Your recipient gets the usual M-Pesa message. You get a PDF receipt.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="why">
        <div className="wrap">
          <div className="head-row">
            <h2>Built for how money moves here.</h2>
            <p>No account to open, no balance to top up, and nothing held between you and the payout.</p>
          </div>

          <div className="bento">
            <article className="bento-card">
              <div className="bento-visual">
                <ul className="wallet-cloud" aria-label="Wallets that work">
                  {["Phoenix", "Wallet of Satoshi", "Muun", "Breez", "Blink", "Zeus", "Alby", "Your own node"].map(
                    (name, i) => (
                      <li key={name} style={{ ["--i" as string]: i }}>
                        <PartnerMark name="lightning" />
                        {name}
                      </li>
                    ),
                  )}
                </ul>
              </div>
              <div className="bento-text">
                <strong>Any Lightning wallet</strong>
                <p>If it can pay a Lightning invoice, it works here. Nothing to install, nothing to connect.</p>
              </div>
            </article>

            <article className="bento-card">
              <div className="bento-visual">
                <p className="bento-figure" data-accent="true">
                  0%
                  <small>SP Nodex fee</small>
                </p>
              </div>
              <div className="bento-text">
                <strong>We take nothing</strong>
                <p>You pay the 2.2% payout fee the M-Pesa rail charges, and not one sat more.</p>
              </div>
            </article>

            <article className="bento-card">
              <div className="bento-visual">
                <div className="mini-receipt">
                  <div className="mini-receipt-head">
                    <span>Receipt</span>
                    <span>SPX-9F2K4D</span>
                  </div>
                  <div className="mini-receipt-rows">
                    <div>
                      <span>Paid</span>
                      <b>6,398 sats</b>
                    </div>
                    <div>
                      <span>Delivered</span>
                      <b>10,000 TZS</b>
                    </div>
                    <div>
                      <span>To</span>
                      <b>0745 123 219</b>
                    </div>
                    <p className="mini-receipt-stamp">DELIVERED</p>
                  </div>
                </div>
              </div>
              <div className="bento-text">
                <strong>A receipt you can keep</strong>
                <p>Every delivered payment has a PDF with the reference, both amounts and the time.</p>
              </div>
            </article>

            <article className="bento-card">
              <div className="bento-visual">
                <div className="clock-ring" aria-hidden="true">
                  <svg viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="52" />
                    <circle cx="60" cy="60" r="52" pathLength="100" />
                  </svg>
                  <p className="bento-figure">
                    60s
                    <small>typical settlement</small>
                  </p>
                </div>
              </div>
              <div className="bento-text">
                <strong>About a minute</strong>
                <p>Lightning clears in seconds, so the payout starts before an on-chain block would exist.</p>
              </div>
            </article>

            <article className="bento-card">
              <div className="bento-visual">
                <div className="amount-bars" aria-hidden="true">
                  {[
                    { label: "2.5k", h: 10 },
                    { label: "10k", h: 22 },
                    { label: "25k", h: 40 },
                    { label: "50k", h: 64 },
                    { label: "100k", h: 100 },
                  ].map((bar, i) => (
                    <span key={bar.label} style={{ ["--h" as string]: bar.h, ["--i" as string]: i }}>
                      <i />
                      <small>{bar.label}</small>
                    </span>
                  ))}
                </div>
              </div>
              <div className="bento-text">
                <strong>Everyday amounts</strong>
                <p>From 2,500 TZS up to 100,000 TZS. Sized for rent, stock, school fees and money sent home.</p>
              </div>
            </article>

            <article className="bento-card">
              <div className="bento-visual">
                <HashScramble />
              </div>
              <div className="bento-text">
                <strong>Your ID is the login</strong>
                <p>We store only a hash of it. No email, no password, and nothing to leak.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="wrap">
          <div className="cta-band reveal">
            <div className="cta-band-text">
              <p className="kicker cta-kicker">Get started</p>
              <h2>Send your first payment today.</h2>
              <p>
                Stuck on something? The <Link href="/help">Help center</Link> answers most questions in a line or two.
              </p>
            </div>
            <Link href="/create" className="btn btn-lg cta-band-button">
              Create your wallet
              <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
