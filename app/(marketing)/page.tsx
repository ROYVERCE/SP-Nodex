import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { HeroQuote } from "@/features/marketing/components/hero-quote";
import { PoweredBy } from "@/features/marketing/components/powered-by";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "SP Nodex | Bitcoin & Digital Payment Solutions",
  description:
    "SP Nodex builds Bitcoin and digital payment solutions, connecting people and businesses to simpler, faster and more accessible financial services.",
  path: "/",
  absoluteTitle: true,
});

const features = [
  {
    icon: "wallet" as const,
    title: "Wallet in seconds",
    body: "Pick a display name. Your wallet ID is your login.",
  },
  {
    icon: "bolt" as const,
    title: "Lightning speed",
    body: "No waiting for on-chain confirmations.",
  },
  {
    icon: "phone" as const,
    title: "M-Pesa payouts",
    body: "Recipients get Shillings on their own phone.",
  },
  {
    icon: "shield" as const,
    title: "Non-custodial",
    body: "You pay from your wallet. We never hold your Bitcoin.",
  },
];

const steps = [
  {
    n: "01",
    icon: "phone" as const,
    title: "Enter recipient",
    body: "M-Pesa number, name and amount.",
  },
  {
    n: "02",
    icon: "qr" as const,
    title: "Pay with Lightning",
    body: "Scan the QR in any wallet.",
  },
  {
    n: "03",
    icon: "check" as const,
    title: "Money delivered",
    body: "M-Pesa arrives and you get a receipt.",
  },
];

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
        <div className="hero-panel" aria-hidden="true">
          <span className="hero-panel-label">BTC → TZS · Dar es Salaam</span>
        </div>
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <span className="hero-badge">
              <span className="live-dot" aria-hidden="true" />
              Live on the Lightning Network
            </span>
            <h1>
              Spend Bitcoin.
              <span>Get things done.</span>
            </h1>
            <p className="hero-lead">
              Create a wallet in seconds, pay with Lightning and let anyone in Tanzania receive Shillings in M-Pesa. No
              email, no password.
            </p>
            <div className="hero-actions">
              <Link href="/create" className={buttonClass({ variant: "primary", size: "lg" })}>
                Create your wallet
                <Icon name="arrow" />
              </Link>
              <Link href="#why" className={buttonClass({ variant: "secondary", size: "lg" })}>
                Why choose us
              </Link>
            </div>
            <ul className="hero-points">
              <li>
                <Icon name="clock" />
                Settles in about a minute
              </li>
              <li>
                <Icon name="shield" />
                You keep your Bitcoin
              </li>
              <li>
                <Icon name="phone" />
                Pays out to M-Pesa
              </li>
            </ul>
          </div>

          <div className="hero-art">
            <article className="benefit-card">
              <div className="benefit-head">
                <span className="kicker">Simple pricing</span>
                <span className="pill pill-brand">Live example</span>
              </div>
              <h2>
                Low fees.
                <br />
                Clear quote.
              </h2>
              <p className="benefit-copy">
                See the amount and provider fee before you pay. No hidden SP Nodex charge.
              </p>
              <HeroQuote />
            </article>
          </div>
        </div>
      </section>

      <section className="section why" id="why">
        <div className="wrap why-grid">
          <div className="why-intro">
            <p className="kicker">Why SP Nodex</p>
            <h2>Why people choose SP Nodex</h2>
            <p className="lead">Built in Tanzania for the way money actually moves here.</p>
          </div>
          <ul className="why-list">
            {features.map((feature, index) => (
              <li className="why-item" key={feature.title}>
                <span className="why-num mono">{String(index + 1).padStart(2, "0")}</span>
                <span className="why-icon">
                  <Icon name={feature.icon} />
                </span>
                <div className="why-body">
                  <h3>{feature.title}</h3>
                  <p>{feature.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section-rule how" id="how">
        <div className="wrap">
          <div className="how-head">
            <h2>How it works</h2>
            <p className="mono">From Lightning to M-Pesa in three moves.</p>
          </div>
          <ol className="steps-band">
            {steps.map((step) => (
              <li className="step" key={step.n}>
                <div className="step-top">
                  <span className="step-icon">
                    <Icon name={step.icon} />
                  </span>
                  <span className="step-num mono">{step.n}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <PoweredBy />

      <section className="section cta-section">
        <div className="wrap">
          <div className="cta-band">
            <div>
              <h2>Ready to send your first payment?</h2>
              <p>
                Need a hand? Visit the{" "}
                <Link href="/help" className="cta-link">
                  Help center
                </Link>
                .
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
