import { Icon } from "@/components/ui/icon";
import { ContactForm } from "@/features/marketing/components/contact-form";
import { PageHead } from "@/features/marketing/components/page-head";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact SP Nodex by email, phone, Instagram, X or TikTok, or send a message using the contact form.",
  path: "/contact",
});

const channels = [
  { label: "Email", value: "contact@spnodex.xyz", href: "mailto:contact@spnodex.xyz", icon: "mail" as const },
  { label: "Phone", value: "+255 614 303 771", href: "tel:+255614303771", icon: "call" as const },
  { label: "Instagram", value: "@spnodex", href: "https://www.instagram.com/spnodex", icon: "user" as const },
  { label: "X", value: "@spnodex", href: "https://x.com/spnodex", icon: "spark" as const },
  { label: "TikTok", value: "@spnodex", href: "https://www.tiktok.com/@spnodex", icon: "users" as const },
];

export default function ContactPage() {
  return (
    <>
      <PageHead
        kicker="Contact"
        title="Talk to us"
        lead="Choose a direct channel or send a message below. If you are asking about a payment, include its support reference."
      />

      <section className="section-tight">
        <div className="wrap">
          <div className="channel-grid">
            {channels.map((channel) => (
              <a
                key={channel.label}
                className="card channel-card"
                href={channel.href}
                {...(channel.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span className="channel-icon">
                  <Icon name={channel.icon} />
                </span>
                <div>
                  <strong>{channel.label}</strong>
                  <span>{channel.value}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap contact-layout">
          <div>
            <div className="section-head" style={{ marginBottom: 20 }}>
              <p className="kicker">Send a message</p>
              <h2>Tell us what happened</h2>
            </div>
            <ContactForm />
          </div>
          <aside className="card contact-aside">
            <p className="kicker">Before you write</p>
            <h2 className="aside-h2">Helpful details</h2>
            <ul className="tick-list">
              <li>Your support reference from the payment screen.</li>
              <li>The amount in TZS and the M-Pesa number.</li>
              <li>What the status shows and when you paid.</li>
              <li>The time it happened, in EAT if possible.</li>
            </ul>
            <p className="hint" style={{ marginTop: 16 }}>
              We will never ask for your full wallet ID or any Bitcoin private keys.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
