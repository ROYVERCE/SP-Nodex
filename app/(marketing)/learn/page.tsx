import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { StatusPill } from "@/components/ui/status-pill";
import { FaqList } from "@/features/marketing/components/faq-list";
import { DocCta, PageHead } from "@/features/marketing/components/page-head";
import { StatusCycle } from "@/features/marketing/components/visuals/status-cycle";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "How it works",
  description:
    "Learn how SP Nodex sends Bitcoin over Lightning to Vodacom M-Pesa: statuses, limits, safety tips and answers to common questions.",
  path: "/learn",
});

const steps = [
  {
    n: "01",
    title: "Create or open your wallet",
    body: "Tap Create wallet. You get a wallet ID like BTC-0000000000000000. Save it. It is your only login.",
  },
  {
    n: "02",
    title: "Enter the recipient",
    body: "Type the M-Pesa number, the amount in TZS and the recipient's registered name. SP Nodex shows the exact sats before you continue.",
  },
  {
    n: "03",
    title: "Check, then pay the invoice",
    body: "Tap Verify with Branta to double-check the invoice, then pay it from any Lightning wallet. Scan the QR or open it in your wallet.",
  },
  {
    n: "04",
    title: "Money delivered, receipt saved",
    body: "When the payment confirms, Shillings go straight to the recipient. Your payment and a downloadable PDF receipt are in Activity.",
  },
];

const statuses = [
  { status: "pending_payment" as const, body: "The invoice is ready. Nothing is taken until you pay it." },
  { status: "paid_processing" as const, body: "We received your Bitcoin and the M-Pesa payout is on its way." },
  { status: "delivered" as const, body: "The recipient has the money. Your receipt shows the M-Pesa reference." },
  { status: "expired" as const, body: "The invoice timed out before payment. Create a new one." },
];

const bitcoin101 = [
  {
    question: "What is Bitcoin?",
    answer: "Digital money that no bank or government controls. Anyone can send it to anyone, anywhere, at any hour.",
  },
  {
    question: "What is a sat?",
    answer: "The smallest piece of Bitcoin. One Bitcoin is 100,000,000 sats, so small payments are measured in sats.",
  },
  {
    question: "What is Lightning?",
    answer: "A fast layer on top of Bitcoin made for everyday payments. They arrive in seconds and cost very little.",
  },
  {
    question: "What is an invoice?",
    answer: "A long code, or QR, that says who to pay and how much. It works once and expires quickly.",
  },
  {
    question: "Why do sats change?",
    answer: "The Bitcoin price moves. We lock the rate when you create the payment, so pay before it expires.",
  },
  {
    question: "What is a Lightning wallet?",
    answer:
      "An app that holds your Bitcoin and pays invoices. Try Wallet of Satoshi, Alby, Phoenix, BlueWallet or Fedi.",
  },
];

const safety = [
  {
    icon: "shield" as const,
    title: "Verify before you pay",
    body: "On the invoice screen, tap Verify with Branta. It confirms the payment destination before you send. Compare the amount and recipient name with what SP Nodex shows.",
  },
  {
    icon: "key" as const,
    title: "Guard your wallet ID",
    body: "Anyone with it can open your wallet. Never share it. SP Nodex staff will never ask for it.",
  },
  {
    icon: "phone" as const,
    title: "Check the recipient",
    body: "Payouts to M-Pesa cannot be undone. Re-read the number and full registered name every time.",
  },
  {
    icon: "clock" as const,
    title: "Pay only fresh invoices",
    body: "Never pay an invoice someone sent you from outside the app, or an old one. Create it inside SP Nodex and pay while it is live.",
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
      "The sats amount shown on the invoice already includes the provider fee of about 2.2%. The recipient gets the exact TZS amount you entered, and there is no extra charge after you pay.",
  },
  {
    question: "How long does the money take to arrive?",
    answer:
      "Usually it is quick once your Lightning payment confirms. If the status still says Processing after 15 minutes, contact us with your reference and we will check it.",
  },
  {
    question: "The invoice expired. What now?",
    answer:
      "Lightning invoices only live for a short time. If you have not paid, nothing is taken. Go back, create a new payment and pay the fresh invoice. Never pay an old invoice.",
  },
  {
    question: "I paid but the status says Waiting. Is my money lost?",
    answer:
      "Do not pay again. Open Activity, wait a minute and refresh. SP Nodex checks the payment for you even if you closed the page. If it does not change, send us the reference shown on the payment.",
  },
  {
    question: "Where do I find my receipt?",
    answer:
      "Open Activity and tap the payment. Once your Bitcoin is received, a Download receipt (PDF) button appears. It shows the reference, amounts, recipient, M-Pesa receipt number and times.",
  },
  {
    question: "Which Lightning wallets work?",
    answer:
      "Any wallet that can pay a BOLT11 Lightning invoice, for example Wallet of Satoshi, Alby, Phoenix, BlueWallet or Fedi.",
  },
  {
    question: "Can I pay on-chain or with USDT?",
    answer:
      "Not yet. Today SP Nodex works over Lightning only. On-chain Bitcoin and USDT are planned and will be announced on our social pages first.",
  },
  {
    question: "I lost my wallet ID.",
    answer:
      "We cannot recover it because we never store it in readable form. Create a new wallet. Old payments stay linked to the old ID, so keep your PDF receipts.",
  },
  {
    question: "Can I send to any network?",
    answer:
      "Payouts go to Vodacom M-Pesa in Tanzania today. Always check that the number and recipient name are correct before you pay, because a payout cannot be undone.",
  },
  {
    question: "Who is ChapSmart?",
    answer:
      "ChapSmart is our payout partner. It turns your Lightning payment into Tanzanian Shillings and delivers it to M-Pesa. SP Nodex is the app you use, with your wallet, history and receipts.",
  },
];

export default function LearnPage() {
  return (
    <div className="home inner inner-learn">
      <PageHead
        visual={<StatusCycle />}
        kicker="Learn"
        title="How SP Nodex works"
        lead="Everything about sending Bitcoin to M-Pesa, Lightning payments and staying safe, in one place."
      />

      <section className="section-tight" id="how-it-works">
        <div className="wrap">
          <ol className="step-grid step-grid-4 reveal">
            {steps.map((step) => (
              <li className="step-card" key={step.n}>
                <span className="step-number mono">{step.n}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">Status meanings</p>
            <h2>What each status means</h2>
          </div>
          <div className="status-grid reveal">
            {statuses.map((item) => (
              <div className="card status-card" key={item.status}>
                <StatusPill status={item.status} />
                <p>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap learn-faq-grid">
          <div className="faq-intro">
            <p className="kicker">Bitcoin in plain words</p>
            <h2 className="learn-h2">No jargon, just the basics.</h2>
            <p className="lead">Six short answers that cover everything you need before your first payment.</p>
          </div>
          <FaqList items={bitcoin101} />
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">Stay safe</p>
            <h2>Four habits that keep your money safe</h2>
            <p>
              Want the full picture? Read our{" "}
              <Link href="/security" className="inline-link">
                security page
              </Link>
              .
            </p>
          </div>
          <div className="safety-grid reveal">
            {safety.map((item) => (
              <article className="feature-card" key={item.title}>
                <span className="feature-icon">
                  <Icon name={item.icon} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight" id="faq">
        <div className="wrap faq-grid">
          <div className="faq-intro">
            <p className="kicker">FAQ</p>
            <h2>Frequently asked questions</h2>
            <p className="lead">Still stuck after reading? Our support team replies by email.</p>
            <Link href="/help" className={buttonClass({ variant: "secondary" })}>
              Go to Help center
            </Link>
          </div>
          <FaqList items={faqs} />
        </div>
      </section>

      <DocCta />
    </div>
  );
}
