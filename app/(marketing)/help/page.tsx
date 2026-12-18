import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FaqList } from "@/features/marketing/components/faq-list";
import { DocCta, PageHead } from "@/features/marketing/components/page-head";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Help center",
  description:
    "Fix payment problems, find out what a status means and contact SP Nodex support.",
  path: "/help",
});

const problems = [
  {
    question: "My payment is still waiting",
    answer:
      "Open Activity in your wallet and check the status. Waiting means we have not seen your Bitcoin yet — check that your Lightning wallet actually sent the payment. If the invoice expired, create a new quote; do not pay an expired invoice.",
  },
  {
    question: "I paid but M-Pesa has not arrived",
    answer:
      "Open Activity. Processing means your Bitcoin arrived and the payout is on its way. Check that the number is a Vodacom M-Pesa number with no typing mistake. If it stays in Processing for longer than usual, contact us with your support reference, the number and the amount.",
  },
  {
    question: "My invoice expired",
    answer:
      "Invoices last 15 minutes and quotes expire sooner. Go to Send, enter the details again and create a new invoice. If you paid just as it expired, contact us with your support reference.",
  },
  {
    question: "I entered the wrong recipient details",
    answer:
      "Contact us immediately with your support reference. We will check whether the payout can still be stopped. Payouts that were already delivered may not be reversible.",
  },
  {
    question: "I lost my wallet ID",
    answer:
      "A wallet ID cannot be recovered. We only store a hash of it. Create a new wallet and save its ID using the download button. Payments in progress still reach their recipients.",
  },
];

export default function HelpPage() {
  return (
    <>
      <PageHead
        kicker="Help center"
        title="How can we help?"
        lead="Pick your problem for step-by-step fixes, or contact us directly. If it is about a payment, include its support reference."
      />

      <section className="section-tight">
        <div className="wrap help-channels">
          <a className="card channel-card" href="mailto:contact@spnodex.xyz">
            <span className="channel-icon">
              <Icon name="mail" />
            </span>
            <div>
              <strong>Email support</strong>
              <span>contact@spnodex.xyz</span>
            </div>
          </a>
          <a className="card channel-card" href="tel:+255614303771">
            <span className="channel-icon">
              <Icon name="call" />
            </span>
            <div>
              <strong>Call us</strong>
              <span>+255 614 303 771</span>
            </div>
          </a>
          <Link className="card channel-card" href="/contact">
            <span className="channel-icon">
              <Icon name="send" />
            </span>
            <div>
              <strong>Send a message</strong>
              <span>Use the contact form</span>
            </div>
          </Link>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap faq-grid">
          <div className="faq-intro">
            <p className="kicker">Common problems</p>
            <h2>Fix it yourself, fast.</h2>
            <p className="lead">Most payment questions are answered here. For anything else, support is one email away.</p>
          </div>
          <FaqList items={problems} />
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap help-info-grid">
          <div className="card">
            <p className="kicker">Limits and supported numbers</p>
            <ul className="check-list">
              <li>
                <Icon name="check" />
                <span>
                  <strong>Vodacom M-Pesa only:</strong> 0740 to 0769 and 0790 to 0799.
                </span>
              </li>
              <li>
                <Icon name="check" />
                <span>
                  <strong>Each transfer:</strong> between 2,500 and 100,000 TZS.
                </span>
              </li>
              <li>
                <Icon name="info" />
                <span>Airtime purchases are not available yet.</span>
              </li>
            </ul>
          </div>
          <div className="card">
            <p className="kicker">What to include when you contact us</p>
            <ul className="tick-list">
              <li>Your support reference, shown on the payment screen and in Activity.</li>
              <li>The recipient M-Pesa number and the amount in TZS.</li>
              <li>The time you paid and what the status shows.</li>
            </ul>
            <p className="hint" style={{ marginTop: 14 }}>
              Logged in?{" "}
              <Link href="/app/help" className="inline-link">
                Use Help inside your wallet
              </Link>{" "}
              to send a report with your details filled in.
            </p>
          </div>
        </div>
      </section>

      <DocCta />
    </>
  );
}
