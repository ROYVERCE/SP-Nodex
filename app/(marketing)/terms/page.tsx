import { PageHead } from "@/features/marketing/components/page-head";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "The terms for using SP Nodex to send Bitcoin over Lightning to Vodacom M-Pesa numbers in Tanzania.",
  path: "/terms",
});

const keyPoints = [
  "You must be 18 or older.",
  "You pay from your own Lightning wallet. We never hold your Bitcoin.",
  "Your wallet ID is your only login. If you lose it, we cannot recover it.",
  "Check the recipient number and name carefully. Payouts may not be reversible.",
  "The fee is shown in your quote before you pay.",
];

export default function TermsPage() {
  return (
    <>
      <PageHead
        kicker="Legal"
        title="Terms of Service"
        lead="By creating a wallet you accept these terms."
        updated="Last updated November 2026"
      />

      <section className="section-tight">
        <div className="wrap prose-wrap">
          <div className="legal-summary card">
            <p className="kicker">In short</p>
            <ul>
              {keyPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>

          <article className="prose legal-prose">
            <section>
              <h2>1. The service</h2>
              <p>
                SP Nodex lets you pay a Lightning invoice and have Tanzanian Shillings sent to a Vodacom M-Pesa number.
                You must be 18 or older and may only pay numbers you are allowed to pay.
              </p>
            </section>
            <section>
              <h2>2. Your wallet</h2>
              <p>
                Creating a wallet gives you a wallet ID. Anyone who has this ID can log in as you, so keep it private.
                SP Nodex stores only a keyed hash of it and cannot recover it.
              </p>
            </section>
            <section>
              <h2>3. Fees and limits</h2>
              <p>
                A fee of 2.2% applies to each transfer and is shown in your quote before you confirm. Each transfer must
                be between 2,500 and 100,000 TZS. Only Vodacom M-Pesa numbers (0740 to 0769 and 0790 to 0799) are
                supported.
              </p>
            </section>
            <section>
              <h2>4. Payments</h2>
              <p>
                A quote is valid for a short time shown on screen. A Lightning invoice expires after 15 minutes. An
                expired invoice cannot be paid, so create a new quote.
              </p>
            </section>
            <section>
              <h2>5. Recipient details</h2>
              <p>
                You enter the M-Pesa number and the recipient&apos;s full registered name. You are responsible for
                checking them. We may not be able to reverse a payout sent to wrong details.
              </p>
            </section>
            <section>
              <h2>6. Things you must not do</h2>
              <ul>
                <li>Use SP Nodex for fraud, theft or any illegal purpose.</li>
                <li>Try to break or overload the service.</li>
                <li>Use someone else&apos;s wallet ID without permission.</li>
              </ul>
            </section>
            <section>
              <h2>7. Our responsibility</h2>
              <p>
                SP Nodex is not responsible for delays caused by the Lightning Network, mobile money providers or your
                own wallet. Keep your support reference for any question about a payment.
              </p>
            </section>
            <section>
              <h2>8. Changes and contact</h2>
              <p>
                We may update these terms and will change the date above when we do. Questions:{" "}
                <a href="mailto:contact@spnodex.xyz" className="inline-link">
                  contact@spnodex.xyz
                </a>
                .
              </p>
            </section>
          </article>
        </div>
      </section>
    </>
  );
}
