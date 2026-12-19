import { Icon } from "@/components/ui/icon";
import { SocialMark, type SocialName } from "@/components/ui/social-mark";
import { ContactForm } from "@/features/marketing/components/contact-form";
import { PageHead } from "@/features/marketing/components/page-head";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact SP Nodex by email, phone, Instagram, X or TikTok, or send a message using the contact form.",
  path: "/contact",
});

const direct = [
  { label: "Email", value: "contact@spnodex.xyz", href: "mailto:contact@spnodex.xyz", icon: "mail" as const },
  { label: "Phone", value: "+255 614 303 771", href: "tel:+255614303771", icon: "call" as const },
];

const socials: { href: string; label: string; name: SocialName }[] = [
  { href: "https://www.instagram.com/spnodex", label: "Instagram", name: "instagram" },
  { href: "https://x.com/spnodex", label: "X", name: "x" },
  { href: "https://www.tiktok.com/@spnodex", label: "TikTok", name: "tiktok" },
];

const helpful = [
  "Your support reference from the payment screen.",
  "The amount in TZS and the M-Pesa number.",
  "What the status shows and when you paid.",
];

export default function ContactPage() {
  return (
    <>
      <PageHead
        kicker="Contact"
        title="Talk to us"
        lead="One message is enough. If it is about a payment, add its support reference and we will find it."
      />

      <section className="section-tight">
        <div className="wrap contact-layout">
          <div className="contact-main">
            <div className="section-head">
              <p className="kicker">Send a message</p>
              <h2>Tell us what happened</h2>
            </div>
            <ContactForm />
          </div>

          <aside className="card contact-aside">
            <p className="kicker">Reach us directly</p>
            <div className="contact-rows">
              {direct.map((item) => (
                <a key={item.label} href={item.href}>
                  <Icon name={item.icon} />
                  <span>
                    <strong>{item.label}</strong>
                    <small>{item.value}</small>
                  </span>
                  <Icon name="chev" className="wallet-row-chev" />
                </a>
              ))}
            </div>

            <div className="social-row">
              {socials.map((social) => (
                <a
                  key={social.label}
                  className="social-link"
                  href={social.href}
                  aria-label={social.label}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <SocialMark name={social.name} />
                </a>
              ))}
            </div>

            <div className="aside-rule" />

            <p className="kicker">Before you write</p>
            <ul className="tick-list">
              {helpful.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="hint aside-note">
              We will never ask for your full wallet ID or any Bitcoin private keys.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
