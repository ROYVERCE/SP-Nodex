import { Icon } from "@/components/ui/icon";
import { DocCta, PageHead } from "@/features/marketing/components/page-head";
import { BridgeVisual } from "@/features/marketing/components/visuals/bridge";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About us",
  description:
    "SP Nodex connects the Lightning Network to M-Pesa in Tanzania. Our vision, mission and why we built a simple way to spend Bitcoin.",
  path: "/about",
});

const values = [
  {
    icon: "receipt" as const,
    title: "Clear pricing",
    body: "The fee and amount are shown before you pay, never after.",
  },
  {
    icon: "key" as const,
    title: "Your keys, your Bitcoin",
    body: "SP Nodex is non-custodial. You pay from your own wallet.",
  },
  {
    icon: "lock" as const,
    title: "Privacy by default",
    body: "No email and no password. We collect only what a payment needs.",
  },
  { icon: "phone" as const, title: "Simple tools", body: "A phone number and an amount are enough to start." },
];

export default function AboutPage() {
  return (
    <div className="home inner inner-about">
      <PageHead
        visual={<BridgeVisual />}
        kicker="About us"
        title="A simple way to spend Bitcoin in Tanzania"
        lead="SP Nodex connects the Lightning Network to M-Pesa, so Bitcoin can be used for the things people actually pay for every day."
      />

      <section className="section-tight">
        <div className="wrap about-statements">
          <article>
            <p>Vision</p>
            <h2>A Tanzania where anyone can send and receive value in seconds.</h2>
            <span>At a fair and visible price, without needing a bank account or anyone&apos;s permission.</span>
          </article>
          <article>
            <p>Mission</p>
            <h2>Make Bitcoin useful for everyday payments.</h2>
            <span>
              We turn a Lightning payment into M-Pesa money on a recipient&apos;s phone, with a clear quote before every
              payment.
            </span>
          </article>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap">
          <div className="head-row">
            <h2>The short story.</h2>
            <p>Why it exists, where it is, and who is behind it.</p>
          </div>
          <div className="about-story">
            <article>
              <span className="about-story-icon">
                <Icon name="spark" />
              </span>
              <strong>Why we built it</strong>
              <p>
                Bitcoin over Lightning settles in about a minute. The missing piece was a local way to cash out, so we
                built the bridge to M-Pesa.
              </p>
            </article>
            <article>
              <span className="about-story-icon">
                <Icon name="trend" />
              </span>
              <strong>Where we are now</strong>
              <p>
                Sending Bitcoin to Vodacom M-Pesa numbers is live. <em>Next:</em> buying airtime with Bitcoin.
              </p>
            </article>
            <article>
              <span className="about-story-icon">
                <Icon name="user" />
              </span>
              <strong>Who builds it</strong>
              <p>
                Classic, a Computer Engineering student in Dar es Salaam. Questions go straight to them through the{" "}
                <a href="/contact" className="inline-link">
                  contact page
                </a>
                .
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap">
          <div className="head-row">
            <h2>What we stand for.</h2>
            <p>Four rules every screen in the wallet follows.</p>
          </div>
          <ul className="about-values">
            {values.map((value) => (
              <li key={value.title}>
                <span className="about-story-icon">
                  <Icon name={value.icon} />
                </span>
                <strong>{value.title}</strong>
                <p>{value.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <DocCta />
    </div>
  );
}
