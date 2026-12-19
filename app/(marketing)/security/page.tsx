import { Icon, type IconName } from "@/components/ui/icon";
import { LedgerTexture } from "@/components/ui/texture";
import { PageHead } from "@/features/marketing/components/page-head";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Security",
  description:
    "How SP Nodex protects your wallet and payments, and the steps you can take to stay safe.",
  path: "/security",
});

const protections: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "shield",
    title: "We never hold your Bitcoin",
    body: "You pay a Lightning invoice from your own wallet, straight to the payout provider.",
  },
  {
    icon: "key",
    title: "Your wallet ID is protected",
    body: "It is stored only as a keyed hash, so even we cannot read it back.",
  },
  {
    icon: "lock",
    title: "Short, safe sessions",
    body: "Login tokens are random, stored hashed, expire after 7 days, and the cookie is HttpOnly and SameSite strict.",
  },
  {
    icon: "layers",
    title: "Your data stays yours",
    body: "Every payment is tied to your wallet, and the database uses row level security.",
  },
  {
    icon: "clock",
    title: "Abuse limits",
    body: "Sign in and payment requests are rate limited on the server.",
  },
  {
    icon: "file",
    title: "Browser protections",
    body: "Strict security headers block framing and unexpected scripts.",
  },
];

const duties = [
  "Keep your wallet ID private. We will never ask for it.",
  "Check the number, the recipient name and the amount before paying.",
  "Only pay invoices created inside SP Nodex, and only while they are fresh.",
  "Only use spnodex.xyz, our address is the one you are on now.",
];

export default function SecurityPage() {
  return (
    <>
      <PageHead
        kicker="Security"
        title="Security at SP Nodex"
        lead="How we protect your wallet and what you can do to stay safe."
        updated="Last updated 16 December 2026"
      />

      <section className="section-tight">
        <div className="wrap plates">
          <figure className="plate-card">
            <div className="plate">
              <LedgerTexture label="0 sats" sub="Held by SP Nodex" />
            </div>
            <figcaption>
              <strong>Nothing to steal</strong>
              <span>Your Bitcoin goes from your wallet to the payout. It never sits with us.</span>
            </figcaption>
          </figure>
          <figure className="plate-card">
            <div className="plate plate-hash" aria-hidden="true">
              <div className="hash-line">
                <span>You keep</span>
                <code>BTC-4821 0937 5512 6604</code>
              </div>
              <span className="hash-arrow">
                <Icon name="chevDown" />
              </span>
              <div className="hash-line hash-line-out">
                <span>We store</span>
                <code>9f2c 41ae 07d3 b86e … e41a</code>
              </div>
            </div>
            <figcaption>
              <strong>Your ID never leaves your hands</strong>
              <span>We keep a keyed hash of it. It checks your login and cannot be turned back into your ID.</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap security-grid">
          <div>
            <div className="section-head">
              <p className="kicker">What we do</p>
              <h2>Built to hold as little as possible</h2>
            </div>
            <div className="security-list reveal">
              {protections.map((item) => (
                <article className="card security-card" key={item.title}>
                  <span className="feature-icon">
                    <Icon name={item.icon} />
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside className="security-aside">
            <div className="card">
              <p className="kicker">What we ask of you</p>
              <h2 className="aside-h2">Four simple habits</h2>
              <ul className="check-list">
                {duties.map((duty) => (
                  <li key={duty}>
                    <Icon name="check" />
                    <span>{duty}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card report-card">
              <p className="kicker">Report a problem</p>
              <h2 className="aside-h2">Found a weakness?</h2>
              <p>
                Email{" "}
                <a href="mailto:contact@spnodex.xyz?subject=Security" className="inline-link">
                  contact@spnodex.xyz
                </a>{" "}
                with the subject Security. Please give us time to fix it before sharing it publicly.
              </p>
              <a href="mailto:contact@spnodex.xyz?subject=Security" className="btn btn-primary">
                <Icon name="mail" />
                Email security
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
