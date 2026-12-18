import { Icon } from "@/components/ui/icon";
import { HelpReport } from "@/features/account/components/help-report";
import { requireWalletPage } from "@/features/auth/server/guard";

const problems = [
  {
    title: "My payment is still waiting",
    steps: [
      "Open Activity in your wallet and check the status.",
      "\"Waiting\" means we have not seen your Bitcoin yet. Check that your Lightning wallet sent the payment.",
      "If the invoice expired, create a new quote. Do not pay an expired invoice.",
    ],
  },
  {
    title: "I paid but M-Pesa has not arrived",
    steps: [
      "Open Activity. \"Processing\" means your Bitcoin arrived and the payout is on its way.",
      "Check that the number is a Vodacom M-Pesa number and has no typing mistake.",
      "If it stays processing for longer than usual, contact us with your support reference, the number and the amount.",
    ],
  },
  {
    title: "My invoice expired",
    steps: [
      "Invoices last 15 minutes and quotes expire sooner.",
      "Go to Send, enter the details again and create a new invoice.",
      "If you paid just as it expired, contact us with your support reference.",
    ],
  },
  {
    title: "I entered the wrong recipient details",
    steps: [
      "Contact us immediately with your support reference.",
      "We will check whether the payout can still be stopped. Payouts that were already delivered may not be reversible.",
    ],
  },
  {
    title: "I lost my wallet ID",
    steps: [
      "A wallet ID cannot be recovered. We only store a hash of it.",
      "Create a new wallet and save its ID using the download button.",
      "Payments in progress still reach their recipients.",
    ],
  },
];

export default async function WalletHelpPage() {
  const wallet = await requireWalletPage();
  const maskedId = `BTC-••••••••••••${wallet.hint}`;

  return (
    <div className="wallet-stack">
      <HelpReport displayName={wallet.displayName} maskedId={maskedId} />

      <div className="section-row">
        <h2>Common problems</h2>
      </div>
      <div className="faq-stack">
        {problems.map((problem) => (
          <details className="card faq-card" key={problem.title}>
            <summary>
              <span>{problem.title}</span>
              <span className="faq-icon" aria-hidden="true">
                <Icon name="plus" />
              </span>
            </summary>
            <div className="faq-card-body">
              <ol>
                {problem.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
