import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FaqList } from "@/features/marketing/components/faq-list";
import { QuotePreview } from "@/features/marketing/components/quote-preview";
import { Ticker } from "@/features/marketing/components/ticker";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "SP Nodex — Send Bitcoin. They get M-Pesa.",
  description:
    "Pay a Lightning invoice from your own wallet and let anyone in Tanzania receive Vodacom M-Pesa in about a minute. 2.2% fee shown first. No email, no password.",
  path: "/",
  absoluteTitle: true,
});

const features = [
  {
    icon: "key" as const,
    title: "Wallet in seconds",
    body: "Pick a display name and get a wallet ID that starts with BTC-. That ID is your login — no email, no password.",
  },
  {
    icon: "bolt" as const,
    title: "Lightning speed",
    body: "Pay from any Lightning wallet. No on-chain confirmations, no waiting around for a block.",
  },
  {
    icon: "phone" as const,
    title: "Straight to M-Pesa",
    body: "Recipients get Shillings on their phone through Vodacom M-Pesa. They do not need a crypto app.",
  },
  {
    icon: "shield" as const,
    title: "Non-custodial",
    body: "You pay the invoice from your own wallet. SP Nodex never holds your Bitcoin.",
  },
];

const steps = [
  {
    n: "01",
    title: "Enter the recipient",
    body: "Type the M-Pesa number, the recipient's registered name and the amount between 2,500 and 100,000 TZS.",
  },
  {
    n: "02",
    title: "Pay with Lightning",
    body: "Scan the QR or open the invoice in any Lightning wallet. Verify it with Branta first if you want.",
  },
  {
    n: "03",
    title: "Shillings land",
    body: "Vodacom M-Pesa delivers to their phone. Watch the status live and keep a PDF receipt in Activity.",
  },
];

const faqs = [
  {
    question: "Do I need an account, email or password?",
    answer:
      "No. You create a wallet and get a wallet ID that starts with BTC-. That ID is your login, so save it somewhere safe. We only store a keyed hash of it, which means we cannot recover it for you.",
  },
  {
    question: "Does SP Nodex hold my Bitcoin?",
    answer:
      "No. You pay a Lightning invoice straight from your own Lightning wallet. Your Bitcoin stays with you until the moment you pay.",
  },
  {
    question: "How much does it cost?",
    answer:
      "The sats amount on your invoice already includes a 2.2% provider fee added on top of the Shillings amount, so the recipient gets the full amount you entered. The quote shows every number before you confirm.",
  },
  {
    question: "Who can receive money?",
    answer:
      "Vodacom M-Pesa numbers only: 0740 to 0769 and 0790 to 0799. Each transfer is between 2,500 and 100,000 TZS.",
  },
  {
    question: "How long does it take?",
    answer:
      "Lightning settles in seconds and the M-Pesa payout usually lands in about a minute. The payment screen updates as your Bitcoin arrives and the payout is delivered.",
  },
  {
    question: "What if the payout is delayed?",
    answer:
      "Every payment has a support reference. If it stays in Processing longer than usual, contact support with that reference — we never mark a payment failed because of a temporary provider hiccup.",
  },
];

export default function HomePage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "SP Nodex",
      url: "https://spnodex.xyz/",
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      description:
        "Send Bitcoin over the Lightning Network and let anyone in Tanzania receive Vodacom M-Pesa in about a minute.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "TZS" },
      areaServed: { "@type": "Country", name: "Tanzania" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <section className="hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="live-dot" aria-hidden="true" />
              Lightning → Vodacom M-Pesa
            </p>
            <h1>
              Send Bitcoin.
              <br />
              <em>They get Shillings.</em>
            </h1>
            <p className="lead">
              Pay a Lightning invoice from your own wallet. Anyone in Tanzania gets Vodacom M-Pesa in about a minute —
              the fee and exact sats are shown before you pay.
            </p>
            <div className="hero-cta">
              <Link href="/create" className={buttonClass({ variant: "primary", size: "lg" })}>
                Create your wallet
                <Icon name="arrow" />
              </Link>
              <Link href="#how" className={buttonClass({ variant: "secondary", size: "lg" })}>
                See how it works
              </Link>
            </div>
            <div className="hero-facts">
              <div>
                <strong>2.2%</strong>
                <span>fee, shown first</span>
              </div>
              <div>
                <strong>2.5k–100k</strong>
                <span>TZS per transfer</span>
              </div>
              <div>
                <strong>~60s</strong>
                <span>to M-Pesa</span>
              </div>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-orbit" aria-hidden="true" />
            <QuotePreview />
          </div>
        </div>
      </section>

      <Ticker />

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">Why SP Nodex</p>
            <h2>Bitcoin rails. Local cash-out.</h2>
            <p>Built in Dar es Salaam for the way money actually moves here.</p>
          </div>
          <div className="feature-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.title}>
                <span className="feature-icon">
                  <Icon name={feature.icon} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-rule" id="how">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">How it works</p>
            <h2>Three steps. About a minute.</h2>
            <p>No app to install. No account to verify. A phone number and an amount are enough.</p>
          </div>
          <ol className="step-grid">
            {steps.map((step) => (
              <li className="step-card" key={step.n}>
                <span className="step-number mono">{step.n}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
          <div className="learn-more">
            <Link href="/learn" className="text-link">
              Read the full walkthrough and safety notes
              <Icon name="arrowUpRight" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-rule">
        <div className="wrap pricing-grid">
          <div className="pricing-copy">
            <p className="kicker">Pricing</p>
            <h2>One fee. In the open.</h2>
            <p className="lead">
              See TZS, sats and the 2.2% provider fee before you confirm. No hidden SP Nodex charge, no surprise spread.
            </p>
            <ul className="check-list">
              <li>
                <Icon name="check" />
                <span>
                  <strong>2.2% added on top</strong> — the recipient gets the exact TZS you entered.
                </span>
              </li>
              <li>
                <Icon name="check" />
                <span>
                  <strong>Quote locked for 60 seconds</strong>, Lightning invoice valid for 15 minutes.
                </span>
              </li>
              <li>
                <Icon name="check" />
                <span>
                  <strong>2,500 to 100,000 TZS</strong> per transfer, Vodacom M-Pesa numbers only.
                </span>
              </li>
            </ul>
            <Link href="/learn#how-it-works" className={buttonClass({ variant: "secondary" })}>
              Read the details
            </Link>
          </div>

          <div className="pricing-ticket ticket ticket-notch" style={{ ["--notch-y" as string]: "42%" }}>
            <div className="pt-head">
              <span className="mono qp-label">Worked example</span>
              <span className="pill pill-brand">2.2% fee</span>
            </div>
            <div className="qp-block">
              <p className="qp-caption">Recipient gets</p>
              <p className="qp-amount">
                10,000 <span>TZS</span>
              </p>
            </div>
            <div className="perf qp-perf" />
            <div className="pt-rows">
              <div>
                <span>Provider fee</span>
                <span className="mono">≈ 138 sats</span>
              </div>
              <div>
                <span>You pay with Lightning</span>
                <span className="mono">≈ 6,398 sats</span>
              </div>
            </div>
            <div className="pt-stamp">
              <Icon name="shield" />
              <span>Fee is already inside the invoice. You never send a second payment.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-rule">
        <div className="wrap">
          <div className="trust-band">
            <div className="trust-copy">
              <p className="kicker" style={{ color: "var(--mint)" }}>
                Built to be trusted
              </p>
              <h2>Your Bitcoin never sits with us.</h2>
              <p>
                You pay from your own Lightning wallet. Wallet IDs are stored only as a keyed hash, sessions expire after
                7 days, and every payment is tied to your wallet on the server.
              </p>
              <div className="trust-actions">
                <Link href="/security" className="text-link">
                  Read our security notes
                  <Icon name="arrowUpRight" />
                </Link>
                <Link href="/help" className="text-link">
                  Get help with a payment
                  <Icon name="arrowUpRight" />
                </Link>
              </div>
            </div>
            <ul className="trust-points">
              <li>
                <span className="trust-icon">
                  <Icon name="shield" />
                </span>
                <div>
                  <strong>Non-custodial</strong>
                  <p>Pay straight from your own wallet.</p>
                </div>
              </li>
              <li>
                <span className="trust-icon">
                  <Icon name="key" />
                </span>
                <div>
                  <strong>Wallet ID hashed</strong>
                  <p>We store a keyed hash, never the raw ID.</p>
                </div>
              </li>
              <li>
                <span className="trust-icon">
                  <Icon name="receipt" />
                </span>
                <div>
                  <strong>Receipt for every payout</strong>
                  <p>Download a PDF once Bitcoin is received.</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section section-rule" id="faq">
        <div className="wrap faq-grid">
          <div className="faq-intro">
            <p className="kicker">FAQ</p>
            <h2>Questions, answered plainly.</h2>
            <p className="lead">Everything important before you send your first payment.</p>
          </div>
          <FaqList items={faqs} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="cta-band">
            <div>
              <p className="kicker cta-kicker">Ready when you are</p>
              <h2>Ready to send your first Shillings?</h2>
              <p>Creating a wallet takes about ten seconds. No email, no password, just a wallet ID to keep safe.</p>
            </div>
            <div className="cta-actions">
              <Link href="/create" className="btn btn-lg cta-band-button">
                Create your wallet
                <Icon name="arrow" />
              </Link>
              <Link href="/help" className="btn btn-lg cta-band-ghost">
                Need a hand?
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
