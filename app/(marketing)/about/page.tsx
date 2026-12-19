import { Icon } from "@/components/ui/icon";
import { DocCta, PageHead } from "@/features/marketing/components/page-head";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About us",
  description:
    "SP Nodex connects the Lightning Network to M-Pesa in Tanzania. Our vision, mission and why we built a simple way to spend Bitcoin.",
  path: "/about",
});

const values = [
  { icon: "receipt" as const, title: "Clear pricing", body: "The fee and amount are shown before you pay, never after." },
  { icon: "key" as const, title: "Your keys, your Bitcoin", body: "SP Nodex is non-custodial. You pay from your own wallet." },
  { icon: "lock" as const, title: "Privacy by default", body: "No email and no password. We collect only what a payment needs." },
  { icon: "phone" as const, title: "Simple tools", body: "A phone number and an amount are enough to start." },
];

export default function AboutPage() {
  return (
    <>
      <PageHead
        kicker="About us"
        title="A simple way to spend Bitcoin in Tanzania"
        lead="SP Nodex connects the Lightning Network to M-Pesa, so Bitcoin can be used for the things people actually pay for every day."
      />

      <section className="section-tight">
        <div className="wrap about-grid reveal">
          <article className="card about-vm">
            <p className="kicker">Our vision</p>
            <h2>A Tanzania where anyone can send and receive value in seconds.</h2>
            <p>
              At a fair and visible price, without needing a bank account or anyone&apos;s permission.
            </p>
          </article>
          <article className="card about-vm about-vm-accent">
            <p className="kicker">Our mission</p>
            <h2>Make Bitcoin useful for everyday payments.</h2>
            <p>
              We turn a Lightning payment into M-Pesa money on a recipient&apos;s phone, with a clear quote before every
              payment.
            </p>
          </article>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap doc-grid">
          <article className="prose">
            <h2>Why we built it</h2>
            <p>
              Traditional transfers can be slow and expensive. Bitcoin over Lightning settles in about a minute. The
              missing piece was a local way to cash out, so we built the bridge to M-Pesa.
            </p>
            <h2>Where we are now</h2>
            <p>
              Sending Bitcoin to Vodacom M-Pesa numbers is live. Buying airtime with Bitcoin is next.
            </p>
            <h2>Who builds it</h2>
            <p>
              SP Nodex is built by Classic, a Computer Engineering student in Dar es Salaam. Get in touch through the{" "}
              <a href="/contact">contact page</a>.
            </p>
          </article>

          <aside className="card about-values">
            <p className="kicker">What we stand for</p>
            <ul className="value-list">
              {values.map((value) => (
                <li key={value.title}>
                  <span className="value-icon">
                    <Icon name={value.icon} />
                  </span>
                  <div>
                    <strong>{value.title}</strong>
                    <p>{value.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <DocCta />
    </>
  );
}
