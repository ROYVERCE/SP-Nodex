import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { StatusPill } from "@/components/ui/status-pill";
import type { PaymentStatus } from "@/features/payments/types";
import { HelpCenter } from "@/features/marketing/components/help-search";
import { DocCta } from "@/features/marketing/components/page-head";
import { pageMetadata } from "@/lib/seo";
import { APP_ORIGIN } from "@/lib/routing";

export const metadata = pageMetadata({
  title: "Help center",
  description: "Fix payment problems, find out what a status means and contact SP Nodex support.",
  path: "/help",
});

const problems = [
  {
    question: "My payment is still waiting",
    answer:
      "Open Activity in your wallet and check the status. Waiting means we have not seen your Bitcoin yet. Check that your Lightning wallet actually sent the payment. If the invoice expired, create a new quote; do not pay an expired invoice.",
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

const statuses: { status: PaymentStatus; meaning: string }[] = [
  { status: "pending_payment", meaning: "We have not seen your Bitcoin yet. Pay the invoice before it expires." },
  { status: "paid_processing", meaning: "Your Bitcoin arrived. The Shillings are on their way to M-Pesa." },
  { status: "delivered", meaning: "The recipient has the money. A PDF receipt is ready." },
  { status: "expired", meaning: "The invoice ran out before it was paid. Nothing left your wallet." },
  { status: "failed", meaning: "The payout did not go through. Contact us with the reference." },
];

export default function HelpPage() {
  return (
    <div className="home inner inner-help">
      <HelpCenter
        items={problems}
        lead="Search the common problems, or pick a topic. If it is about a payment, keep its support reference handy."
      />

      <section className="section-tight">
        <div className="wrap">
          <div className="head-row">
            <h2>What a status means.</h2>
            <p>Every payment shows one of these in Activity. Most need nothing from you.</p>
          </div>
          <ol className="status-track">
            {statuses.map((item) => (
              <li key={item.status} data-status={item.status}>
                <StatusPill status={item.status} />
                <p>{item.meaning}</p>
              </li>
            ))}
          </ol>
          <dl className="help-limits">
            <div>
              <dt>Network</dt>
              <dd>Vodacom M-Pesa</dd>
            </div>
            <div>
              <dt>Numbers starting</dt>
              <dd className="mono">074 075 076 079</dd>
            </div>
            <div>
              <dt>Each transfer</dt>
              <dd>2,500 to 100,000 TZS</dd>
            </div>
            <div>
              <dt>Airtime</dt>
              <dd>Not available yet</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap">
          <div className="help-reach">
            <div className="help-reach-text">
              <h2>Still stuck?</h2>
              <p>
                Send your support reference, the recipient number, the amount and what the status shows. Logged in?{" "}
                <a href={`${APP_ORIGIN}/help`} className="inline-link">
                  Report it from your wallet
                </a>{" "}
                and the details are filled in for you.
              </p>
            </div>
            <div className="help-reach-links">
              <a className="channel-card" href="mailto:contact@spnodex.xyz">
                <span className="channel-icon">
                  <Icon name="mail" />
                </span>
                <span>
                  <strong>Email</strong>
                  <small>contact@spnodex.xyz</small>
                </span>
              </a>
              <a className="channel-card" href="tel:+255614303771">
                <span className="channel-icon">
                  <Icon name="call" />
                </span>
                <span>
                  <strong>Call</strong>
                  <small>+255 614 303 771</small>
                </span>
              </a>
              <Link className="channel-card" href="/contact">
                <span className="channel-icon">
                  <Icon name="send" />
                </span>
                <span>
                  <strong>Message</strong>
                  <small>Contact form</small>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <DocCta />
    </div>
  );
}
