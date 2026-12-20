import { PageHead } from "@/features/marketing/components/page-head";
import { pageMetadata } from "@/lib/seo";
import { APP_ORIGIN } from "@/lib/routing";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How SP Nodex handles your information, cookies and payment data.",
  path: "/privacy",
});

const keyPoints = [
  "No email, no password, no ID documents, no location.",
  "We keep only what is needed to process and support payments.",
  "We never sell your data.",
  "One essential cookie keeps you logged in. No advertising or tracking cookies.",
];

export default function PrivacyPage() {
  return (
    <>
      <PageHead
        kicker="Legal"
        title="Privacy Policy"
        lead="This explains what we collect and why."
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
              <h2>What we collect</h2>
              <ul>
                <li>Display name and wallet ID to run your wallet.</li>
                <li>Recipient number and full registered name to send the M-Pesa payout.</li>
                <li>Payment amounts and status to show your activity and give support.</li>
              </ul>
            </section>
            <section>
              <h2>What we do not collect</h2>
              <p>
                Email addresses, passwords, ID documents, location data or your Bitcoin private keys.
              </p>
            </section>
            <section>
              <h2>How we use it</h2>
              <p>
                Only to process payments, confirm delivery and help you when something goes wrong. We share data only
                with the payment providers needed to complete a transfer.
              </p>
            </section>
            <section>
              <h2>Security</h2>
              <p>
                Wallet IDs are stored as keyed hashes. Sessions expire after 7 days. If you suspect someone has your
                wallet ID, create a new wallet.
              </p>
            </section>
            <section id="cookies">
              <h2>Cookies</h2>
              <p>
                SP Nodex sets one essential session cookie so you stay logged in. The service cannot work without it.
                Your theme and cookie notice choice are saved in your browser storage on your device only.
              </p>
            </section>
            <section>
              <h2>Your choices</h2>
              <p>
                You can <a href={`${APP_ORIGIN}/settings`} className="inline-link">log out</a> at any time and clear your
                browser data. To ask about your data, write to{" "}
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
